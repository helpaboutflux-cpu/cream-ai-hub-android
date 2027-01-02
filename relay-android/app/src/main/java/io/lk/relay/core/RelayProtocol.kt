package io.lk.relay.core

import org.json.JSONObject

/**
 * Relay wire protocol v1.
 *
 * One JSON object travels over the LK account's Supabase Realtime broadcast channel:
 * `{ v:1, id, fromDeviceId, fromName, toDeviceId, kind, title, body, url, app, ts }`
 *
 * `kind` is one of `text`, `url`, `file_meta`, `context`.
 * - text / context : `body` carries the text (max [MAX_BODY] characters)
 * - url            : `url` carries an http(s) link, `body` optionally the surrounding text
 * - file_meta      : `url` carries the one-time LAN download link, `title` the file name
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

    /** Returns the list of violated rules; empty means the payload is valid. */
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

    /** Decodes a raw JSON string into a payload, validating the schema. */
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
        // JSONObject turns absent keys into "" / 0 — reject any that violate the rules.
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
}
