package io.lk.relay

import io.lk.relay.core.ShareExtractor
import io.lk.relay.core.ShareExtractor.ShareInput
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ShareExtractorTest {
    @Test
    fun sharedTextBecomesTextPayload() {
        val e = ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_SEND, listOf("text/plain"), text = "회의는 3시입니다"))!!
        assertEquals("text", e.kind)
        assertEquals("회의는 3시입니다", e.body)
        assertEquals("회의는 3시입니다", e.title)
        assertEquals("", e.url)
    }

    @Test
    fun sharedUrlFromChromeBecomesUrlPayload() {
        val e = ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_SEND, listOf("text/plain"), text = "https://news.naver.com/main/read?oid=1"))!!
        assertEquals("url", e.kind)
        assertEquals("https://news.naver.com/main/read?oid=1", e.url)
    }

    @Test
    fun subjectIsUsedAsTitleForPlainText() {
        val e = ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_SEND, listOf("text/plain"), text = "본문입니다", subject = "메모 제목"))!!
        assertEquals("text", e.kind)
        assertEquals("메모 제목", e.title)
        assertEquals("본문입니다", e.body)
    }

    @Test
    fun sharedImageBecomesFileMeta() {
        val e = ShareExtractor.extract(
            ShareInput(
                ShareExtractor.ACTION_SEND,
                listOf("image/jpeg"),
                uris = listOf("content://media/external/images/media/42"),
                subject = "IMG_0420.jpg"
            )
        )!!
        assertEquals("file_meta", e.kind)
        assertEquals("image/jpeg", e.mimeType)
        assertEquals("IMG_0420.jpg", e.title)
        assertEquals("content://media/external/images/media/42", e.uri)
    }

    @Test
    fun fileNameIsDecodedFromUriWhenNoSubject() {
        val e = ShareExtractor.extract(
            ShareInput(ShareExtractor.ACTION_SEND, listOf("*/*"), uris = listOf("content://com.android.externalstorage.documents/document/primary%3ADownload%2F%EC%98%81%EC%88%98%EC%A6%9D.pdf"))
        )!!
        assertEquals("file_meta", e.kind)
        assertEquals("영수증.pdf", e.title)
        assertEquals("application/pdf", e.mimeType)
    }

    @Test
    fun multipleItemsReportFirstAndCount() {
        val e = ShareExtractor.extract(
            ShareInput(ShareExtractor.ACTION_SEND_MULTIPLE, listOf("image/png"), uris = listOf("content://a/1.png", "content://a/2.png", "content://a/3.png"))
        )!!
        assertEquals("file_meta", e.kind)
        assertEquals(1, e.itemCount)
        assertTrue(e.body.contains("3"))
        assertEquals("content://a/1.png", e.uri)
    }

    @Test
    fun processTextActionIsUrlOrText() {
        val e = ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_PROCESS_TEXT, listOf("text/plain"), text = "example.com"))!!
        assertEquals("url", e.kind)
        assertEquals("https://example.com", e.url)
        val t = ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_PROCESS_TEXT, listOf("text/plain"), text = "선택한 문장"))!!
        assertEquals("text", t.kind)
    }

    @Test
    fun quickSendActionWithNoPayloadReturnsNull() {
        assertNull(ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_QUICK_SEND)))
        assertNull(ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_SEND, listOf("text/plain"), text = "   ")))
    }

    @Test
    fun viewActionWithUrlBecomesUrl() {
        val e = ShareExtractor.extract(ShareInput(ShareExtractor.ACTION_VIEW, listOf("text/plain"), text = "https://example.com/x"))!!
        assertEquals("url", e.kind)
        assertEquals("https://example.com/x", e.url)
    }

    @Test
    fun mimeGuessAndSizeCopy() {
        assertEquals("image/png", ShareExtractor.guessMime("shot.PNG"))
        assertEquals("application/octet-stream", ShareExtractor.guessMime("data.bin"))
        assertEquals("512 B", ShareExtractor.formatSize(512))
        assertEquals("1.5 KB", ShareExtractor.formatSize(1536))
        assertEquals("2.0 MB", ShareExtractor.formatSize(2 * 1024 * 1024))
        assertEquals("1.50 GB", ShareExtractor.formatSize(1536L * 1024 * 1024))
    }

    @Test
    fun fileUriNameExtraction() {
        assertEquals("report.pdf", ShareExtractor.fileNameFromUri("file:///storage/emulated/0/Download/report.pdf"))
        assertTrue(ShareExtractor.fileNameFromUri("content://x/").isNotBlank())
    }
}
