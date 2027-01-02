package io.lk.relay.data

import android.util.Log
import io.lk.relay.core.DevicePresence
import io.lk.relay.core.RelayProtocol
import io.lk.relay.core.RealtimeFrames
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONObject
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger

/**
 * Supabase Realtime channel client for Relay:
 * one Phoenix WebSocket per signed-in LK account channel (`realtime:relay:v1:<userId>`),
 * with presence tracking (online devices), broadcast send/receive and heartbeat.
 * Reconnection policy lives in [RelayController] (it needs a fresh LK token first).
 */
class RealtimeClient(
    private val supabaseUrl: String,
    private val anonKey: String,
    private val accessToken: String,
    private val channelTopic: String,
    private val deviceId: String,
    private val presenceMeta: () -> JSONObject,
    private val listener: Listener
) {
    interface Listener {
        fun onJoined()
        fun onPresence(devices: Map<String, DevicePresence.Entry>)
        fun onRelay(payload: RelayProtocol.RelayPayload)
        fun onClosed(reason: String)
    }

    private val http = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(0, TimeUnit.MILLISECONDS)
        .pingInterval(20, TimeUnit.SECONDS)
        .build()

    private val refs = AtomicInteger(10)
    private val joined = AtomicBoolean(false)
    private val dropped = AtomicBoolean(false)
    private val scheduler = Executors.newSingleThreadScheduledExecutor { r -> Thread(r, "relay-realtime").apply { isDaemon = true } }

    @Volatile private var socket: WebSocket? = null
    @Volatile private var presenceState: Map<String, DevicePresence.Entry> = emptyMap()

    private val wsListener = object : WebSocketListener() {
        override fun onOpen(webSocket: WebSocket, response: Response) {
            Log.d(TAG, "websocket open")
            webSocket.send(RealtimeFrames.joinFrame(channelTopic, deviceId, nextRef()))
        }

        override fun onMessage(webSocket: WebSocket, text: String) {
            try {
                handleFrame(text)
            } catch (e: Exception) {
                Log.w(TAG, "frame handling failed: " + e.message)
            }
        }

        override fun onClosed(webSocket: WebSocket, code: Int, reason: String) {
            handleDrop("closed $code $reason")
        }

        override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
            handleDrop(t.message ?: "failure")
        }
    }

    private fun nextRef(): String = refs.incrementAndGet().toString()

    private fun handleFrame(text: String) {
        when (val inc = RealtimeFrames.parse(text)) {
            is RealtimeFrames.Incoming.Reply -> {
                if (inc.status == "ok" && joined.compareAndSet(false, true)) {
                    // Track this device's presence metadata on the channel.
                    val track = JSONObject()
                        .put("topic", channelTopic)
                        .put("event", "presence")
                        .put(
                            "payload",
                            JSONObject()
                                .put("type", "presence")
                                .put("event", "track")
                                .put("payload", presenceMeta())
                        )
                        .put("ref", nextRef())
                    socket?.send(track.toString())
                    listener.onJoined()
                } else if (inc.status == "error") {
                    Log.w(TAG, "reply error: " + inc.reason)
                }
            }
            is RealtimeFrames.Incoming.PresenceState -> {
                presenceState = DevicePresence.parseState(inc.state)
                listener.onPresence(presenceState)
            }
            is RealtimeFrames.Incoming.PresenceDiff -> {
                presenceState = DevicePresence.applyDiff(presenceState, inc.diff)
                listener.onPresence(presenceState)
            }
            is RealtimeFrames.Incoming.Broadcast -> {
                val decoded = RealtimeFrames.relayPayloadFrom(inc)
                if (decoded is RelayProtocol.Decoded.Ok) listener.onRelay(decoded.payload)
            }
            is RealtimeFrames.Incoming.System -> {
                if (inc.event == "phx_error" || inc.event == "phx_close") handleDrop(inc.event)
            }
            is RealtimeFrames.Incoming.Unknown -> Unit
        }
    }

    private fun handleDrop(reason: String) {
        if (dropped.compareAndSet(false, true)) {
            joined.set(false)
            listener.onClosed(reason)
        }
    }

    fun connect() {
        val req = Request.Builder()
            .url(RealtimeFrames.websocketUrl(supabaseUrl, anonKey))
            .header("apikey", anonKey)
            .header("Authorization", "Bearer " + accessToken)
            .build()
        socket = http.newWebSocket(req, wsListener)
        scheduler.scheduleAtFixedRate({
            try {
                if (joined.get()) socket?.send(RealtimeFrames.heartbeatFrame(nextRef()))
            } catch (_: Exception) {
            }
        }, 25, 25, TimeUnit.SECONDS)
    }

    /** Broadcasts a Relay payload over the channel. */
    fun send(payload: RelayProtocol.RelayPayload): Boolean {
        val s = socket ?: return false
        if (!joined.get()) return false
        val frame = RealtimeFrames.broadcastFrame(channelTopic, RelayProtocol.EVENT_NAME, JSONObject(RelayProtocol.encode(payload)), nextRef())
        return s.send(frame)
    }

    val isJoined: Boolean get() = joined.get()

    /** Closes the socket without reporting it back as an unexpected drop. */
    fun close() {
        dropped.set(true)
        joined.set(false)
        try {
            socket?.close(1000, "bye")
        } catch (_: Exception) {
        }
        socket = null
        try {
            scheduler.shutdownNow()
        } catch (_: Exception) {
        }
    }

    companion object {
        private const val TAG = "RelayRealtime"
    }
}
