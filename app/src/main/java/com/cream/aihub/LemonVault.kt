package com.cream.aihub

import org.json.JSONArray
import org.json.JSONObject
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.Mac
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/**
 * Lemon Pass 금고 암호화 — PC v1.3.1 pass-vault.js / pass.html 과 100% 같은 형식.
 *
 *  · 키 유도 : PBKDF2-HMAC-SHA256, 250,000회, salt 16바이트
 *  · 암호화  : AES-256-GCM, iv 12바이트 (저장할 때마다 새로 만든다)
 *  · 평문    : {"v":1,"items":[{id,type,site,url,user,pass,env,memo,ts,upd}, ...]}
 *  · 저장값  : {v:1, salt:b64, iter, iv:b64, ct:b64, hint, created, updated, count}
 *
 * 마스터 비밀번호·평문은 이 클래스 밖으로 새지 않으며 로그에 남기지 않는다.
 */
object LemonVault {
    const val ITER = 250000
    const val VERSION = 1

    class InvalidPasswordException : Exception("invalid-password")

    data class VaultItem(
        var id: String = "",
        var type: String = "login",
        var site: String = "",
        var url: String = "",
        var user: String = "",
        var pass: String = "",
        var env: String = "",
        var memo: String = "",
        var ts: Long = 0L,
        var upd: Long = 0L
    ) {
        fun toJson(): JSONObject = JSONObject().apply {
            put("id", id)
            put("type", type)
            put("site", site)
            put("url", url)
            put("user", user)
            put("pass", pass)
            put("env", env)
            put("memo", memo)
            put("ts", ts)
            put("upd", upd)
        }

        companion object {
            fun fromJson(o: JSONObject): VaultItem = VaultItem(
                id = o.optString("id", ""),
                type = o.optString("type", "login").ifBlank { "login" },
                site = o.optString("site", ""),
                url = o.optString("url", ""),
                user = o.optString("user", ""),
                pass = o.optString("pass", ""),
                env = o.optString("env", ""),
                memo = o.optString("memo", ""),
                ts = SyncMerge.num(o.opt("ts")),
                upd = SyncMerge.num(o.opt("upd"))
            )
        }
    }

    data class VaultUnlocked(val key: ByteArray, val meta: JSONObject, val items: MutableList<VaultItem>)

    /* ---------------- Base64 (JVM·Android 공용 순수 구현) ---------------- */

    private const val B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
    private val B64_INV = IntArray(128) { -1 }.also { arr ->
        for (i in B64.indices) arr[B64[i].code] = i
    }

    fun b64Encode(bytes: ByteArray): String {
        val sb = StringBuilder((bytes.size + 2) / 3 * 4)
        var i = 0
        while (i < bytes.size) {
            val b0 = bytes[i].toInt() and 0xFF
            val b1 = if (i + 1 < bytes.size) bytes[i + 1].toInt() and 0xFF else 0
            val b2 = if (i + 2 < bytes.size) bytes[i + 2].toInt() and 0xFF else 0
            val n = (b0 shl 16) or (b1 shl 8) or b2
            sb.append(B64[(n ushr 18) and 63])
            sb.append(B64[(n ushr 12) and 63])
            sb.append(if (i + 1 < bytes.size) B64[(n ushr 6) and 63] else '=')
            sb.append(if (i + 2 < bytes.size) B64[n and 63] else '=')
            i += 3
        }
        return sb.toString()
    }

    fun b64Decode(str: String): ByteArray {
        val clean = str.filter { !it.isWhitespace() && it != '=' }
        if (clean.isEmpty()) return ByteArray(0)
        val out = java.io.ByteArrayOutputStream()
        var i = 0
        while (i < clean.length) {
            val c0 = if (clean[i].code < 128) B64_INV[clean[i].code] else -1
            val c1 = if (i + 1 < clean.length && clean[i + 1].code < 128) B64_INV[clean[i + 1].code] else -1
            val c2 = if (i + 2 < clean.length && clean[i + 2].code < 128) B64_INV[clean[i + 2].code] else -1
            val c3 = if (i + 3 < clean.length && clean[i + 3].code < 128) B64_INV[clean[i + 3].code] else -1
            if (c0 < 0 || c1 < 0) throw IllegalArgumentException("bad-base64")
            val n = (c0 shl 18) or (c1 shl 12) or ((if (c2 < 0) 0 else c2) shl 6) or (if (c3 < 0) 0 else c3)
            out.write((n ushr 16) and 0xFF)
            if (c2 >= 0) out.write((n ushr 8) and 0xFF)
            if (c3 >= 0) out.write(n and 0xFF)
            i += 4
        }
        return out.toByteArray()
    }

