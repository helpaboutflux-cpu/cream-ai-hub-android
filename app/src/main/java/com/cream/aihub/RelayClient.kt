package com.cream.aihub

import android.content.Context
import android.os.Handler
import android.os.Looper
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/**
 * Relay (relay:v1) Supabase Realtime 클라이언트 — Creamy Browser 모바일용.
 *
 *  · LK 계정의 비공개 토픽 `realtime:relay:v1:{userId}` 에 Phoenix 채널로 접속한다.
 *  · 접속하면 presence track 으로 이 기기를 온라인 목록에 올리고,
 *    다른 기기의 접속/종료(presence_state/diff)를 온라인 기기 목록으로 바꾼다.
 *  · `relay` broadcast 를 받아 RelayProtocol 로 검증한 뒤 리스너에게 넘긴다.
 *  · 25초 하트비트, 70초 무응답 시 재접속, 지수 백오프(2s->30s).
 *  · 토큰/키는 로그에 남기지 않는다. anon 공개 키만 쓴다.
 */
class RelayClient(context: Context, private val listener: Listener) {

    interface Listener {
        fun onRelayState(state: String, detail: String)
        fun onRelayDevices(devices: List<RelayPresence.OnlineDevice>)
        fun onRelayPayload(payload: RelayProtocol.RelayPayload)
    }

