package com.cream.aihub

import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.hypot

/**
 * Creamy Browser Android — Relay (relay:v1) 와이어 프로토콜.
 *
 * Relay v1.0.0 앱의 `io.lk.relay.core.RelayProtocol` / `RealtimeFrames` 와 같은 형식을 쓴다.
 *   · 채널   : Supabase Realtime 토픽 `realtime:relay:v1:{LK userId}` (LK 계정 전용)
 *   · 이벤트 : broadcast 이벤트 이름 `relay`
 *   · 본문   : `{ v:1, id, fromDeviceId, fromName, toDeviceId, kind, title, body, url, app, ts }`
 *              kind ∈ text | url | file_meta | context, toDeviceId "*" 는 모든 기기
 *
 * 순수 Kotlin(JVM 단위 테스트 가능)만 둔다. 네트워크·UI는 RelayClient / MainActivity 쪽.
 */
object RelayProtocol {
    const val VERSION = 1
    const val MAX_BODY = 10_000
    const val MAX_TITLE = 200
    const val MAX_URL = 2_048
    const val MAX_ID = 64
    const val MAX_NAME = 48
    const val BROADCAST_ALL = "*"
    const val EVENT_NAME = "relay"
    const val APP_MOBILE = "creamy-mobile"
    const val APP_MOBILE_TABLET = "creamy-mobile-tablet"

    val KINDS = setOf("text", "url", "file_meta", "context")

    data class RelayPayload(
        val v: Int = VERSION,
        val id: String,
        val fromDeviceId: String,
        val fromName: String,
        val toDeviceId: String,
        val kind: String,
        val title: String = "",
        val body: String = "",
        val url: String = "",
        val app: String = "",
        val ts: Long = 0L
    ) {
        val isFile: Boolean get() = kind == "file_meta"
        val isUrlKind: Boolean get() = kind == "url"
    }

    sealed class Decoded {
        data class Ok(val payload: RelayPayload) : Decoded()
        data class Err(val reason: String) : Decoded()
    }

    fun clampTitle(s: String): String = s.replace(Regex("[\\u0000-\\u001F\\u007F]"), " ").trim().take(MAX_TITLE)
    fun clampBody(s: String): String = s.trim().take(MAX_BODY)
    fun clampUrl(s: String): String = s.trim().take(MAX_URL)
    fun clampName(s: String): String = s.trim().take(MAX_NAME)

    fun encode(p: RelayPayload): String {
        val o = JSONObject()
        o.put("v", p.v)
        o.put("id", p.id)
        o.put("fromDeviceId", p.fromDeviceId)
        o.put("fromName", p.fromName)
        o.put("toDeviceId", p.toDeviceId)
        o.put("kind", p.kind)
        o.put("title", p.title)
        o.put("body", p.body)
        o.put("url", p.url)
        o.put("app", p.app)
        o.put("ts", p.ts)
        return o.toString()
    }

    /** 규칙 위반 목록. 비어 있으면 유효하다. */
    fun validate(p: RelayPayload): List<String> {
        val errors = ArrayList<String>()
        if (p.v != VERSION) errors += "version"
        if (p.id.isBlank() || p.id.length > MAX_ID) errors += "id"
        if (p.fromDeviceId.isBlank()) errors += "fromDeviceId"
        if (p.toDeviceId.isBlank()) errors += "toDeviceId"
        if (p.kind !in KINDS) errors += "kind"
        if (p.fromName.length > MAX_NAME) errors += "fromName"
        if (p.title.length > MAX_TITLE) errors += "title"
        if (p.body.length > MAX_BODY) errors += "body"
        if (p.url.length > MAX_URL) errors += "url"
        if (p.ts <= 0L) errors += "ts"
        when (p.kind) {
            "text", "context" -> if (p.body.isBlank()) errors += "body:required"
            "url" -> if (!isHttpUrl(p.url)) errors += "url:required"
            "file_meta" -> {
                if (!isHttpUrl(p.url)) errors += "url:required"
                if (p.title.isBlank()) errors += "title:required"
            }
        }
        return errors
    }

    fun isValid(p: RelayPayload): Boolean = validate(p).isEmpty()