    /* ---------------- PBKDF2-HMAC-SHA256 (WebCrypto 와 같은 UTF-8 바이트 기반) ---------------- */

    fun pbkdf2Sha256(password: String, salt: ByteArray, iterations: Int, dkLenBytes: Int = 32): ByteArray {
        val pwBytes = password.toByteArray(Charsets.UTF_8)
        val mac = Mac.getInstance("HmacSHA256")
        val keySpec = SecretKeySpec(pwBytes, "HmacSHA256")
        val blocks = (dkLenBytes + 31) / 32
        val out = ByteArray(blocks * 32)
        val iter = if (iterations > 0) iterations else ITER
        for (block in 1..blocks) {
            mac.init(keySpec)
            mac.update(salt)
            mac.update(byteArrayOf((block ushr 24).toByte(), (block ushr 16).toByte(), (block ushr 8).toByte(), block.toByte()))
            var u = mac.doFinal()
            val t = u.copyOf()
            for (j in 2..iter) {
                u = mac.doFinal(u)
                for (k in t.indices) t[k] = (t[k].toInt() xor u[k].toInt()).toByte()
            }
            System.arraycopy(t, 0, out, (block - 1) * 32, 32)
        }
        return if (out.size == dkLenBytes) out else out.copyOf(dkLenBytes)
    }

    fun deriveKey(password: String, salt: ByteArray, iter: Int = ITER): ByteArray = pbkdf2Sha256(password, salt, iter, 32)

    /* ---------------- AES-256-GCM ---------------- */

