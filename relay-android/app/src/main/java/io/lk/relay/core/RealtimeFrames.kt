package io.lk.relay.core

import org.json.JSONObject

/**
 * Supabase Realtime (Phoenix channels) v1 WebSocket frames.
 * Docs: https://supabase.com/docs/guides/realtime/realtime-quickstart
 *
 * Pure builders/parsers so the wire format is verified by JVM tests.
 */
object RealtimeFrames {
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

    /** Presence track metadata for this device. */
    fun presenceMeta(name: String, platform: String, nowMs: Long): JSONObject =
        JSONObject().put("name", name).put("platform", platform).put("ts", nowMs)

    sealed class Incoming {
        data class Reply(val ref: String, val status: String, val reason: String = "") : Incoming()
        data class PresenceState(val state: JSONObject) : Incoming()
        data class PresenceDiff(val diff: JSONObject) : Incoming()
        data class Broadcast(val event: String, val payload: JSONObject) : Incoming()
        data class System(val event: String, val payload: JSONObject) : Incoming()
        data class Unknown(val raw: String) : Incoming()
    }

    /** Classifies one WebSocket text frame. */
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
            "system", "postgres_changes" -> Incoming.System(event, payload)
            else -> Incoming.System(event, payload)
        }
    }

    /** Extracts a Relay payload from a broadcast frame's inner payload. */
    fun relayPayloadFrom(broadcast: Incoming.Broadcast): RelayProtocol.Decoded {
        if (broadcast.event != RelayProtocol.EVENT_NAME) return RelayProtocol.Decoded.Err("event")
        // Realtime wraps broadcast payloads as { type:"broadcast", event:"relay", payload:{...} }
        val inner = broadcast.payload.optJSONObject("payload")
            ?: broadcast.payload.takeIf { it.has("id") && it.has("kind") }
            ?: return RelayProtocol.Decoded.Err("empty")
        return RelayProtocol.decode(inner.toString())
    }
}
