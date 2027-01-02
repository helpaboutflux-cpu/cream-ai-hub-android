package io.lk.relay

import io.lk.relay.core.PayloadClassifier
import io.lk.relay.core.RelayProtocol
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class PayloadClassifierTest {
    @Test
    fun fullLinksAreUrls() {
        assertEquals("https://example.com/a?b=1", PayloadClassifier.normalizeUrl("https://example.com/a?b=1"))
        assertEquals("http://example.com", PayloadClassifier.normalizeUrl("  http://example.com  "))
        assertEquals("https://www.naver.com", PayloadClassifier.normalizeUrl("www.naver.com"))
        assertEquals("https://naver.com/news", PayloadClassifier.normalizeUrl("naver.com/news"))
        assertEquals("https://bit.ly/abc", PayloadClassifier.normalizeUrl("bit.ly/abc"))
    }

    @Test
    fun nonLinksAreRejected() {
        assertNull(PayloadClassifier.normalizeUrl("안녕하세요"))
        assertNull(PayloadClassifier.normalizeUrl("hello world"))
        assertNull(PayloadClassifier.normalizeUrl("3.14"))
        assertNull(PayloadClassifier.normalizeUrl("example"))
        assertNull(PayloadClassifier.normalizeUrl("file.txt"))
        assertNull(PayloadClassifier.normalizeUrl(""))
        assertNull(PayloadClassifier.normalizeUrl("https://two words.com"))
        assertNull(PayloadClassifier.normalizeUrl("메일 a@b.com 입니다"))
    }

    @Test
    fun embeddedUrlInTextIsExtracted() {
        val text = "이거 봐봐 https://youtu.be/abc123?t=10 진짜 웃겨"
        val c = PayloadClassifier.classify(text)
        assertNotNull(c)
        assertEquals("url", c!!.kind)
        assertEquals("https://youtu.be/abc123?t=10", c.url)
        assertEquals(text, c.body)
        assertTrue(c.title.contains("youtu.be"))
    }

    @Test
    fun wwwLinkInsideTextGetsScheme() {
        val c = PayloadClassifier.classify("참고 www.samsung.com/kr")!!
        assertEquals("url", c.kind)
        assertEquals("https://www.samsung.com/kr", c.url)
    }

    @Test
    fun plainTextIsTextWithShortTitle() {
        val c = PayloadClassifier.classify("첫 줄 제목\n둘째 줄 내용")!!
        assertEquals("text", c.kind)
        assertEquals("첫 줄 제목", c.title)
        assertEquals("", c.url)
    }

    @Test
    fun longTextTitleIsShortenedWithEllipsis() {
        val c = PayloadClassifier.classify("가".repeat(80))!!
        assertEquals(42, c.title.length)
        assertTrue(c.title.endsWith("…"))
    }

    @Test
    fun blankTextReturnsNull() {
        assertNull(PayloadClassifier.classify("   \n  "))
    }

    @Test
    fun urlTitleUsesHostAndPathHint() {
        val t = PayloadClassifier.titleForUrl("https://www.example.com/hello-world?x=1")
        assertTrue(t.startsWith("example.com"))
        assertTrue(t.contains("hello world"))
    }

    @Test
    fun payloadForTextBuildsValidPayloads() {
        val now = 1_700_000_000_000L
        val url = PayloadClassifier.payloadForText("https://example.com", "me", "Galaxy S26", "tab", now, "chrome")!!
        assertTrue(RelayProtocol.isValid(url))
        assertEquals("url", url.kind)
        assertEquals("https://example.com", url.url)
        assertEquals("me", url.fromDeviceId)
        assertEquals("tab", url.toDeviceId)
        assertEquals(now, url.ts)
        assertEquals("chrome", url.app)

        val text = PayloadClassifier.payloadForText("안녕", "me", "Galaxy S26", "tab", now)!!
        assertTrue(RelayProtocol.isValid(text))
        assertEquals("text", text.kind)
        assertEquals("", text.url)

        val ctx = PayloadClassifier.payloadForText("지금 보고 있는 화면", "me", "Galaxy S26", "tab", now, "chrome", "context")!!
        assertTrue(RelayProtocol.isValid(ctx))
        assertEquals("context", ctx.kind)
    }

    @Test
    fun hostIsStrippedOfWwwAndPath() {
        assertEquals("example.com", PayloadClassifier.hostOf("https://www.example.com/a/b?c=1"))
    }
}
