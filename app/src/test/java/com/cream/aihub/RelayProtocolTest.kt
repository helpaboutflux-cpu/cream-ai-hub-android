package com.cream.aihub

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class RelayProtocolTest {

    private fun samplePayload(
        kind: String = "url",
        url: String = "https://example.org/page",
        to: String = RelayProtocol.BROADCAST_ALL,
        from: String = "device-a",
        id: String = "id-1"
    ) = RelayProtocol.RelayPayload(
        id = id,
        fromDeviceId = from,
        fromName = "Galaxy S26",
        toDeviceId = to,
        kind = kind,
        title = "example.org · page",
        body = if (kind == "text") "안녕" else "",
        url = url,
        app = RelayProtocol.APP_MOBILE,
        ts = 1_700_000_000_000L
    )

    /* ---------------- Relay 본문 encode / decode / validate ---------------- */

    @Test fun encodeDecode_urlPayload_roundTrips() {
        val p = samplePayload()
        val raw = RelayProtocol.encode(p)
        val d = RelayProtocol.decode(raw)
        assertTrue(d is RelayProtocol.Decoded.Ok)
        val q = (d as RelayProtocol.Decoded.Ok).payload
        assertEquals(p, q)
        assertEquals(1, JSONObject(raw).getInt("v"))
        assertEquals("creamy-mobile", JSONObject(raw).getString("app"))
        assertEquals("relay", RelayProtocol.EVENT_NAME)
    }

    @Test fun encodeDecode_textPayload_roundTrips() {
        val p = samplePayload(kind = "text", url = "").copy(title = "안녕")
        val d = RelayProtocol.decode(RelayProtocol.encode(p))
        assertTrue(d is RelayProtocol.Decoded.Ok)
        assertEquals("안녕", (d as RelayProtocol.Decoded.Ok).payload.body)
    }

    @Test fun decode_rejects_badJson_version_missingFields_and_badKind() {
        assertTrue(RelayProtocol.decode("not json") is RelayProtocol.Decoded.Err)
        val wrongV = JSONObject(RelayProtocol.encode(samplePayload())).put("v", 2).toString()
        assertTrue(RelayProtocol.decode(wrongV) is RelayProtocol.Decoded.Err)
        val noUrl = JSONObject(RelayProtocol.encode(samplePayload())).put("url", "").toString()
        assertTrue(RelayProtocol.decode(noUrl) is RelayProtocol.Decoded.Err)
        val badKind = JSONObject(RelayProtocol.encode(samplePayload())).put("kind", "hack").toString()
        assertTrue(RelayProtocol.decode(badKind) is RelayProtocol.Decoded.Err)
        val noTs = JSONObject(RelayProtocol.encode(samplePayload())).put("ts", 0).toString()
        assertTrue(RelayProtocol.decode(noTs) is RelayProtocol.Decoded.Err)
        val noId = JSONObject(RelayProtocol.encode(samplePayload())).put("id", "").toString()
        assertTrue(RelayProtocol.decode(noId) is RelayProtocol.Decoded.Err)
        val emptyText = RelayProtocol.encode(samplePayload(kind = "text", url = "").copy(body = "  "))
        assertTrue(RelayProtocol.decode(emptyText) is RelayProtocol.Decoded.Err)
    }

    @Test fun validate_covers_allKinds() {
        assertTrue(RelayProtocol.isValid(samplePayload(kind = "url")))
        assertTrue(RelayProtocol.isValid(samplePayload(kind = "text", url = "")))
        assertTrue(RelayProtocol.isValid(samplePayload(kind = "context", url = "").copy(body = "지금 페이지")))
        assertTrue(RelayProtocol.isValid(samplePayload(kind = "file_meta", url = "https://host.local/f")))
        assertFalse(RelayProtocol.isValid(samplePayload(kind = "file_meta", url = "https://host.local/f").copy(title = "")))
        assertFalse(RelayProtocol.isValid(samplePayload().copy(toDeviceId = "")))
        assertFalse(RelayProtocol.isValid(samplePayload().copy(fromDeviceId = "")))
        assertFalse(RelayProtocol.isValid(samplePayload().copy(fromName = "x".repeat(60))))
        assertFalse(RelayProtocol.isValid(samplePayload().copy(ts = 0)))
    }

    /* ---------------- URL 검증 ---------------- */

    @Test fun isHttpUrl_acceptsOnlyHttpAndValidHost() {
        assertTrue(RelayProtocol.isHttpUrl("https://example.com"))
        assertTrue(RelayProtocol.isHttpUrl("http://sub.domain.co.kr/a?b=1#c"))
        assertTrue(RelayProtocol.isHttpUrl("  https://example.com/path  "))
        assertFalse(RelayProtocol.isHttpUrl("javascript:alert(1)"))
        assertFalse(RelayProtocol.isHttpUrl("file:///android_asset/start_page.html"))
        assertFalse(RelayProtocol.isHttpUrl("ftp://example.com"))
        assertFalse(RelayProtocol.isHttpUrl("https://"))
        assertFalse(RelayProtocol.isHttpUrl("https://.com"))
        assertFalse(RelayProtocol.isHttpUrl("https://exa mple.com"))
        assertFalse(RelayProtocol.isHttpUrl(""))
        assertFalse(RelayProtocol.isHttpUrl("https://example.com/" + "a".repeat(RelayProtocol.MAX_URL)))
        assertFalse(RelayProtocol.isHttpUrl("intent://scan/#Intent;scheme=zxing;end"))
    }

    /* ---------------- 필터링 ---------------- */

    @Test fun isForSelf_handlesSelfBroadcastTargetAndDuplicates() {
        val p = samplePayload(to = "*", from = "other-phone")
        assertTrue(RelayProtocol.isForSelf(p, "me", emptySet()))
        assertFalse(RelayProtocol.isForSelf(p.copy(fromDeviceId = "me"), "me", emptySet()))
        assertTrue(RelayProtocol.isForSelf(p.copy(toDeviceId = "me"), "me", emptySet()))
        assertFalse(RelayProtocol.isForSelf(p.copy(toDeviceId = "another"), "me", emptySet()))
        assertFalse(RelayProtocol.isForSelf(p, "me", setOf("id-1")))
    }

    /* ---------------- 프레임(토픽 · join · broadcast · presence) ---------------- */

    @Test fun frames_topic_and_websocketUrl() {
        assertEquals("realtime:relay:v1:user-123", RelayFrames.channelTopic("user-123"))
        assertEquals(
            "wss://dgqagaiaykmrmmyxqtol.supabase.co/realtime/v1/websocket?apikey=KEY&vsn=1.0.0",
            RelayFrames.websocketUrl("https://dgqagaiaykmrmmyxqtol.supabase.co/", "KEY")
        )
    }

    @Test fun joinFrame_matchesRelayAppConfig() {
        val o = JSONObject(RelayFrames.joinFrame("realtime:relay:v1:u", "dev1", "1"))
        assertEquals("realtime:relay:v1:u", o.getString("topic"))
        assertEquals("phx_join", o.getString("event"))
        val cfg = o.getJSONObject("payload").getJSONObject("config")
        assertTrue(cfg.getJSONObject("broadcast").getBoolean("ack"))
        assertFalse(cfg.getJSONObject("broadcast").getBoolean("self"))
        assertEquals("dev1", cfg.getJSONObject("presence").getString("key"))
        assertFalse(cfg.getBoolean("private"))
    }

    @Test fun broadcastFrame_wrapsRelayPayload_andParsesBack() {
        val payload = samplePayload()
        val json = JSONObject(RelayProtocol.encode(payload))
        val frame = RelayFrames.broadcastFrame("realtime:relay:v1:u", RelayProtocol.EVENT_NAME, json, "9")
        val o = JSONObject(frame)
        assertEquals("broadcast", o.getString("event"))
        assertEquals("relay", o.getJSONObject("payload").getString("event"))
        assertEquals("broadcast", o.getJSONObject("payload").getString("type"))

        // 서버가 되돌려 주는 broadcast 프레임을 그대로 파싱한다
        val incoming = JSONObject()
            .put("topic", "realtime:relay:v1:u")
            .put("event", "broadcast")
            .put(
                "payload",
                JSONObject().put("type", "broadcast").put("event", "relay").put("payload", json)
            ).toString()
        val parsed = RelayFrames.parse(incoming)
        assertTrue(parsed is RelayFrames.Incoming.Broadcast)
        val d = RelayFrames.relayPayloadFrom(parsed as RelayFrames.Incoming.Broadcast)
        assertTrue(d is RelayProtocol.Decoded.Ok)
        assertEquals(payload.url, (d as RelayProtocol.Decoded.Ok).payload.url)
    }

    @Test fun relayPayloadFrom_acceptsUnwrappedAndRejectsOtherEvents() {
        val payload = samplePayload()
        val unwrapped = JSONObject()
            .put("topic", "t")
            .put("event", "broadcast")
            .put("payload", JSONObject().put("type", "broadcast").put("event", "relay").put("payload", JSONObject(RelayProtocol.encode(payload))).put("id", payload.id).put("kind", payload.kind))
            .toString()
        val p1 = RelayFrames.parse(unwrapped) as RelayFrames.Incoming.Broadcast
        // payload.payload 가 없고 payload 자체가 본문 필드를 가진 경우
        val direct = RelayFrames.Incoming.Broadcast("relay", JSONObject(RelayProtocol.encode(payload)))
        assertTrue(RelayFrames.relayPayloadFrom(direct) is RelayProtocol.Decoded.Ok)
        assertTrue(RelayFrames.relayPayloadFrom(RelayFrames.Incoming.Broadcast("other", JSONObject(RelayProtocol.encode(payload)))) is RelayProtocol.Decoded.Err)
        assertNotNull(p1)
    }

    @Test fun parse_classifiesPhoenixFrames() {
        val reply = JSONObject().put("topic", "t").put("event", "phx_reply")
            .put("payload", JSONObject().put("status", "ok")).put("ref", "1").toString()
        val r = RelayFrames.parse(reply)
        assertTrue(r is RelayFrames.Incoming.Reply)
        assertEquals("ok", (r as RelayFrames.Incoming.Reply).status)

        val hb = JSONObject().put("topic", "phoenix").put("event", "phx_reply")
            .put("payload", JSONObject()).put("ref", "2").toString()
        assertTrue(RelayFrames.parse(hb) is RelayFrames.Incoming.System)

        val state = JSONObject().put("topic", "t").put("event", "presence_state")
            .put("payload", JSONObject().put("dev1", JSONObject().put("metas", org.json.JSONArray()))).toString()
        assertTrue(RelayFrames.parse(state) is RelayFrames.Incoming.PresenceState)

        val diff = JSONObject().put("topic", "t").put("event", "presence_diff")
            .put("payload", JSONObject().put("joins", JSONObject())).toString()
        assertTrue(RelayFrames.parse(diff) is RelayFrames.Incoming.PresenceDiff)

        assertTrue(RelayFrames.parse("{broken") is RelayFrames.Incoming.Unknown)
    }

    @Test fun presenceTrackFrame_hasTrackShape() {
        val meta = RelayFrames.presenceMeta("Galaxy S26", "android", 123L)
        val o = JSONObject(RelayFrames.presenceTrackFrame("realtime:relay:v1:u", meta, "3"))
        assertEquals("presence", o.getString("event"))
        val p = o.getJSONObject("payload")
        assertEquals("presence", p.getString("type"))
        assertEquals("track", p.getString("event"))
        assertEquals("Galaxy S26", p.getJSONObject("payload").getString("name"))
        assertEquals("android", p.getJSONObject("payload").getString("platform"))
        assertEquals(123L, p.getJSONObject("payload").getLong("ts"))
    }

    /* ---------------- Presence ---------------- */

    private fun stateJson(vararg devices: Triple<String, String, Long>): JSONObject {
        val o = JSONObject()
        for ((id, name, ts) in devices) {
            o.put(
                id,
                JSONObject().put(
                    "metas",
                    org.json.JSONArray().put(
                        JSONObject().put("name", name).put("platform", "android").put("ts", ts).put("phx_ref", "r-" + id)
                    )
                )
            )
        }
        return o
    }

    @Test fun presence_onlineDevices_excludesSelf_dedupes_andDropsStale() {
        val now = 1_000_000L
        val state = RelayPresence.parseState(
            stateJson(
                Triple("me", "Galaxy S26", now - 1_000),
                Triple("pc", "Windows PC", now - 2_000),
                Triple("old", "Old Phone", now - 200_000),
                Triple("tab", "Tab S11 Ultra", now - 500)
            )
        )
        val list = RelayPresence.onlineDevices(state, "me", now)
        assertEquals(2, list.size)
        assertEquals("Tab S11 Ultra", list[0].name)
        assertEquals("Windows PC", list[1].name)
        assertTrue(RelayPresence.onlineDevices(state, "me", now, includeSelf = true).any { it.isSelf })

        // _ref 접미사가 붙은 중복 키는 같은 기기로 합친다
        val dup = JSONObject()
        dup.put("pc", JSONObject().put("metas", org.json.JSONArray().put(JSONObject().put("name", "Old PC").put("ts", 100))))
        dup.put("pc_ref", JSONObject().put("metas", org.json.JSONArray().put(JSONObject().put("name", "New PC").put("ts", 200))))
        val deduped = RelayPresence.onlineDevices(RelayPresence.parseState(dup), "me", 300)
        assertEquals(1, deduped.size)
        assertEquals("New PC", deduped[0].name)
        assertEquals("pc", deduped[0].deviceId)
    }

    @Test fun presence_applyDiff_joinsAndLeaves() {
        val base = RelayPresence.parseState(stateJson(Triple("a", "A", 100)))
        val diff = JSONObject()
            .put("joins", stateJson(Triple("b", "B", 200)))
            .put("leaves", JSONObject().put("a", JSONObject()))
        val next = RelayPresence.applyDiff(base, diff)
        assertEquals(setOf("b"), next.keys)
        assertEquals("Android", RelayPresence.platformLabel("android"))
        assertEquals("Windows PC", RelayPresence.platformLabel("windows"))
    }

    @Test fun deviceNames_mapSamsungModelsLikeRelay() {
        assertEquals("Galaxy S26", RelayDeviceNames.friendly("SM-S942N"))
        assertEquals("Tab S11 Ultra", RelayDeviceNames.friendly("SM-X930N"))
        assertEquals("SM-Z999", RelayDeviceNames.friendly("SM-Z999"))
        assertEquals("tablet", RelayDeviceNames.platformFor("SM-X930N"))
        assertEquals("android", RelayDeviceNames.platformFor("SM-S942N"))
        assertEquals("Galaxy S26", RelayDeviceNames.sanitize("Galaxy\u0000 S26"))
    }

    /* ---------------- 두 손가락 위로 스와이프 ---------------- */

    private fun touch(
        d: TwoFingerSwipeUpDetector, action: Int, x0: Float, y0: Float, x1: Float, y1: Float, t: Long
    ): Boolean = d.onTouch(action, floatArrayOf(x0, x1), floatArrayOf(y0, y1), t)

    @Test fun swipe_twoFingersUp_completesOnPointerUp() {
        val d = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        assertFalse(touch(d, TwoFingerSwipeUpDetector.ACT_DOWN, 100f, 800f, 0f, 0f, 0))
        assertFalse(touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 10))
        assertTrue(d.isTracking)
        assertFalse(touch(d, TwoFingerSwipeUpDetector.ACT_MOVE, 100f, 700f, 300f, 700f, 80))
        assertFalse(touch(d, TwoFingerSwipeUpDetector.ACT_MOVE, 100f, 550f, 300f, 550f, 150))
        // 한 손가락이 떨어지는 순간 판정: dy = 250, dx = 0, 140ms
        assertTrue(touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 100f, 420f, 300f, 420f, 180))
        assertFalse(d.isTracking)
    }

    @Test fun swipe_oneFingerScroll_neverTriggers() {
        val d = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        d.onTouch(TwoFingerSwipeUpDetector.ACT_DOWN, floatArrayOf(100f), floatArrayOf(900f), 0)
        assertFalse(d.onTouch(TwoFingerSwipeUpDetector.ACT_MOVE, floatArrayOf(100f), floatArrayOf(300f), 50))
        assertFalse(d.onTouch(TwoFingerSwipeUpDetector.ACT_MOVE, floatArrayOf(100f), floatArrayOf(100f), 100))
        assertFalse(d.onTouch(TwoFingerSwipeUpDetector.ACT_UP, floatArrayOf(100f), floatArrayOf(100f), 130))
        assertFalse(d.isTracking)
    }

    @Test fun swipe_rejectsTooShort_tooSlow_tooLateral_pinch_andThirdFinger() {
        // 너무 짧음
        val short = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(short, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 0)
        touch(short, TwoFingerSwipeUpDetector.ACT_MOVE, 100f, 750f, 300f, 750f, 50)
        assertFalse(touch(short, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 100f, 720f, 300f, 720f, 60))

        // 너무 느림 (650ms 초과)
        val slow = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(slow, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 0)
        assertFalse(touch(slow, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 100f, 500f, 300f, 500f, 900))

        // 좌우로 크게 흔들림
        val lateral = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(lateral, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 0)
        assertFalse(touch(lateral, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 450f, 650f, 650f, 650f, 100))

        // 아래로 이동
        val down = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(down, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 300f, 300f, 300f, 0)
        assertFalse(touch(down, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 100f, 600f, 300f, 600f, 120))

        // 핀치(손가락 간격이 크게 벌어짐)는 취소
        val pinch = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(pinch, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 200f, 800f, 300f, 800f, 0)
        assertFalse(touch(pinch, TwoFingerSwipeUpDetector.ACT_MOVE, 100f, 600f, 400f, 600f, 100))
        assertFalse(pinch.isTracking)

        // 세 번째 손가락이 닿으면 취소
        val third = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(third, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 0)
        third.onTouch(
            TwoFingerSwipeUpDetector.ACT_POINTER_DOWN,
            floatArrayOf(100f, 300f, 500f),
            floatArrayOf(760f, 760f, 760f),
            40
        )
        assertFalse(third.isTracking)

        // 취소 이벤트
        val cancel = TwoFingerSwipeUpDetector(minDistancePx = 100f)
        touch(cancel, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 0)
        touch(cancel, TwoFingerSwipeUpDetector.ACT_MOVE, 100f, 500f, 300f, 500f, 80)
        touch(cancel, TwoFingerSwipeUpDetector.ACT_CANCEL, 100f, 500f, 300f, 500f, 90)
        assertFalse(cancel.isTracking)
    }

    @Test fun swipe_velocityThreshold_andReset() {
        // 120px / 500ms = 0.24px/ms < 0.30 → 거부
        val d = TwoFingerSwipeUpDetector(minDistancePx = 100f, minVelocityPxPerMs = 0.30f)
        touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 0)
        assertFalse(touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 100f, 680f, 300f, 680f, 500))
        // 같은 이동을 200ms 만에 → 0.6px/ms → 통과
        touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 1000)
        assertTrue(touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_UP, 100f, 680f, 300f, 680f, 1200))
        // reset 후에는 추적하지 않는다
        touch(d, TwoFingerSwipeUpDetector.ACT_POINTER_DOWN, 100f, 800f, 300f, 800f, 2000)
        d.reset()
        assertFalse(d.isTracking)
    }
}
