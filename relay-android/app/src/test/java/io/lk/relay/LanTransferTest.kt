package io.lk.relay

import io.lk.relay.core.LanTransfer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class LanTransferTest {
    @Test
    fun tokenHasFixedLengthAndSafeAlphabet() {
        val t = LanTransfer.generateToken()
        assertEquals(LanTransfer.TOKEN_LENGTH, t.length)
        assertTrue(t.all { it in LanTransfer.TOKEN_ALPHABET })
        assertTrue(LanTransfer.generateToken() != LanTransfer.generateToken())
    }

    @Test
    fun constantTimeEquals() {
        assertTrue(LanTransfer.constantTimeEquals("abc", "abc"))
        assertFalse(LanTransfer.constantTimeEquals("abc", "abd"))
        assertFalse(LanTransfer.constantTimeEquals("abc", "abcd"))
        assertFalse(LanTransfer.constantTimeEquals("", "a"))
        assertTrue(LanTransfer.constantTimeEquals("", ""))
    }

    @Test
    fun urlFormatAndParsing() {
        val url = LanTransfer.buildUrl("192.168.0.12", 45678, "f1", "tok123")
        assertEquals("http://192.168.0.12:45678/relay/f1?t=tok123", url)
        val parsed = LanTransfer.parseRequestTarget("/relay/f1?t=tok123")!!
        assertEquals("f1", parsed.fileId)
        assertEquals("tok123", parsed.token)
    }

    @Test
    fun parseRequestTargetRejectsOtherPaths() {
        assertNull(LanTransfer.parseRequestTarget("/favicon.ico"))
        assertNull(LanTransfer.parseRequestTarget("/relay/"))
        assertNull(LanTransfer.parseRequestTarget(""))
        assertNull(LanTransfer.parseRequestTarget(null))
        val noToken = LanTransfer.parseRequestTarget("/relay/f1")!!
        assertEquals("", noToken.token)
        val multi = LanTransfer.parseRequestTarget("/relay/f1?x=1&t=abc&y=2")!!
        assertEquals("abc", multi.token)
    }

    @Test
    fun lanHostDetection() {
        assertTrue(LanTransfer.isLanHost("192.168.1.20"))
        assertTrue(LanTransfer.isLanHost("10.0.0.5"))
        assertTrue(LanTransfer.isLanHost("172.16.3.4"))
        assertTrue(LanTransfer.isLanHost("172.31.255.1"))
        assertTrue(LanTransfer.isLanHost("localhost"))
        assertTrue(LanTransfer.isLanHost("my-phone.local"))
        assertFalse(LanTransfer.isLanHost("172.32.0.1"))
        assertFalse(LanTransfer.isLanHost("8.8.8.8"))
        assertFalse(LanTransfer.isLanHost("example.com"))
        assertFalse(LanTransfer.isLanHost("999.1.1.1"))
        assertFalse(LanTransfer.isLanHost(""))
    }

    @Test
    fun tokenVerifiesOnceThenIsSpent() {
        val reg = LanTransfer.TokenRegistry(ttlMs = 1000)
        val token = LanTransfer.generateToken()
        reg.issue("f1", token, now = 100)
        assertTrue(reg.verifyAndConsume("f1", token, now = 200) is LanTransfer.Verify.Ok)
        val second = reg.verifyAndConsume("f1", token, now = 201)
        assertTrue(second is LanTransfer.Verify.Err)
        assertEquals("used", (second as LanTransfer.Verify.Err).reason)
    }

    @Test
    fun wrongTokenDoesNotConsumeTheTicket() {
        val reg = LanTransfer.TokenRegistry(ttlMs = 1000)
        val token = LanTransfer.generateToken()
        reg.issue("f1", token, 100)
        val bad = reg.verifyAndConsume("f1", "wrong", now = 200)
        assertEquals("bad_token", (bad as LanTransfer.Verify.Err).reason)
        assertTrue(reg.verifyAndConsume("f1", token, now = 201) is LanTransfer.Verify.Ok)
    }

    @Test
    fun expiredAndUnknownTicketsAreRejected() {
        val reg = LanTransfer.TokenRegistry(ttlMs = 1000)
        val token = LanTransfer.generateToken()
        reg.issue("f1", token, now = 100)
        val expired = reg.verifyAndConsume("f1", token, now = 1101)
        assertEquals("expired", (expired as LanTransfer.Verify.Err).reason)
        val unknown = reg.verifyAndConsume("nope", token, now = 200)
        assertEquals("not_found", (unknown as LanTransfer.Verify.Err).reason)
        val emptyToken = reg.verifyAndConsume("f1", "", now = 200)
        assertEquals("bad_token", (emptyToken as LanTransfer.Verify.Err).reason)
    }

    @Test
    fun registryTracksAndRemovesTickets() {
        val reg = LanTransfer.TokenRegistry()
        reg.issue("f1", "t1", 0)
        reg.issue("f2", "t2", 0)
        assertEquals(2, reg.size())
        assertTrue(reg.has("f1"))
        reg.remove("f1")
        assertEquals(1, reg.size())
        assertFalse(reg.has("f1"))
        assertNotNull(LanTransfer.DEFAULT_TTL_MS)
        assertEquals(10 * 60 * 1000L, LanTransfer.DEFAULT_TTL_MS)
        assertEquals(512L * 1024 * 1024, LanTransfer.MAX_FILE_BYTES)
    }
}
