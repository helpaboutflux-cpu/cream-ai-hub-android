package io.lk.relay

import io.lk.relay.core.RelayProtocol
import io.lk.relay.core.RelayProtocol.RelayPayload
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class RelayProtocolTest {
    private fun payload(
        kind: String = "text",
        body: String = "안녕 Relay",
        url: String = "",
        title: String = "안녕"
    ) = RelayPayload(
        id = "id123",
        fromDeviceId = "devA",
        fromName = "Galaxy S26",
        toDeviceId = "devB",
        kind = kind,
        title = title,
        body = body,
        url = url,
        app = "chrome",
        ts = 1_700_000_000_000L
    )

    @Test
    fun encodeDecodeRoundTripKeepsEveryField() {
        val p = payload()
        val decoded = RelayProtocol.decode(RelayProtocol.encode(p))
        assertTrue(decoded is RelayProtocol.Decoded.Ok)
        assertEquals(p, (decoded as RelayProtocol.Decoded.Ok).payload)
    }

    @Test
    fun encodedJsonUsesTheDocumentedSchemaKeys() {
        val o = JSONObject(RelayProtocol.encode(payload(kind = "url", url = "https://example.com/a", body = "https://example.com/a")))
        assertEquals(1, o.getInt("v"))
        for (k in listOf("id", "fromDeviceId", "fromName", "toDeviceId", "kind", "title", "body", "url", "app", "ts")) {
            assertTrue("missing $k", o.has(k))
        }
        assertEquals(11, o.length())
    }

    @Test
    fun validPayloadsOfEveryKindPass() {
        assertTrue(RelayProtocol.isValid(payload(kind = "text", body = "hello")))
        assertTrue(RelayProtocol.isValid(payload(kind = "context", body = "화면 정보")))
        assertTrue(RelayProtocol.isValid(payload(kind = "url", url = "https://naver.com", body = "네이버")))
        assertTrue(RelayProtocol.isValid(payload(kind = "file_meta", url = "http://192.168.0.5:8080/relay/f1?t=abc", title = "photo.jpg")))
    }

    @Test
    fun validationRejectsBrokenRules() {
        assertTrue(RelayProtocol.validate(payload().copy(v = 2)).contains("version"))
        assertTrue(RelayProtocol.validate(payload().copy(id = "")).contains("id"))
        assertTrue(RelayProtocol.validate(payload().copy(kind = "video")).contains("kind"))
        assertTrue(RelayProtocol.validate(payload().copy(fromDeviceId = "")).contains("fromDeviceId"))
        assertTrue(RelayProtocol.validate(payload().copy(toDeviceId = "")).contains("toDeviceId"))
        assertTrue(RelayProtocol.validate(payload().copy(ts = 0)).contains("ts"))
        assertTrue(RelayProtocol.validate(payload(kind = "text", body = " ")).contains("body:required"))
        assertTrue(RelayProtocol.validate(payload(kind = "url", url = "ftp://x.com")).contains("url:required"))
        assertTrue(RelayProtocol.validate(payload(kind = "file_meta", url = "", title = "a.jpg")).contains("url:required"))
        assertTrue(RelayProtocol.validate(payload(kind = "file_meta", url = "http://10.0.0.2:1/relay/a?t=b", title = "")).contains("title:required"))
    }

    @Test
    fun validationRejectsOversizedBody() {
        val big = payload(body = "a".repeat(RelayProtocol.MAX_BODY + 1))
        assertTrue(RelayProtocol.validate(big).contains("body"))
        assertTrue(RelayProtocol.isValid(payload(body = "a".repeat(RelayProtocol.MAX_BODY))))
    }

    @Test
    fun decodeRejectsWrongVersionMissingFieldsAndGarbage() {
        assertTrue(RelayProtocol.decode("not json") is RelayProtocol.Decoded.Err)
        val wrongV = JSONObject(RelayProtocol.encode(payload())).put("v", 9).toString()
        assertTrue(RelayProtocol.decode(wrongV) is RelayProtocol.Decoded.Err)
        val missing = JSONObject(RelayProtocol.encode(payload())).apply { remove("kind") }.toString()
        val r = RelayProtocol.decode(missing)
        assertTrue(r is RelayProtocol.Decoded.Err)
        assertTrue((r as RelayProtocol.Decoded.Err).reason.contains("kind"))
        assertTrue(RelayProtocol.decode("{\"v\":1}") is RelayProtocol.Decoded.Err)
    }

    @Test
    fun httpUrlRule() {
        assertTrue(RelayProtocol.isHttpUrl("https://example.com"))
        assertTrue(RelayProtocol.isHttpUrl("http://192.168.0.10:8080/relay/x?t=abc"))
        assertFalse(RelayProtocol.isHttpUrl("example.com"))
        assertFalse(RelayProtocol.isHttpUrl("https://"))
        assertFalse(RelayProtocol.isHttpUrl("javascript:alert(1)"))
        assertFalse(RelayProtocol.isHttpUrl("https://a b.com"))
        assertFalse(RelayProtocol.isHttpUrl("https://" + "a".repeat(3000) + ".com"))
    }

    @Test
    fun clampsTrimAndCap() {
        assertEquals("x".repeat(RelayProtocol.MAX_TITLE), RelayProtocol.clampTitle("  " + "x".repeat(500)))
        assertEquals("a b", RelayProtocol.clampTitle("a\nb"))
        assertEquals("y".repeat(RelayProtocol.MAX_BODY), RelayProtocol.clampBody("y".repeat(20_000)))
        assertEquals(RelayProtocol.MAX_NAME, RelayProtocol.clampName("n".repeat(99)).length)
    }

    @Test
    fun newIdIsUniqueAndBounded() {
        val a = RelayProtocol.newId()
        val b = RelayProtocol.newId()
        assertTrue(a.isNotBlank() && a.length <= RelayProtocol.MAX_ID)
        assertTrue(a != b)
    }
}