    fun encryptGcm(key: ByteArray, iv: ByteArray, plain: ByteArray): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, iv))
        return cipher.doFinal(plain)
    }

    fun decryptGcm(key: ByteArray, iv: ByteArray, ct: ByteArray): ByteArray {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, iv))
        return cipher.doFinal(ct)
    }

    private fun randomBytes(size: Int): ByteArray {
        val b = ByteArray(size)
        SecureRandom().nextBytes(b)
        return b
    }

    /* ---------------- 금고 조작 ---------------- */

    fun parseMeta(raw: Any?): JSONObject? {
        return when (raw) {
            is JSONObject -> raw
            is String -> if (raw.isBlank()) null else try { JSONObject(raw) } catch (e: Exception) { null }
            else -> null
        }
    }

    fun itemId(now: Long = System.currentTimeMillis()): String {
        val rand = (1..3).map { (('a' + (0 until 26).random())).toChar() }.joinToString("")
        return "v" + now.toString(36) + rand
    }

    fun plainJson(items: List<VaultItem>): String {
        val arr = JSONArray()
        for (it in items) arr.put(it.toJson())
        return JSONObject().apply {
            put("v", VERSION)
            put("items", arr)
        }.toString()
    }

    fun seal(key: ByteArray, metaRaw: JSONObject, items: List<VaultItem>, now: Long = System.currentTimeMillis()): JSONObject {
        val meta = JSONObject(metaRaw.toString())
        val iv = randomBytes(12)
        val ct = encryptGcm(key, iv, plainJson(items).toByteArray(Charsets.UTF_8))
        meta.put("v", VERSION)
        if (!meta.has("iter")) meta.put("iter", ITER)
        meta.put("iv", b64Encode(iv))
        meta.put("ct", b64Encode(ct))
        meta.put("updated", now)
        meta.put("count", items.size)
        return meta
    }

    fun create(password: String, hint: String = "", now: Long = System.currentTimeMillis()): VaultUnlocked {
        val salt = randomBytes(16)
        val key = deriveKey(password, salt, ITER)
        val meta = JSONObject().apply {
            put("v", VERSION)
            put("salt", b64Encode(salt))
            put("iter", ITER)
            put("hint", hint.trim())
            put("created", now)
            put("count", 0)
        }
        val sealed = seal(key, meta, emptyList(), now)
        return VaultUnlocked(key, sealed, mutableListOf())
    }

    fun unlock(password: String, metaRaw: Any?): VaultUnlocked {
        val meta = parseMeta(metaRaw) ?: throw IllegalArgumentException("invalid-vault")
        val saltStr = meta.optString("salt", "")
        val ctStr = meta.optString("ct", "")
        val ivStr = meta.optString("iv", "")
        if (saltStr.isEmpty() || ctStr.isEmpty() || ivStr.isEmpty()) throw IllegalArgumentException("invalid-vault")
        val iter = meta.optInt("iter", ITER).let { if (it > 0) it else ITER }
        val key = deriveKey(password, b64Decode(saltStr), iter)
        val plain = try {
            decryptGcm(key, b64Decode(ivStr), b64Decode(ctStr))
        } catch (e: Exception) {
            throw InvalidPasswordException()
        }
        val items = ArrayList<VaultItem>()
        try {
            val data = JSONObject(String(plain, Charsets.UTF_8))
            val arr = data.optJSONArray("items") ?: JSONArray()
            for (i in 0 until arr.length()) {
                arr.optJSONObject(i)?.let { items.add(VaultItem.fromJson(it)) }
            }
        } catch (e: Exception) {
            throw InvalidPasswordException()
        }
        return VaultUnlocked(key, meta, items)
    }

    /** 저장된 키로 금고를 다시 연다(지문 잠금 해제로 복원한 키 검증용). */
    fun unlockWithKey(key: ByteArray, metaRaw: Any?): VaultUnlocked {
        val meta = parseMeta(metaRaw) ?: throw IllegalArgumentException("invalid-vault")
        val plain = try {
            decryptGcm(key, b64Decode(meta.optString("iv", "")), b64Decode(meta.optString("ct", "")))
        } catch (e: Exception) {
            throw InvalidPasswordException()
        }
        val items = ArrayList<VaultItem>()
        val data = JSONObject(String(plain, Charsets.UTF_8))
        val arr = data.optJSONArray("items") ?: JSONArray()
        for (i in 0 until arr.length()) {
            arr.optJSONObject(i)?.let { items.add(VaultItem.fromJson(it)) }
        }
        return VaultUnlocked(key, meta, items)
    }

    /* ---------------- 사이트 매칭 ---------------- */

    fun hostOf(url: String?): String {
        var s = (url ?: "").trim()
        if (s.isEmpty()) return ""
        if (!s.startsWith("http://", true) && !s.startsWith("https://", true)) s = "https://$s"
        return try {
            val h = java.net.URI(s).host ?: ""
            h.lowercase().removePrefix("www.")
        } catch (e: Exception) {
            ""
        }
    }

    fun hostMatches(itemUrl: String?, pageHost: String?): Boolean {
        val h = hostOf(itemUrl)
        val p = (pageHost ?: "").trim().lowercase().removePrefix("www.")
        if (h.isEmpty() || p.isEmpty()) return false
        if (h == p) return true
        return p.length > h.length && p.endsWith(".$h")
    }

    fun siteHost(item: VaultItem): String = hostOf(item.url).ifBlank { item.site.trim().lowercase().removePrefix("www.") }

    fun itemMatchesHost(item: VaultItem, pageHost: String, pageUrl: String? = null): Boolean {
        if (item.type == "apikey") return false
        if (item.url.isNotBlank()) return hostMatches(item.url, pageHost)
        val site = item.site.trim().lowercase().removePrefix("www.")
        val host = pageHost.trim().lowercase().removePrefix("www.")
        if (site.isEmpty()) return false
        if (site == host) return true
        if (host.endsWith(".$site")) return true
        if (pageUrl != null && pageUrl.lowercase().contains(site)) return true
        return false
    }

    /** 같은 사이트·같은 아이디 항목을 찾는다(없으면 -1). */
    fun findSameLogin(items: List<VaultItem>, host: String, user: String): Int {
        val h = host.lowercase().removePrefix("www.")
        val u = user.trim().lowercase()
        return items.indexOfFirst { it.type != "apikey" && siteHost(it) == h && it.user.trim().lowercase() == u }
    }

    fun findLoginForHost(items: List<VaultItem>, pageHost: String, pageUrl: String? = null): VaultItem? {
        return items.filter { itemMatchesHost(it, pageHost, pageUrl) }
            .sortedByDescending { if (it.upd != 0L) it.upd else it.ts }
            .firstOrNull()
    }

    fun dedupeKey(item: VaultItem): String = siteHost(item) + "|" + item.user.trim().lowercase()

    /* ---------------- Chrome 비밀번호 CSV ---------------- */

    fun parseCsvRows(text: String): List<List<String>> {
        val rows = ArrayList<List<String>>()
        var row = ArrayList<String>()
        val field = StringBuilder()
        var inQuotes = false
        var i = 0
        val s = text.removePrefix("\uFEFF")
        while (i < s.length) {
            val c = s[i]
            if (inQuotes) {
                if (c == '"') {
                    if (i + 1 < s.length && s[i + 1] == '"') {
                        field.append('"'); i += 2; continue
                    }
                    inQuotes = false
                } else {
                    field.append(c)
                }
            } else {
                when (c) {
                    '"' -> if (field.isEmpty()) inQuotes = true else field.append(c)
                    ',' -> { row.add(field.toString()); field.setLength(0) }
                    '\r' -> { /* CRLF */ }
                    '\n' -> { row.add(field.toString()); field.setLength(0); rows.add(row); row = ArrayList() }
                    else -> field.append(c)
                }
            }
            i++
        }
        if (field.isNotEmpty() || row.isNotEmpty()) {
            row.add(field.toString())
            rows.add(row)
        }
        return rows.filter { r -> r.any { it.isNotBlank() } }
    }

    /**
     * Chrome 비밀번호 내보내기 CSV(name,url,username,password,note)를 읽는다.
     * 내용은 메모리에서만 다루고 임시 파일이나 로그로 남기지 않는다.
     */
    fun parseChromeCsv(text: String, now: Long = System.currentTimeMillis()): List<VaultItem> {
        val rows = parseCsvRows(text)
        if (rows.isEmpty()) return emptyList()
        val header = rows[0].map { it.trim().lowercase() }
        val hasHeader = header.contains("url") && header.contains("password")
        val idxName = if (hasHeader) header.indexOf("name").let { if (it >= 0) it else -1 } else 0
        val idxUrl = if (hasHeader) header.indexOf("url") else 1
        val idxUser = if (hasHeader) header.indexOf("username").let { if (it >= 0) it else header.indexOf("user") } else 2
        val idxPass = if (hasHeader) header.indexOf("password") else 3
        val idxNote = if (hasHeader) header.indexOf("note").let { if (it >= 0) it else header.indexOf("notes") } else 4

        fun at(row: List<String>, idx: Int): String = if (idx >= 0 && idx < row.size) row[idx].trim() else ""

        val out = ArrayList<VaultItem>()
        val start = if (hasHeader) 1 else 0
        var seq = 0
        for (ri in start until rows.size) {
            val r = rows[ri]
            val url = at(r, idxUrl)
            val password = at(r, idxPass)
            val username = at(r, idxUser)
            val name = at(r, idxName)
            val note = at(r, idxNote)
            if (password.isEmpty() && url.isEmpty()) continue
            if (password.isEmpty()) continue
            val site = name.ifBlank { hostOf(url).ifBlank { "사이트" } }
            out.add(
                VaultItem(
                    id = itemId(now + seq),
                    type = "login",
                    site = site,
                    url = url,
                    user = username,
                    pass = password,
                    env = "",
                    memo = note,
                    ts = now,
                    upd = now
                )
            )
            seq++
        }
        return out
    }
}
