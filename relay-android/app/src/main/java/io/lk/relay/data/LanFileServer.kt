package io.lk.relay.data

import android.content.Context
import android.net.Uri
import android.util.Log
import io.lk.relay.core.LanTransfer
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.Inet4Address
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.net.URLEncoder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Same-Wi-Fi one-time HTTP file server.
 *
 * The sender streams one picked/shared file over a random local port; the
 * broadcast file_meta payload carries `http://<lan-ip>:<port>/relay/<id>?t=<token>`.
 * The token is single-use, expires after [LanTransfer.DEFAULT_TTL_MS], and the
 * server shuts itself down when the ticket is spent or the window passes.
 * Nothing leaves the local network and no cloud storage is used.
 */
class LanFileServer(private val context: Context) {
    data class Offer(
        val fileId: String,
        val token: String,
        val url: String,
        val name: String,
        val mime: String,
        val sizeBytes: Long
    )

    private class Ticket(
        val fileId: String,
        val token: String,
        val uri: Uri,
        val name: String,
        val mime: String,
        val sizeBytes: Long
    )

    private val registry = LanTransfer.TokenRegistry()
    @Volatile private var server: ServerSocket? = null
    private val running = AtomicBoolean(false)
    private val pool = Executors.newCachedThreadPool { r -> Thread(r, "relay-lan-server").apply { isDaemon = true } }
    private val sweeper = Executors.newSingleThreadScheduledExecutor { r -> Thread(r, "relay-lan-sweeper").apply { isDaemon = true } }
    private val tickets = ConcurrentHashMap<String, Ticket>()

    @Volatile private var sweeperStarted = false

    /**
     * Starts serving [uri] and returns the one-time offer, or null when no Wi-Fi/LAN
     * address is reachable, the file is over the limit, or the socket could not bind.
     */
    @Synchronized
    fun offer(uri: Uri, name: String, mime: String, sizeBytes: Long): Offer? {
        val host = localIpv4Address() ?: return null
        if (sizeBytes > LanTransfer.MAX_FILE_BYTES) return null
        if (!ensureStarted()) return null
        val sock = server ?: return null
        val fileId = LanTransfer.generateToken().take(16)
        val token = LanTransfer.generateToken()
        tickets[fileId] = Ticket(fileId, token, uri, name, mime, sizeBytes)
        registry.issue(fileId, token, System.currentTimeMillis())
        val url = LanTransfer.buildUrl(host, sock.localPort, fileId, token)
        return Offer(fileId, token, url, name, mime, sizeBytes)
    }

    @Synchronized
    private fun ensureStarted(): Boolean {
        if (running.get() && server?.isClosed == false) return true
        return try {
            val s = ServerSocket()
            s.reuseAddress = true
            s.bind(InetSocketAddress("0.0.0.0", 0))
            server = s
            running.set(true)
            pool.execute { acceptLoop(s) }
            if (!sweeperStarted) {
                sweeperStarted = true
                sweeper.scheduleAtFixedRate({ sweepExpired() }, 30, 30, TimeUnit.SECONDS)
            }
            true
        } catch (e: Exception) {
            Log.w(TAG, "bind failed: " + e.message)
            running.set(false)
            false
        }
    }

    private fun acceptLoop(s: ServerSocket) {
        while (running.get() && !s.isClosed) {
            try {
                val client = s.accept()
                pool.execute { handle(client) }
            } catch (e: Exception) {
                if (running.get()) Log.w(TAG, "accept failed: " + e.message)
            }
        }
    }