    fun decode(raw: String): Decoded {
        if (raw.length > MAX_BODY + MAX_URL + 2_048) return Decoded.Err("too_large")
        val o = try {
            JSONObject(raw)
        } catch (e: Exception) {
            return Decoded.Err("json")
        }
        val p = try {
            RelayPayload(
                v = o.optInt("v", -1),
                id = o.optString("id", ""),
                fromDeviceId = o.optString("fromDeviceId", ""),
                fromName = o.optString("fromName", ""),
                toDeviceId = o.optString("toDeviceId", ""),
                kind = o.optString("kind", ""),
                title = o.optString("title", ""),
                body = o.optString("body", ""),
                url = o.optString("url", ""),
                app = o.optString("app", ""),
                ts = o.optLong("ts", 0L)
            )
        } catch (e: Exception) {
            return Decoded.Err("fields")
        }
        val errors = validate(p)
        if (errors.isNotEmpty()) return Decoded.Err(errors.joinToString(","))
        return Decoded.Ok(p)
    }

    fun isHttpUrl(url: String): Boolean {
        val t = url.trim()
        if (t.isEmpty() || t.length > MAX_URL) return false
        val lower = t.lowercase()
        if (!(lower.startsWith("http://") || lower.startsWith("https://"))) return false
        val rest = t.substringAfter("://")
        val host = rest.substringBefore('/').substringBefore('?').substringBefore('#')
        if (host.isEmpty() || host.startsWith(".") || host.endsWith(".")) return false
        if (host.any { it.isWhitespace() }) return false
        return true
    }

    fun newId(): String = java.util.UUID.randomUUID().toString().replace("-", "").take(24)

    /**
     * 받은 Relay 항목이 이 기기에서 처리할 대상인지 판단한다.
     *  · 내가 보낸 것(fromDeviceId == self)은 무시
     *  · toDeviceId 가 "*" 이거나 내 deviceId 일 때만 처리
     *  · 이미 처리한 id 는 무시 (재연결 중복 방지)
     */
    fun isForSelf(p: RelayPayload, selfDeviceId: String, seenIds: Set<String>): Boolean {
        if (p.fromDeviceId == selfDeviceId) return false
        if (p.id in seenIds) return false
        if (p.toDeviceId != BROADCAST_ALL && p.toDeviceId != selfDeviceId) return false
        return true
    }
}

/**
 * Supabase Realtime (Phoenix channels) v1 WebSocket 프레임.
 * Relay 앱의 RealtimeFrames 와 같은 토픽·이벤트·페이로드 형식을 만든다.
 */
object RelayFrames {
    const val CHANNEL_PREFIX = "realtime:relay:v1:"
    const val HEARTBEAT_TOPIC = "phoenix"

    fun channelTopic(userId: String): String = CHANNEL_PREFIX + userId

    fun websocketUrl(supabaseUrl: String, anonKey: String): String {
        val base = supabaseUrl.trimEnd('/').replaceFirst("https://", "wss://").replaceFirst("http://", "ws://")
        return "$base/realtime/v1/websocket?apikey=$anonKey&vsn=1.0.0"
    }

    fun joinFrame(topic: String, deviceId: String, ref: String): String {
        val config = JSONObject()
            .put("broadcast", JSONObject().put("ack", true).put("self", false))
            .put("presence", JSONObject().put("key", deviceId))
            .put("private", false)
        return JSONObject()
            .put("topic", topic)
            .put("event", "phx_join")
            .put("payload", JSONObject().put("config", config))
            .put("ref", ref)
            .toString()
    }

    fun heartbeatFrame(ref: String): String =
        JSONObject().put("topic", HEARTBEAT_TOPIC).put("event", "heartbeat").put("payload", JSONObject()).put("ref", ref).toString()

    fun broadcastFrame(topic: String, event: String, payloadJson: JSONObject, ref: String): String {
        val inner = JSONObject().put("type", "broadcast").put("event", event).put("payload", payloadJson)
        return JSONObject()
            .put("topic", topic)
            .put("event", "broadcast")
            .put("payload", inner)
            .put("ref", ref)
            .toString()
    }