    private val appContext = context.applicationContext
    private val main = Handler(Looper.getMainLooper())
    private val wsClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(0, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    private var socket: WebSocket? = null
    private var wantConnected = false
    private var userId = ""
    private var topic = ""
    private var deviceId = ""
    private var deviceName = ""
    private var platform = "android"
    private var refCounter = 0
    private var joinRef = ""
    private var joined = false
    private var presenceState: Map<String, RelayPresence.Entry> = emptyMap()
    private var reconnectAttempts = 0
    private var lastFrameAt = 0L
    private val seenIds = LinkedHashSet<String>()

    private val heartbeatRunnable = object : Runnable {
        override fun run() {
            val ws = socket ?: return
            if (!wantConnected) return
            if (System.currentTimeMillis() - lastFrameAt > 70_000L) {
                // 응답이 끊겼다 -> 소켓을 닫아 재접속시킨다
                ws.cancel()
                return
            }
            try {
                ws.send(RelayFrames.heartbeatFrame(nextRef()))
            } catch (e: Exception) { /* 재접속 루프가 처리한다 */ }
            main.postDelayed(this, 25_000L)
        }
    }

    private val reconnectRunnable = Runnable {
        if (wantConnected) openSocket()
    }

    fun currentUserId(): String = userId
    fun isConnected(): Boolean = joined && socket != null
    fun selfDeviceId(): String = deviceId

    fun onlineDevices(nowMs: Long = System.currentTimeMillis()): List<RelayPresence.OnlineDevice> =
        RelayPresence.onlineDevices(presenceState, deviceId, nowMs)

    /** 같은 계정이면 이미 붙어 있을 때 이름만 갱신하고, 아니면 새로 연결한다. */
    fun connect(userId: String, deviceId: String, deviceName: String, platform: String) {
        if (userId.isBlank()) return
        this.deviceId = deviceId
        this.deviceName = deviceName
        this.platform = platform
        if (wantConnected && this.userId == userId && socket != null && joined) {
            // 이미 연결됨 — presence 메타만 새 이름으로 갱신
            try {
                socket?.send(
                    RelayFrames.presenceTrackFrame(
                        topic,
                        RelayFrames.presenceMeta(deviceName, platform, System.currentTimeMillis()),
                        nextRef()
                    )
                )
            } catch (e: Exception) { }
            return
        }
        val sameUser = this.userId == userId && wantConnected
        this.userId = userId
        this.topic = RelayFrames.channelTopic(userId)
        wantConnected = true
        if (sameUser && socket != null) return
        teardown(notify = false)
        wantConnected = true
        reconnectAttempts = 0
        openSocket()
    }

    fun disconnect() {
        wantConnected = false
        main.removeCallbacks(reconnectRunnable)
        teardown(notify = true)
        userId = ""
        topic = ""
        presenceState = emptyMap()
    }

    private fun teardown(notify: Boolean) {
        main.removeCallbacks(heartbeatRunnable)
        val ws = socket
        socket = null
        joined = false
        if (ws != null) {
            try {
                if (topic.isNotBlank()) ws.send(RelayFrames.leaveFrame(topic, nextRef()))
            } catch (e: Exception) { }
            try { ws.close(1000, "bye") } catch (e: Exception) { }
        }
        presenceState = emptyMap()
        if (notify) {
            postState("disconnected", "")
            postDevices(emptyList())
        }
    }

    private fun nextRef(): String {
        refCounter += 1
        return refCounter.toString()
    }

    private fun postState(state: String, detail: String) {
        main.post { listener.onRelayState(state, detail) }
    }

    private fun postDevices(list: List<RelayPresence.OnlineDevice>) {
        main.post { listener.onRelayDevices(list) }
    }

    private fun openSocket() {
        main.removeCallbacks(reconnectRunnable)
        try {
            postState("connecting", "")
            val req = Request.Builder()
                .url(RelayFrames.websocketUrl(LkCloud.SUPA_URL, LkCloud.ANON_KEY))
                .header("Apikey", LkCloud.ANON_KEY)
                .build()
            socket = wsClient.newWebSocket(req, socketListener)
        } catch (e: Exception) {
            scheduleReconnect()
        }
    }

    private fun scheduleReconnect() {
        if (!wantConnected) return
        main.removeCallbacks(reconnectRunnable)
        val delay = when {
            reconnectAttempts <= 0 -> 2_000L
            reconnectAttempts == 1 -> 4_000L
            reconnectAttempts == 2 -> 8_000L
            reconnectAttempts == 3 -> 15_000L
            else -> 30_000L
        }
        reconnectAttempts += 1
        main.postDelayed(reconnectRunnable, delay)
    }

    private val socketListener = object : WebSocketListener() {
        override fun onOpen(webSocket: WebSocket, response: Response) {
            lastFrameAt = System.currentTimeMillis()
            joinRef = nextRef()
            try {
                webSocket.send(RelayFrames.joinFrame(topic, deviceId, joinRef))
            } catch (e: Exception) {
                scheduleReconnect()
            }
        }

        override fun onMessage(webSocket: WebSocket, text: String) {
            if (webSocket !== socket) return
            lastFrameAt = System.currentTimeMillis()
            when (val incoming = RelayFrames.parse(text)) {
                is RelayFrames.Incoming.Reply -> {
                    if (incoming.ref == joinRef) {
                        if (incoming.status == "ok") {
                            joined = true
                            reconnectAttempts = 0
                            try {
                                webSocket.send(
                                    RelayFrames.presenceTrackFrame(
                                        topic,
                                        RelayFrames.presenceMeta(deviceName, platform, System.currentTimeMillis()),
                                        nextRef()
                                    )
                                )
                            } catch (e: Exception) { }
                            main.removeCallbacks(heartbeatRunnable)
                            main.postDelayed(heartbeatRunnable, 25_000L)
                            postState("connected", "")
                            postDevices(onlineDevices())
                        } else {
                            joined = false
                            postState("error", incoming.reason.ifBlank { "join_failed" })
                            try { webSocket.close(1000, "join failed") } catch (e: Exception) { }
                        }
                    } else if (incoming.status != "ok" && incoming.status.isNotBlank()) {
                        // broadcast ack 실패 등
                        postState(if (joined) "connected" else "connecting", "reply:" + incoming.reason)
                    }
                }
                is RelayFrames.Incoming.PresenceState -> {
                    presenceState = RelayPresence.parseState(incoming.state)
                    postDevices(onlineDevices())
                }
                is RelayFrames.Incoming.PresenceDiff -> {
                    presenceState = RelayPresence.applyDiff(presenceState, incoming.diff)
                    postDevices(onlineDevices())
                }
                is RelayFrames.Incoming.Broadcast -> {
                    val decoded = RelayFrames.relayPayloadFrom(incoming)
                    if (decoded is RelayProtocol.Decoded.Ok) {
                        val p = decoded.payload
                        if (RelayProtocol.isForSelf(p, deviceId, seenIds)) {
                            seenIds.add(p.id)
                            while (seenIds.size > 80) {
                                val it = seenIds.iterator()
                                if (it.hasNext()) { it.next(); it.remove() } else break
                            }
                            main.post { listener.onRelayPayload(p) }
                        }
                    }
                }
                else -> { /* heartbeat reply · system · unknown */ }
            }
        }

        override fun onClosing(webSocket: WebSocket, code: Int, reason: String) {
            try { webSocket.close(1000, null) } catch (e: Exception) { }
        }

        override fun onClosed(webSocket: WebSocket, code: Int, reason: String) {
            if (webSocket !== socket) return
            handleDrop("closed")
        }

        override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
            if (webSocket !== socket) return
            val detail = response?.code?.toString() ?: (t.message ?: "failure")
            handleDrop(detail.take(80))
        }
    }

    private fun handleDrop(detail: String) {
        socket = null
        joined = false
        main.removeCallbacks(heartbeatRunnable)
        presenceState = emptyMap()
        postState("disconnected", detail)
        postDevices(emptyList())
        scheduleReconnect()
    }

    /** Relay 본문을 채널에 broadcast 한다. 연결 전이면 false. */
    fun send(payload: RelayProtocol.RelayPayload): Boolean {
        val ws = socket ?: return false
        if (!joined) return false
        return try {
            val json = JSONObject(RelayProtocol.encode(payload))
            val frame = RelayFrames.broadcastFrame(topic, RelayProtocol.EVENT_NAME, json, nextRef())
            ws.send(frame)
        } catch (e: Exception) {
            false
        }
    }

    /** 액티비티가 끝날 때 정리한다. */
    fun destroy() {
        wantConnected = false
        main.removeCallbacksAndMessages(null)
        teardown(notify = false)
        try { wsClient.dispatcher.executorService.shutdown() } catch (e: Exception) { }
        try { wsClient.connectionPool.evictAll() } catch (e: Exception) { }
    }
}
