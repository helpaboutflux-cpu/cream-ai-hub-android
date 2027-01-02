package io.lk.relay

import io.lk.relay.core.DevicePresence
import io.lk.relay.core.RelayProtocol
import io.lk.relay.core.RealtimeFrames
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class RealtimeFramesTest {
    private val self = "device1234567"

    @Test
    fun websocketUrlUsesWssAndAnonKey() {
        val u = RealtimeFrames.websocketUrl("https://dgqagaiaykmrmmyxqtol.supabase.co", "anon-abc")
        assertEquals("wss://dgqagaiaykmrmmyxqtol.supabase.co/realtime/v1/websocket?apikey=anon-abc&vsn=1.0.0", u)
        assertEquals("ws://localhost:54321/realtime/v1/websocket?apikey=k&vsn=1.0.0", RealtimeFrames.websocketUrl("http://localhost:54321/", "k"))
    }

    @Test
    fun joinFrameCarriesPresenceKeyAndBroadcastConfig() {
        val topic = RealtimeFrames.channelTopic("user-1")
        assertEquals("realtime:relay:v1:user-1", topic)
        val o = JSONObject(RealtimeFrames.joinFrame(topic, self, "1"))
        assertEquals(topic, o.getString("topic"))
        assertEquals("phx_join", o.getString("event"))
        assertEquals("1", o.getString("ref"))
        val config = o.getJSONObject("payload").getJSONObject("config")
        assertEquals(self, config.getJSONObject("presence").getString("key"))
        assertTrue(config.getJSONObject("broadcast").getBoolean("ack"))
        assertEquals(false, config.getJSONObject("broadcast").getBoolean("self"))
        assertEquals(false, config.getBoolean("private"))
    }

    @Test
    fun heartbeatAndLeaveFrames() {
        val hb = JSONObject(RealtimeFrames.heartbeatFrame("9"))
        assertEquals("phoenix", hb.getString("topic"))
        assertEquals("heartbeat", hb.getString("event"))
        assertEquals("9", hb.getString("ref"))
        val leave = JSONObject(RealtimeFrames.leaveFrame("realtime:relay:v1:u", "10"))
        assertEquals("phx_leave", leave.getString("event"))
    }

    @Test
    fun broadcastFrameWrapsRelayPayload() {
        val p = RelayProtocol.RelayPayload(
            id = "id1", fromDeviceId = self, fromName = "Galaxy S26", toDeviceId = "tab",
            kind = "text", title = "제목", body = "본문", ts = 1000
        )
        val frame = JSONObject(RealtimeFrames.broadcastFrame("realtime:relay:v1:u", RelayProtocol.EVENT_NAME, JSONObject(RelayProtocol.encode(p)), "2"))
        assertEquals("broadcast", frame.getString("event"))
        val payload = frame.getJSONObject("payload")
        assertEquals("broadcast", payload.getString("type"))
        assertEquals("relay", payload.getString("event"))
        assertEquals("id1", payload.getJSONObject("payload").getString("id"))
        assertEquals("2", frame.getString("ref"))

        // Round trip through the parser
        val incoming = RealtimeFrames.parse(frame.toString())
        assertTrue(incoming is RealtimeFrames.Incoming.Broadcast)
        val decoded = RealtimeFrames.relayPayloadFrom(incoming as RealtimeFrames.Incoming.Broadcast)
        assertTrue(decoded is RelayProtocol.Decoded.Ok)
        assertEquals(p, (decoded as RelayProtocol.Decoded.Ok).payload)
    }

    @Test
    fun parsesReplyPresenceAndHeartbeat() {
        val reply = RealtimeFrames.parse("""{"topic":"realtime:relay:v1:u","event":"phx_reply","ref":"5","payload":{"status":"ok","response":{}}}""")
        assertTrue(reply is RealtimeFrames.Incoming.Reply)
        assertEquals("ok", (reply as RealtimeFrames.Incoming.Reply).status)

        val state = RealtimeFrames.parse("""{"topic":"realtime:relay:v1:u","event":"presence_state","payload":{"devA":{"metas":[{"name":"Galaxy S26","platform":"android","ts":100}]}}}""")
        assertTrue(state is RealtimeFrames.Incoming.PresenceState)
        val devices = DevicePresence.onlineDevices(DevicePresence.parseState((state as RealtimeFrames.Incoming.PresenceState).state), self, 200)
        assertEquals("Galaxy S26", devices.single().name)

        val diff = RealtimeFrames.parse("""{"topic":"realtime:relay:v1:u","event":"presence_diff","payload":{"joins":{},"leaves":{}}}""")
        assertTrue(diff is RealtimeFrames.Incoming.PresenceDiff)

        val hb = RealtimeFrames.parse("""{"topic":"phoenix","event":"phx_reply","ref":"3","payload":{"status":"ok"}}""")
        assertTrue(hb is RealtimeFrames.Incoming.System)

        assertTrue(RealtimeFrames.parse("][") is RealtimeFrames.Incoming.Unknown)
    }

    @Test
    fun broadcastOfOtherEventIsIgnored() {
        val incoming = RealtimeFrames.parse("""{"topic":"realtime:relay:v1:u","event":"broadcast","payload":{"type":"broadcast","event":"cursor","payload":{"x":1}}}""")
        val decoded = RealtimeFrames.relayPayloadFrom(incoming as RealtimeFrames.Incoming.Broadcast)
        assertTrue(decoded is RelayProtocol.Decoded.Err)
    }

    @Test
    fun invalidRelayPayloadInsideBroadcastIsRejected() {
        val incoming = RealtimeFrames.parse("""{"topic":"t","event":"broadcast","payload":{"type":"broadcast","event":"relay","payload":{"v":1,"id":"x"}}}""")
        val decoded = RealtimeFrames.relayPayloadFrom(incoming as RealtimeFrames.Incoming.Broadcast)
        assertTrue(decoded is RelayProtocol.Decoded.Err)
    }

    @Test
    fun presenceMetaTracksNamePlatformAndTime() {
        val m = RealtimeFrames.presenceMeta("Galaxy S26", "android", 12345)
        assertEquals("Galaxy S26", m.getString("name"))
        assertEquals("android", m.getString("platform"))
        assertEquals(12345L, m.getLong("ts"))
    }
}