    fun leaveFrame(topic: String, ref: String): String =
        JSONObject().put("topic", topic).put("event", "phx_leave").put("payload", JSONObject()).put("ref", ref).toString()

    /** 이 기기의 존재 표시 메타. */
    fun presenceMeta(name: String, platform: String, nowMs: Long): JSONObject =
        JSONObject().put("name", name).put("platform", platform).put("ts", nowMs)

    /** 접속 직후 내 기기를 온라인 기기 목록에 올리는 presence track 프레임. */
    fun presenceTrackFrame(topic: String, meta: JSONObject, ref: String): String =
        JSONObject()
            .put("topic", topic)
            .put("event", "presence")
            .put(
                "payload",
                JSONObject().put("type", "presence").put("event", "track").put("payload", meta)
            )
            .put("ref", ref)
            .toString()

    sealed class Incoming {
        data class Reply(val ref: String, val status: String, val reason: String = "") : Incoming()
        data class PresenceState(val state: JSONObject) : Incoming()
        data class PresenceDiff(val diff: JSONObject) : Incoming()
        data class Broadcast(val event: String, val payload: JSONObject) : Incoming()
        data class System(val event: String, val payload: JSONObject) : Incoming()
        data class Unknown(val raw: String) : Incoming()
    }

    fun parse(frame: String): Incoming {
        val o = try {
            JSONObject(frame)
        } catch (e: Exception) {
            return Incoming.Unknown(frame.take(120))
        }
        val topic = o.optString("topic", "")
        val event = o.optString("event", "")
        val payload = o.optJSONObject("payload") ?: JSONObject()
        if (topic == HEARTBEAT_TOPIC) return Incoming.System(event, payload)
        return when (event) {
            "phx_reply" -> Incoming.Reply(
                ref = o.optString("ref", ""),
                status = payload.optString("status", ""),
                reason = payload.optString("reason", "")
            )
            "presence_state" -> Incoming.PresenceState(payload)
            "presence_diff" -> Incoming.PresenceDiff(payload)
            "broadcast" -> Incoming.Broadcast(event = payload.optString("event", ""), payload = payload.optJSONObject("payload") ?: JSONObject())
            else -> Incoming.System(event, payload)
        }
    }

    /** broadcast 프레임 안쪽 payload 에서 Relay 본문을 꺼낸다. */
    fun relayPayloadFrom(broadcast: Incoming.Broadcast): RelayProtocol.Decoded {
        if (broadcast.event != RelayProtocol.EVENT_NAME) return RelayProtocol.Decoded.Err("event")
        val inner = broadcast.payload.optJSONObject("payload")
            ?: broadcast.payload.takeIf { it.has("id") && it.has("kind") }
            ?: return RelayProtocol.Decoded.Err("empty")
        return RelayProtocol.decode(inner.toString())
    }
}

/**
 * LK 계정 채널의 Presence 상태 관리 (순수 로직).
 * 키는 기기 id, 메타는 `{ name, platform, ts }`.
 */
object RelayPresence {
    const val ONLINE_TTL_MS = 75_000L

    data class Meta(val name: String, val platform: String, val ts: Long, val phxRef: String = "")

    data class Entry(val key: String, val metas: List<Meta>)

    data class OnlineDevice(
        val deviceId: String,
        val name: String,
        val platform: String,
        val lastSeen: Long,
        val isSelf: Boolean = false
    )

    private fun parseMetas(obj: JSONObject?): List<Meta> {
        if (obj == null) return emptyList()
        val arr = obj.optJSONArray("metas") ?: return emptyList()
        val out = ArrayList<Meta>(arr.length())
        for (i in 0 until arr.length()) {
            val m = arr.optJSONObject(i) ?: continue
            out += Meta(
                name = m.optString("name", ""),
                platform = m.optString("platform", "android"),
                ts = m.optLong("ts", 0L),
                phxRef = m.optString("phx_ref", "")
            )
        }
        return out
    }

