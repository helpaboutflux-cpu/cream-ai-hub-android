package io.lk.relay.core

import java.net.URLDecoder

/**
 * Pure extraction of what an Android share / process-text intent carries.
 * The Android side only converts Intent extras into a [ShareInput]; every
 * decision (text vs URL vs file, multi-item handling) is made here and tested.
 */
object ShareExtractor {
    const val ACTION_SEND = "android.intent.action.SEND"
    const val ACTION_SEND_MULTIPLE = "android.intent.action.SEND_MULTIPLE"
    const val ACTION_PROCESS_TEXT = "android.intent.action.PROCESS_TEXT"
    const val ACTION_QUICK_SEND = "io.lk.relay.action.QUICK_SEND"
    const val ACTION_VIEW = "android.intent.action.VIEW"

    data class ShareInput(
        val action: String,
        val mimeTypes: List<String> = emptyList(),
        val text: String? = null,
        val subject: String? = null,
        val uris: List<String> = emptyList(),
        val extraLabel: String? = null
    )

    data class ExtractedShare(
        val kind: String,          // text | url | file_meta
        val title: String,
        val body: String,
        val url: String,
        val mimeType: String,
        val uri: String = "",
        val itemCount: Int = 1
    )

    fun isTextMime(mime: String?): Boolean {
        val m = mime?.lowercase().orEmpty()
        return m.startsWith("text/")
    }

    fun isImageMime(mime: String?): Boolean = mime?.lowercase().orEmpty().startsWith("image/")

    /** Best-effort file name from a content:// or file:// uri. */
    fun fileNameFromUri(uri: String): String {
        val trimmed = uri.substringBefore('?').trimEnd('/')
        val last = trimmed.substringAfterLast('/')
        val decoded = try {
            URLDecoder.decode(last, "UTF-8")
        } catch (e: Exception) {
            last
        }
        val cleaned = decoded.substringAfterLast('/').replace(Regex("[\\u0000-\\u001F]"), "").trim()
        return if (cleaned.isBlank()) "파일" else cleaned.take(RelayProtocol.MAX_TITLE)
    }

    fun extract(input: ShareInput): ExtractedShare? {
        val text = input.text?.trim().orEmpty()
        val subject = input.subject?.trim().orEmpty()
        val uris = input.uris.filter { it.isNotBlank() }
        val mime = input.mimeTypes.firstOrNull()?.lowercase().orEmpty()

        if (input.action == ACTION_PROCESS_TEXT) {
            val c = PayloadClassifier.classify(text) ?: return null
            return ExtractedShare(c.kind, c.title, c.body, c.url, "text/plain")
        }
        if (input.action == ACTION_VIEW && RelayProtocol.isHttpUrl(text)) {
            return ExtractedShare("url", PayloadClassifier.titleForUrl(text), text, text, "text/plain")
        }

        // A single shared text/URL (Chrome, Samsung Notes, ...) can also carry a link in EXTRA_TEXT.
        if (uris.isEmpty()) {
            val c = PayloadClassifier.classify(text) ?: return null
            val title = if (subject.isNotBlank() && c.kind != "url") RelayProtocol.clampTitle(subject) else c.title
            return ExtractedShare(c.kind, title, c.body, c.url, mime.ifBlank { "text/plain" })
        }

        // Shared file(s) / photo(s).
        if (uris.size > 1) {
            val first = uris.first()
            val baseName = if (subject.isNotBlank()) RelayProtocol.clampTitle(subject) else "사진 " + uris.size + "장"
            return ExtractedShare(
                kind = "file_meta",
                title = baseName,
                body = "여러 항목 중 첫 번째 항목만 전송합니다 (" + uris.size + "개 중 1개)",
                url = "",
                mimeType = mime.ifBlank { "application/octet-stream" },
                uri = first,
                itemCount = 1
            )
        }
        val uri = uris.first()
        val nameFromUri = fileNameFromUri(uri)
        val title = when {
            text.isNotBlank() && subject.isNotBlank() -> RelayProtocol.clampTitle(subject)
            subject.isNotBlank() -> RelayProtocol.clampTitle(subject)
            nameFromUri.isNotBlank() -> nameFromUri
            else -> "공유한 파일"
        }
        return ExtractedShare(
            kind = "file_meta",
            title = title,
            body = text,
            url = "",
            mimeType = if (mime.isBlank() || mime == "*/*") guessMime(nameFromUri) else mime,
            uri = uri
        )
    }

    fun guessMime(name: String): String {
        val ext = name.substringAfterLast('.', "").lowercase()
        return when (ext) {
            "jpg", "jpeg" -> "image/jpeg"
            "png" -> "image/png"
            "webp" -> "image/webp"
            "gif" -> "image/gif"
            "heic" -> "image/heic"
            "pdf" -> "application/pdf"
            "txt", "md" -> "text/plain"
            "mp4" -> "video/mp4"
            "mp3" -> "audio/mpeg"
            "zip" -> "application/zip"
            "hwp", "hwpx" -> "application/x-hwp"
            "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            "xlsx" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            else -> "application/octet-stream"
        }
    }

    /** "1.2 MB" style truthful size copy. */
    fun formatSize(bytes: Long): String {
        if (bytes < 1024) return "$bytes B"
        val kb = bytes / 1024.0
        if (kb < 1024) return String.format("%.1f KB", kb)
        val mb = kb / 1024.0
        if (mb < 1024) return String.format("%.1f MB", mb)
        return String.format("%.2f GB", mb / 1024.0)
    }
}
