package io.lk.relay.core

import java.security.SecureRandom

/**
 * Same-Wi-Fi one-time file transfer: the sender runs a tiny HTTP server on a random
 * port; the broadcast file_meta payload carries `http://<lan-ip>:<port>/relay/<id>?t=<token>`.
 * The token is single-use and expires, so the link is useless after one download.
 */
object LanTransfer {
    /** Base32 alphabet without look-alike characters; 24 chars ≈ 120 bits. */
    const val TOKEN_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789"
    const val TOKEN_LENGTH = 24
    const val DEFAULT_TTL_MS = 10 * 60 * 1000L
    const val MAX_FILE_BYTES = 512L * 1024 * 1024
    const val PATH_PREFIX = "/relay/"

    sealed class Verify {
        data class Ok(val fileId: String) : Verify()
        data class Err(val reason: String) : Verify()
    }

    fun generateToken(random: SecureRandom = SecureRandom()): String {
        val sb = StringBuilder(TOKEN_LENGTH)
        repeat(TOKEN_LENGTH) { sb.append(TOKEN_ALPHABET[random.nextInt(TOKEN_ALPHABET.length)]) }
        return sb.toString()
    }

    /** Constant-time comparison so token checking does not leak length/prefix timing. */
    fun constantTimeEquals(a: String, b: String): Boolean {
        val ab = a.toByteArray(Charsets.UTF_8)
        val bb = b.toByteArray(Charsets.UTF_8)
        var diff = ab.size xor bb.size
        val n = maxOf(ab.size, bb.size)
        for (i in 0 until n) {
            val x = if (i < ab.size) ab[i].toInt() else 0
            val y = if (i < bb.size) bb[i].toInt() else 0
            diff = diff or (x xor y)
        }
        return diff == 0
    }

    fun buildUrl(host: String, port: Int, fileId: String, token: String): String =
        "http://$host:$port${PATH_PREFIX}$fileId?t=$token"

    data class RequestTarget(val path: String, val fileId: String, val token: String)

    /** Parses `GET /relay/<id>?t=<token>` request targets. Returns null for anything else. */
    fun parseRequestTarget(rawTarget: String?): RequestTarget? {
        val t = rawTarget?.trim().orEmpty()
        if (!t.startsWith(PATH_PREFIX)) return null
        val rest = t.removePrefix(PATH_PREFIX)
        val path = rest.substringBefore('?')
        if (path.isBlank()) return null
        val query = rest.substringAfter('?', "")
        val token = query.split('&')
            .map { it.split('=', limit = 2) }
            .firstOrNull { it.size == 2 && it[0] == "t" }
            ?.get(1)
            ?.trim()
            .orEmpty()
        return RequestTarget(t, path, token)
    }

    /** True when the host looks like a private LAN address (10/8, 172.16/12, 192.168/16, or a local name). */
    fun isLanHost(host: String): Boolean {
        val h = host.trim().lowercase()
        if (h.isEmpty()) return false
        if (h == "localhost" || h == "127.0.0.1") return true
        if (!h.contains('.')) return true // single-label LAN host name
        if (h.endsWith(".local")) return true // mDNS host name
        val parts = h.split('.')
        if (parts.size != 4 || parts.any { it.toIntOrNull() == null || it.toInt() !in 0..255 }) return false
        val a = parts[0].toInt()
        val b = parts[1].toInt()
        return a == 10 || (a == 172 && b in 16..31) || (a == 192 && b == 168) || (a == 169 && b == 254)
    }

    /**
     * Issues and verifies one-time tokens. `now` is passed in so expiry is testable.
     */
    class TokenRegistry(private val ttlMs: Long = DEFAULT_TTL_MS) {
        private data class Ticket(val token: String, val expiresAt: Long, var used: Boolean = false)

        private val tickets = LinkedHashMap<String, Ticket>()

        fun issue(fileId: String, token: String, now: Long) {
            tickets[fileId] = Ticket(token, now + ttlMs)
        }

        fun verifyAndConsume(fileId: String, token: String, now: Long): Verify {
            val t = tickets[fileId] ?: return Verify.Err("not_found")
            if (now > t.expiresAt) return Verify.Err("expired")
            if (t.used) return Verify.Err("used")
            if (token.isEmpty() || !constantTimeEquals(t.token, token)) return Verify.Err("bad_token")
            t.used = true
            return Verify.Ok(fileId)
        }

        fun has(fileId: String): Boolean = tickets.containsKey(fileId)

        fun isExpired(fileId: String, now: Long): Boolean {
            val t = tickets[fileId] ?: return true
            return now > t.expiresAt || t.used
        }

        fun remove(fileId: String) {
            tickets.remove(fileId)
        }

        fun size(): Int = tickets.size
    }
}