    fun parseState(json: JSONObject?): Map<String, Entry> {
        if (json == null) return emptyMap()
        val out = LinkedHashMap<String, Entry>()
        val keys = json.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            val obj = json.optJSONObject(k) ?: continue
            val metas = parseMetas(obj)
            if (metas.isNotEmpty()) out[k] = Entry(k, metas)
        }
        return out
    }

    fun applyDiff(state: Map<String, Entry>, diff: JSONObject?): Map<String, Entry> {
        if (diff == null) return state
        val out = LinkedHashMap(state)
        val joins = diff.optJSONObject("joins")
        if (joins != null) {
            val keys = joins.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                val obj = joins.optJSONObject(k) ?: continue
                val metas = parseMetas(obj)
                if (metas.isNotEmpty()) out[k] = Entry(k, metas)
            }
        }
        val leaves = diff.optJSONObject("leaves")
        if (leaves != null) {
            val keys = leaves.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                out.remove(k)
            }
        }
        return out
    }

    fun onlineDevices(
        state: Map<String, Entry>,
        selfDeviceId: String,
        nowMs: Long,
        ttlMs: Long = ONLINE_TTL_MS,
        includeSelf: Boolean = false
    ): List<OnlineDevice> {
        val latest = HashMap<String, OnlineDevice>()
        for ((key, entry) in state) {
            for (meta in entry.metas) {
                val deviceId = key.ifBlank { meta.phxRef }
                if (deviceId.isBlank()) continue
                val pureId = deviceId.substringBefore("_ref")
                val prev = latest[pureId]
                val candidate = OnlineDevice(
                    deviceId = pureId,
                    name = RelayDeviceNames.sanitize(meta.name).ifBlank { "기기" },
                    platform = meta.platform.ifBlank { "android" },
                    lastSeen = meta.ts,
                    isSelf = pureId == selfDeviceId
                )
                if (prev == null || candidate.lastSeen >= prev.lastSeen) latest[pureId] = candidate
            }
        }
        return latest.values
            .filter { includeSelf || !it.isSelf }
            .filter { d -> d.lastSeen <= 0L || nowMs - d.lastSeen <= ttlMs }
            .sortedWith(compareBy({ it.name.lowercase() }, { it.deviceId }))
    }

    fun platformLabel(platform: String): String = when (platform.lowercase()) {
        "android" -> "Android"
        "tablet" -> "태블릿"
        "windows", "pc" -> "Windows PC"
        "mac", "macos" -> "Mac"
        "web" -> "웹"
        "tv" -> "TV"
        else -> platform.ifBlank { "기기" }
    }
}