    private fun handle(client: Socket) {
        client.use { s ->
            try {
                s.soTimeout = 15_000
                val input = BufferedInputStream(s.getInputStream())
                val out = BufferedOutputStream(s.getOutputStream())
                val requestLine = readLine(input) ?: return
                while (true) {
                    val line = readLine(input) ?: break
                    if (line.isEmpty()) break
                }
                val parts = requestLine.split(" ")
                if (parts.size < 2 || parts[0] != "GET") {
                    respond(out, 405, "Method Not Allowed", "text/plain", "only GET".toByteArray())
                    return
                }
                val target = LanTransfer.parseRequestTarget(parts[1])
                if (target == null) {
                    respond(out, 404, "Not Found", "text/plain", "not found".toByteArray())
                    return
                }
                val verify = registry.verifyAndConsume(target.fileId, target.token, System.currentTimeMillis())
                if (verify !is LanTransfer.Verify.Ok) {
                    val code = when ((verify as LanTransfer.Verify.Err).reason) {
                        "not_found" -> 404
                        "expired", "used" -> 410
                        else -> 403
                    }
                    respond(out, code, "Gone", "text/plain", "link expired or used".toByteArray())
                    return
                }
                val ticket = tickets.remove(target.fileId)
                if (ticket == null) {
                    respond(out, 404, "Not Found", "text/plain", "not found".toByteArray())
                    return
                }
                registry.remove(target.fileId)
                val stream = context.contentResolver.openInputStream(ticket.uri)
                if (stream == null) {
                    respond(out, 404, "Not Found", "text/plain", "file unavailable".toByteArray())
                    return
                }
                stream.use { src ->
                    val header = buildString {
                        append("HTTP/1.1 200 OK\r\n")
                        append("Content-Type: ").append(ticket.mime.ifBlank { "application/octet-stream" }).append("\r\n")
                        if (ticket.sizeBytes > 0) append("Content-Length: ").append(ticket.sizeBytes).append("\r\n")
                        append("Content-Disposition: attachment; filename*=UTF-8''").append(encodeName(ticket.name)).append("\r\n")
                        append("Connection: close\r\n\r\n")
                    }
                    out.write(header.toByteArray(Charsets.UTF_8))
                    val buf = ByteArray(64 * 1024)
                    var total = 0L
                    while (true) {
                        val n = src.read(buf)
                        if (n < 0) break
                        out.write(buf, 0, n)
                        total += n
                    }
                    out.flush()
                    Log.d(TAG, "sent $total bytes for " + ticket.fileId)
                }
                if (tickets.isEmpty()) stop()
            } catch (e: Exception) {
                Log.w(TAG, "transfer failed: " + e.message)
            }
        }
    }

    private fun readLine(input: InputStream): String? {
        val sb = StringBuilder()
        while (true) {
            val b = input.read()
            if (b < 0) return if (sb.isEmpty()) null else sb.toString()
            if (b == '\n'.code) return sb.toString().trimEnd('\r')
            if (sb.length > 8192) return null
            sb.append(b.toChar())
        }
    }

    private fun respond(out: OutputStream, code: Int, reason: String, mime: String, body: ByteArray) {
        val head = "HTTP/1.1 $code $reason\r\nContent-Type: $mime\r\nContent-Length: ${body.size}\r\nConnection: close\r\n\r\n"
        out.write(head.toByteArray(Charsets.UTF_8))
        out.write(body)
        out.flush()
    }

    private fun encodeName(name: String): String = URLEncoder.encode(name, "UTF-8").replace("+", "%20")

    private fun sweepExpired() {
        val now = System.currentTimeMillis()
        val expired = tickets.keys.filter { registry.isExpired(it, now) }
        for (id in expired) {
            tickets.remove(id)
            registry.remove(id)
        }
        if (tickets.isEmpty()) stop()
    }

    @Synchronized
    fun stop() {
        if (!running.getAndSet(false)) return
        try {
            server?.close()
        } catch (_: Exception) {
        }
        server = null
    }

    val isRunning: Boolean get() = running.get()
}

internal fun localIpv4Address(): String? {
    try {
        val ifaces = NetworkInterface.getNetworkInterfaces() ?: return null
        val candidates = ArrayList<String>()
        for (ni in ifaces) {
            if (!ni.isUp || ni.isLoopback) continue
            val name = ni.name.lowercase()
            if (name.startsWith("rmnet") || name.startsWith("ccmni") || name.startsWith("tun") || name.startsWith("p2p")) continue
            for (addr in ni.inetAddresses) {
                if (addr is Inet4Address && !addr.isLoopbackAddress && addr.isSiteLocalAddress) {
                    addr.hostAddress?.let { candidates += it }
                }
            }
        }
        return candidates.firstOrNull { it.startsWith("192.168.") }
            ?: candidates.firstOrNull { it.startsWith("10.") }
            ?: candidates.firstOrNull()
    } catch (e: Exception) {
        return null
    }
}

private const val TAG = "RelayLanServer"
