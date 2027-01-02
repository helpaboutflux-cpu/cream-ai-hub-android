package io.lk.relay.core

import io.lk.relay.core.RelayProtocol.RelayPayload

/**
 * Decides whether a piece of shared / clipped text is a link or plain text and
 * shapes it into the fields of a Relay payload.
 */
object PayloadClassifier {
    private val SCHEME_URL = Regex("^(https?://)[^\\s]+$", RegexOption.IGNORE_CASE)
    private val WWW_URL = Regex("^(www\\.[^\\s]+)$", RegexOption.IGNORE_CASE)
    private val BARE_DOMAIN = Regex("^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+(:\\d+)?(/[^\\s]*)?$")
    private val URL_IN_TEXT = Regex("(https?://[^\\s<>\"']+|www\\.[^\\s<>\"']+)", RegexOption.IGNORE_CASE)
    private val TLD_LIKE = setOf(
        "com", "net", "org", "io", "dev", "app", "kr", "co", "me", "tv", "ai", "edu", "gov", "mil",
        "info", "biz", "xyz", "gg", "ly", "to", "gl", "be", "us", "uk", "jp", "cn", "de", "fr", "ca"
    )

    data class Classified(val kind: String, val title: String, val body: String, val url: String)

    fun isUrl(text: String): Boolean = normalizeUrl(text) != null

    /** Returns a normalized http(s) URL if the whole text is a link, else null. */
    fun normalizeUrl(text: String): String? {
        val t = text.trim()
        if (t.isEmpty() || t.any { it.isWhitespace() }) return null
        return when {
            SCHEME_URL.matches(t) -> t.take(RelayProtocol.MAX_URL)
            WWW_URL.matches(t) -> ("https://" + t).take(RelayProtocol.MAX_URL)
            BARE_DOMAIN.matches(t) -> {
                val host = t.substringBefore('/').substringBefore(':')
                val tld = host.substringAfterLast('.', "").lowercase()
                if (tld in TLD_LIKE) ("https://" + t).take(RelayProtocol.MAX_URL) else null
            }
            else -> null
        }
    }

    /** First URL embedded inside a longer text, normalized; null when none. */
    fun extractFirstUrl(text: String): String? {
        val m = URL_IN_TEXT.find(text) ?: return null
        var u = m.value.trimEnd('.', ',', ')', ']', ';', '!', '?')
        if (u.startsWith("www.", ignoreCase = true)) u = "https://$u"
        return if (RelayProtocol.isHttpUrl(u)) u.take(RelayProtocol.MAX_URL) else null
    }

    fun hostOf(url: String): String = url.substringAfter("://").substringBefore('/').substringBefore('?').substringBefore('#').removePrefix("www.")

    /** Title for a URL payload: host + short path hint. */
    fun titleForUrl(url: String): String {
        val host = hostOf(url)
        val path = url.substringAfter("://").substringAfter('/', "").substringBefore('?').substringBefore('#')
        if (path.isBlank()) return host.take(RelayProtocol.MAX_TITLE)
        val clean = path.replace('-', ' ').replace('_', ' ').trim()
        return (host + " · " + clean).take(RelayProtocol.MAX_TITLE).trim()
    }

    /** Title for plain text: first non-blank line, single-spaced and shortened. */
    fun titleForText(text: String): String {
        val first = text.trim().lineSequence().firstOrNull { it.isNotBlank() }?.trim().orEmpty()
        val flat = first.replace(Regex("\\s+"), " ")
        return if (flat.length <= 42) flat else flat.take(41) + "…"
    }

    fun classify(text: String, app: String = ""): Classified? {
        val body = RelayProtocol.clampBody(text)
        if (body.isBlank()) return null
        val whole = normalizeUrl(body)
        if (whole != null) {
            return Classified("url", titleForUrl(whole), body, whole)
        }
        val embedded = extractFirstUrl(body)
        if (embedded != null) {
            return Classified("url", titleForUrl(embedded), body, embedded)
        }
        return Classified("text", titleForText(body), body, "")
    }

    fun payloadForText(
        text: String,
        fromDeviceId: String,
        fromName: String,
        toDeviceId: String,
        nowMs: Long,
        app: String = "",
        kindOverride: String? = null
    ): RelayPayload? {
        val c = classify(text, app) ?: return null
        val kind = kindOverride ?: c.kind
        return RelayPayload(
            id = RelayProtocol.newId(),
            fromDeviceId = fromDeviceId,
            fromName = RelayProtocol.clampName(fromName),
            toDeviceId = toDeviceId,
            kind = kind,
            title = RelayProtocol.clampTitle(if (kind == "context") titleForText(c.body) else c.title),
            body = c.body,
            url = if (kind == "url") c.url else "",
            app = app.take(60),
            ts = nowMs
        )
    }

    /** Truthful preview copy for the compose box's auto-detected kind. */
    fun describeKind(kind: String, url: String = ""): String = when (kind) {
        "url" -> if (url.isNotBlank()) "링크로 보냅니다 · " + hostOf(url) else "링크로 보냅니다"
        "file_meta" -> "파일 · 같은 Wi-Fi에서 바로 전송"
        "context" -> "현재 화면 정보로 보냅니다"
        else -> "텍스트로 보냅니다"
    }
}