/** Relay 앱(DeviceNames)과 같은 규칙으로 기기 모델명을 짧은 이름으로 바꾼다. */
object RelayDeviceNames {
    private val TABLE: List<Pair<Regex, String>> = listOf(
        Regex("^SM-S94[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy S26",
        Regex("^SM-S93[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy S25",
        Regex("^SM-S92[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy S24",
        Regex("^SM-F96[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy Z Fold",
        Regex("^SM-F95[0-9].*", RegexOption.IGNORE_CASE) to "Galaxy Z Fold",
        Regex("^SM-F7[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Galaxy Z Flip",
        Regex("^SM-X93[0-9].*", RegexOption.IGNORE_CASE) to "Tab S11 Ultra",
        Regex("^SM-X92[0-9].*", RegexOption.IGNORE_CASE) to "Tab S11",
        Regex("^SM-X91[0-9].*", RegexOption.IGNORE_CASE) to "Tab S10",
        Regex("^SM-X8[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Tab S9",
        Regex("^SM-A3[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Galaxy A",
        Regex("^SM-A5[0-9]{2}.*", RegexOption.IGNORE_CASE) to "Galaxy A"
    )

    fun friendly(model: String): String {
        val m = model.trim()
        if (m.isEmpty()) return "기기"
        for ((rx, name) in TABLE) if (rx.matches(m)) return name
        return sanitize(m)
    }

    fun sanitize(input: String): String =
        input.replace(Regex("[\\u0000-\\u001F\\u007F]"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
            .take(32)

    fun platformFor(model: String): String {
        val m = model.uppercase()
        return if (m.startsWith("SM-X") || m.startsWith("SM-T")) "tablet" else "android"
    }
}

/**
 * 두 손가락 위로 스와이프 감지 (순수 로직, 1손가락 스크롤과 충돌하지 않는다).
 *
 *  · ACTION_DOWN            : 대기
 *  · ACTION_POINTER_DOWN(2) : 추적 시작 (중심점·손가락 간격·시각 기록)
 *  · ACTION_MOVE            : 손가락이 정확히 2개일 때만 중심점 갱신.
 *                             손가락 간격이 35% 넘게 변하면(핀치 확대/축소) 취소.
 *  · ACTION_POINTER_UP      : 두 손가락 중 하나가 떨어지는 순간 판정.
 *      - 위로 이동량(dy = startY - lastY) ≥ minDistancePx
 *      - |dx| ≤ dy × maxHorizontalRatio
 *      - 소요 시간 ≤ maxDurationMs, 속도 ≥ minVelocityPxPerMs
 *  · ACTION_UP / CANCEL     : 취소
 */
class TwoFingerSwipeUpDetector(
    private val minDistancePx: Float,
    private val maxDurationMs: Long = 650L,
    private val maxHorizontalRatio: Float = 0.55f,
    private val minVelocityPxPerMs: Float = 0.30f,
    private val maxSpanChangeRatio: Float = 0.35f
) {
    companion object {
        const val ACT_DOWN = 0
        const val ACT_POINTER_DOWN = 1
        const val ACT_MOVE = 2
        const val ACT_POINTER_UP = 3
        const val ACT_UP = 4
        const val ACT_CANCEL = 5
    }

    private var active = false
    private var startX = 0f
    private var startY = 0f
    private var lastX = 0f
    private var lastY = 0f
    private var startSpan = 0f
    private var startTime = 0L
    private var lastTime = 0L

    val isTracking: Boolean get() = active

    fun reset() {
        active = false
    }

    /**
     * @param action ACT_* 상수
     * @param xs, ys 현재 이벤트의 모든 포인터 좌표 (pointerCount 만큼)
     * @return 이 이벤트로 두 손가락 위로 스와이프가 완성되면 true
     */
    fun onTouch(action: Int, xs: FloatArray, ys: FloatArray, timeMs: Long): Boolean {
        val n = minOf(xs.size, ys.size)
        when (action) {
            ACT_DOWN -> {
                active = false
            }
            ACT_POINTER_DOWN -> {
                if (n == 2) {
                    startX = (xs[0] + xs[1]) / 2f
                    startY = (ys[0] + ys[1]) / 2f
                    lastX = startX
                    lastY = startY
                    startSpan = hypot(xs[0] - xs[1], ys[0] - ys[1])
                    startTime = timeMs
                    lastTime = timeMs
                    active = true
                } else {
                    active = false
                }
            }
            ACT_MOVE -> {
                if (!active) return false
                if (n != 2) {
                    active = false
                    return false
                }
                val span = hypot(xs[0] - xs[1], ys[0] - ys[1])
                if (startSpan > 1f) {
                    val change = abs(span - startSpan) / startSpan
                    if (change > maxSpanChangeRatio) {
                        active = false
                        return false
                    }
                }
                lastX = (xs[0] + xs[1]) / 2f
                lastY = (ys[0] + ys[1]) / 2f
                lastTime = timeMs
            }
            ACT_POINTER_UP -> {
                if (!active) return false
                if (n == 2) {
                    lastX = (xs[0] + xs[1]) / 2f
                    lastY = (ys[0] + ys[1]) / 2f
                    lastTime = timeMs
                }
                active = false
                return isSwipeUp()
            }
            ACT_UP, ACT_CANCEL -> {
                active = false
            }
        }
        return false
    }

    private fun isSwipeUp(): Boolean {
        val dy = startY - lastY
        if (dy < minDistancePx) return false
        val dx = abs(lastX - startX)
        if (dx > dy * maxHorizontalRatio) return false
        val dur = lastTime - startTime
        if (dur <= 0L || dur > maxDurationMs) return false
        return dy / dur.toFloat() >= minVelocityPxPerMs
    }
}
