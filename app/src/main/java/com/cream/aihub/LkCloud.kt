package com.cream.aihub

import android.content.Context
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

/**
 * Creamy Browser Android — LK 계정(Supabase) + Google Drive 동기화 클라이언트.
 *
 *  · LK 계정  : soft-hub Supabase(`dgqagaiaykmrmmyxqtol`) 인증 + user_sync_data 표.
 *               lemon-cloud.js 와 같은 anon 키·같은 REST 경로를 쓴다.
 *  · Drive    : PC v1.3.1 sync.js 와 같은 구조
 *                 Soft Hub Backup/creamy-browser-sync.json  (북마크·방문기록)
 *                 Soft Hub Backup/soft-hub-snapshot.json    (Lemon Pass 금고 암호문만)
 *  · 오류     : HTTP 오류를 삼키지 않고 LkException(code, status, message)로 돌려준다.
 *               401 이면 토큰을 강제 갱신해 한 번 더 시도한다.
 *  · 토큰     : SharedPreferences 에만 저장하고 로그에 찍지 않는다.
 */
object LkCloud {
    const val SUPA_URL = "https://dgqagaiaykmrmmyxqtol.supabase.co"
    const val ANON_KEY = "sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY"
    const val AUTH_REDIRECT = "https://helpaboutflux-cpu.github.io/cream-ai-hub-android/desktop-auth.html"
    const val PREFS = "cream_ai_prefs"

    const val K_SESSION = "lk_session_json"
    const val K_DEVICE_ID = "creamy_device_id"
    const val K_LAST_SYNC = "creamy_last_sync_json"
    const val K_LAST_ERROR = "creamy_last_error"
    const val K_PASS_VAULT = "lemon_pass_vault"
    const val K_PASS_SYNC = "creamy_pass_sync_enabled"
    const val K_PASS_AUTOFILL = "creamy_pass_autofill_enabled"
    const val K_PASS_SAVE_PROMPT = "creamy_pass_save_prompt"
    const val K_PASS_ENABLED = "creamy_pass_enabled"
    const val K_SETTINGS_SYNC = "creamy_settings_sync_enabled"
    const val K_SETTINGS_LOCAL_TS = "creamy_settings_local_ts"
    const val K_REMOTE_TABS = "creamy_remote_tabs_json"

    const val KEY_SYNC = "creamy:sync"
    const val KEY_BAG = "creamy:bag"
    const val KEY_TABS = "creamy:tabs"
    const val KEY_SETTINGS = "creamy:settings"
    const val KEY_INBOX = "creamy:inbox"
    const val KEY_PASS = "creamy:pass"

    const val FOLDER_NAME = "Soft Hub Backup"
    const val SYNC_NAME = "creamy-browser-sync.json"
    const val SNAP_NAME = "soft-hub-snapshot.json"
    const val PASS_KEY = "lemon_pass_vault"

    private val JSON_TYPE = "application/json; charset=utf-8".toMediaType()
    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(25, TimeUnit.SECONDS)
        .writeTimeout(25, TimeUnit.SECONDS)
        .build()

    class LkException(val code: String, val status: Int = 0, message: String) : Exception(message)

    data class LkSession(
        var accessToken: String = "",
        var refreshToken: String = "",
        var expiresAt: Long = 0L,
        var userId: String = "",
        var email: String = "",
        var name: String = "",
        var providerToken: String = "",
        var providerExpiresAt: Long = 0L
    ) {
        fun isFresh(now: Long = System.currentTimeMillis()): Boolean =
            accessToken.isNotBlank() && (expiresAt == 0L || now < expiresAt - 60000)

        fun hasFreshDrive(now: Long = System.currentTimeMillis()): Boolean =
            providerToken.isNotBlank() && (providerExpiresAt == 0L || now < providerExpiresAt - 60000)

        fun toJson(): JSONObject = JSONObject().apply {
            put("access_token", accessToken)
            put("refresh_token", refreshToken)
            put("expires_at", expiresAt)
            put("user_id", userId)
            put("email", email)
            put("name", name)
            put("provider_token", providerToken)
            put("provider_expires_at", providerExpiresAt)
        }

        companion object {
            fun fromJson(o: JSONObject?): LkSession? {
                if (o == null) return null
                val at = o.optString("access_token", "")
                if (at.isBlank()) return null
                return LkSession(
                    accessToken = at,
                    refreshToken = o.optString("refresh_token", ""),
                    expiresAt = o.optLong("expires_at", 0L),
                    userId = o.optString("user_id", ""),
                    email = o.optString("email", ""),
                    name = o.optString("name", ""),
                    providerToken = o.optString("provider_token", ""),
                    providerExpiresAt = o.optLong("provider_expires_at", 0L)
                )
            }
        }
    }

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun session(ctx: Context): LkSession? {
        val raw = prefs(ctx).getString(K_SESSION, null) ?: return null
        return try { LkSession.fromJson(JSONObject(raw)) } catch (e: Exception) { null }
    }

    fun saveSession(ctx: Context, s: LkSession) {
        prefs(ctx).edit().putString(K_SESSION, s.toJson().toString()).apply()
    }

    fun clearSession(ctx: Context) {
        prefs(ctx).edit().remove(K_SESSION).apply()
    }

    /** 세션에 userId 가 비어 있으면 auth/v1/user 로 채워 저장하고 돌려준다(Relay 채널 토픽에 필요). */
    fun ensureUserId(ctx: Context): String {
        val s = session(ctx) ?: return ""
        if (s.userId.isNotBlank()) return s.userId
        val u = try { fetchUser(ctx, s.accessToken) } catch (e: Exception) { null } ?: return ""
        val id = u.optString("id", "")
        if (id.isBlank()) return ""
        s.userId = id
        if (s.email.isBlank()) s.email = u.optString("email", "")
        saveSession(ctx, s)
        return id
    }

    fun isSignedIn(ctx: Context): Boolean = session(ctx) != null

    fun deviceId(ctx: Context): String {
        val p = prefs(ctx)
        var id = p.getString(K_DEVICE_ID, null) ?: ""
        if (id.isBlank()) {
            id = randomDeviceId()
            p.edit().putString(K_DEVICE_ID, id).apply()
        }
        return id
    }

    private fun randomDeviceId(): String {
        val chars = "abcdefghijklmnopqrstuvwxyz0123456789"
        val r = java.security.SecureRandom()
        return (1..14).map { chars[r.nextInt(chars.length)] }.joinToString("")
    }

    fun deviceName(): String {
        val model = android.os.Build.MODEL ?: "Android"
        return "Creamy Android · $model"
    }

    /* ---------------- HTTP ---------------- */

    private fun execute(req: Request): Pair<Int, String> {
        try {
            client.newCall(req).execute().use { resp ->
                val text = resp.body?.string() ?: ""
                return resp.code to text
            }
        } catch (e: LkException) {
            throw e
        } catch (e: Exception) {
            throw LkException("network", 0, "네트워크에 연결하지 못했습니다: " + (e.message ?: "오류"))
        }
    }

    private fun parseJson(text: String): Any? {
        val t = text.trim()
        if (t.isEmpty()) return null
        return try {
            if (t.startsWith("[")) JSONArray(t) else JSONObject(t)
        } catch (e: Exception) {
            null
        }
    }

    private fun serverMessage(text: String): String {
        val p = parseJson(text)
        if (p is JSONObject) {
            for (k in listOf("message", "error_description", "msg", "error", "hint")) {
                val v = p.optString(k, "")
                if (v.isNotBlank()) return v
            }
        }
        return text.take(180)
    }

    fun friendlyError(raw: String, status: Int): String {
        val m = raw.trim()
        return when {
            m.isEmpty() && status == 429 -> "요청이 너무 잦습니다. 잠시 뒤 다시 시도해 주세요."
            m.isEmpty() && status == 401 -> "로그인이 필요합니다."
            m.isEmpty() -> "요청을 처리하지 못했습니다 (HTTP $status)"
            Regex("invalid login", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "이메일 또는 비밀번호가 맞지 않습니다."
            Regex("email not confirmed", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "이메일 인증이 필요합니다. 받은 6자리 코드를 확인해 주세요."
            Regex("otp_expired|token has expired|expired", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "인증 코드가 만료되었습니다. 코드를 다시 받아 주세요."
            Regex("invalid.*(otp|token|code)|otp.*invalid", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "인증 코드가 맞지 않습니다."
            Regex("rate limit|security purposes|only request this after", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "메일 전송이 잠시 제한되었습니다. 몇 분 뒤 다시 시도해 주세요."
            Regex("signups not allowed|user not found|invalid.*email", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "LK 계정을 찾지 못했습니다. 가입한 이메일인지 확인해 주세요."
            Regex("permission denied", RegexOption.IGNORE_CASE).containsMatchIn(m) -> "계정에 접근할 권한이 없습니다."
            else -> m
        }
    }

    private fun authHeaders(token: String?, extra: Map<String, String> = emptyMap()): Map<String, String> {
        val h = LinkedHashMap<String, String>()
        h["apikey"] = ANON_KEY
        h["Content-Type"] = "application/json; charset=utf-8"
        h["Accept"] = "application/json"
        h["Authorization"] = "Bearer " + (token ?: ANON_KEY)
        h.putAll(extra)
        return h
    }

    private fun request(
        method: String,
        url: String,
        headers: Map<String, String>,
        body: String? = null
    ): Pair<Int, String> {
        val b = Request.Builder().url(url)
        for ((k, v) in headers) b.header(k, v)
        when (method) {
            "GET" -> b.get()
            "POST" -> b.post((body ?: "{}").toRequestBody(JSON_TYPE))
            "PATCH" -> b.patch((body ?: "{}").toRequestBody(JSON_TYPE))
            "PUT" -> b.put((body ?: "{}").toRequestBody(JSON_TYPE))
            "DELETE" -> b.delete()
            else -> b.get()
        }
        return execute(b.build())
    }

    /* ---------------- LK 인증 ---------------- */

    private fun adoptAuthResponse(ctx: Context, d: JSONObject, fallbackEmail: String = ""): LkSession {
        val user = d.optJSONObject("user")
        val old = session(ctx)
        val meta = user?.optJSONObject("user_metadata")
        val email = user?.optString("email", "")?.ifBlank { fallbackEmail } ?: fallbackEmail
        val name = meta?.optString("display_name", "")?.ifBlank { null }
            ?: meta?.optString("name", "")?.ifBlank { null }
            ?: meta?.optString("full_name", "")?.ifBlank { null }
            ?: email.substringBefore("@")
        val expiresIn = d.optLong("expires_in", 3600L).let { if (it > 0) it else 3600L }
        val now = System.currentTimeMillis()
        val provider = d.optString("provider_token", "")
        val providerExpIn = d.optLong("provider_expires_in", 0L)
        val s = LkSession(
            accessToken = d.optString("access_token", ""),
            refreshToken = d.optString("refresh_token", "").ifBlank { old?.refreshToken ?: "" },
            expiresAt = now + expiresIn * 1000L,
            userId = user?.optString("id", "") ?: old?.userId ?: "",
            email = email,
            name = name,
            providerToken = if (provider.isNotBlank()) provider else (old?.providerToken ?: ""),
            providerExpiresAt = if (provider.isNotBlank()) now + (if (providerExpIn > 0) providerExpIn else 3600L) * 1000L else (old?.providerExpiresAt ?: 0L)
        )
        saveSession(ctx, s)
        return s
    }

    fun sendEmailCode(ctx: Context, email: String) {
        val mail = email.trim()
        if (mail.isEmpty() || !mail.contains("@")) throw LkException("email-required", 0, "이메일 주소를 입력해 주세요.")
        val body = JSONObject().apply {
            put("email", mail)
            put("create_user", false)
        }.toString()
        val (code, text) = request("POST", "$SUPA_URL/auth/v1/otp", authHeaders(null), body)
        if (code !in 200..299) {
            val msg = serverMessage(text)
            throw LkException("otp-send-failed", code, friendlyError(msg, code))
        }
    }

    fun verifyEmailCode(ctx: Context, email: String, code: String): LkSession {
        val mail = email.trim()
        val token = code.replace(Regex("\\D"), "").take(8)
        if (mail.isEmpty()) throw LkException("email-required", 0, "이메일 주소를 입력해 주세요.")
        if (token.length < 6) throw LkException("code-required", 0, "6자리 인증 코드를 입력해 주세요.")
        val body = JSONObject().apply {
            put("type", "email")
            put("email", mail)
            put("token", token)
        }.toString()
        val (status, text) = request("POST", "$SUPA_URL/auth/v1/verify", authHeaders(null), body)
        if (status !in 200..299) {
            throw LkException("verify-failed", status, friendlyError(serverMessage(text), status))
        }
        val d = parseJson(text) as? JSONObject
            ?: throw LkException("bad-response", status, "로그인 응답을 읽지 못했습니다.")
        if (d.optString("access_token", "").isBlank()) {
            throw LkException("no-session", status, "로그인 응답에 세션이 없습니다.")
        }
        return adoptAuthResponse(ctx, d, mail)
    }

    fun signInPassword(ctx: Context, email: String, password: String): LkSession {
        val mail = email.trim()
        if (mail.isEmpty() || !mail.contains("@")) throw LkException("email-required", 0, "이메일 주소를 입력해 주세요.")
        if (password.isEmpty()) throw LkException("password-required", 0, "비밀번호를 입력해 주세요.")
        val body = JSONObject().apply {
            put("email", mail)
            put("password", password)
        }.toString()
        val (status, text) = request("POST", "$SUPA_URL/auth/v1/token?grant_type=password", authHeaders(null), body)
        if (status !in 200..299) {
            throw LkException("signin-failed", status, friendlyError(serverMessage(text), status))
        }
        val d = parseJson(text) as? JSONObject
            ?: throw LkException("bad-response", status, "로그인 응답을 읽지 못했습니다.")
        if (d.optString("access_token", "").isBlank()) {
            throw LkException("no-session", status, "로그인 응답에 세션이 없습니다.")
        }
        return adoptAuthResponse(ctx, d, mail)
    }

    /** Supabase Google OAuth 리다이렉트(fragment)에서 세션과 Drive 토큰을 이어받는다. */
    fun adoptFromFragment(ctx: Context, fragment: String): LkSession {
        val f = fragment.removePrefix("#")
        val map = HashMap<String, String>()
        for (part in f.split("&")) {
            val i = part.indexOf('=')
            if (i <= 0) continue
            val k = decodeUrl(part.substring(0, i))
            val v = decodeUrl(part.substring(i + 1))
            map[k] = v
        }
        map["error"]?.let { err ->
            if (err.isNotBlank()) throw LkException("oauth-error", 0, "Google 로그인을 마치지 못했습니다: " + (map["error_description"] ?: err))
        }
        val at = map["access_token"] ?: ""
        if (at.isBlank()) throw LkException("no-session", 0, "로그인 응답에 세션이 없습니다.")
        val d = JSONObject().apply {
            put("access_token", at)
            put("refresh_token", map["refresh_token"] ?: "")
            put("expires_in", map["expires_in"]?.toLongOrNull() ?: 3600L)
            put("provider_token", map["provider_token"] ?: "")
            put("provider_expires_in", map["provider_expires_in"]?.toLongOrNull() ?: 0L)
        }
        val s = adoptAuthResponse(ctx, d, map["email"] ?: "")
        // 사용자 정보(이메일) 붙이기
        try {
            val user = fetchUser(ctx, s.accessToken)
            if (user != null) {
                val meta = user.optJSONObject("user_metadata")
                s.email = user.optString("email", s.email)
                s.userId = user.optString("id", s.userId)
                s.name = meta?.optString("display_name", "")?.ifBlank { null }
                    ?: meta?.optString("name", "")?.ifBlank { null }
                    ?: s.email.substringBefore("@")
                saveSession(ctx, s)
            }
        } catch (e: Exception) { /* 이메일은 나중에 동기화하며 채운다 */ }
        return s
    }

    private fun decodeUrl(s: String): String = try {
        java.net.URLDecoder.decode(s, "UTF-8")
    } catch (e: Exception) { s }

    private fun fetchUser(ctx: Context, token: String): JSONObject? {
        val (code, text) = request("GET", "$SUPA_URL/auth/v1/user", authHeaders(token))
        if (code !in 200..299) return null
        return parseJson(text) as? JSONObject
    }

    fun refreshSession(ctx: Context, force: Boolean = false): LkSession {
        val cur = session(ctx) ?: throw LkException("auth-required", 0, "LK 계정으로 로그인해 주세요.")
        if (!force && cur.isFresh()) return cur
        if (cur.refreshToken.isBlank()) {
            clearSession(ctx)
            throw LkException("auth-required", 401, "로그인이 만료되었습니다. 다시 로그인해 주세요.")
        }
        val body = JSONObject().put("refresh_token", cur.refreshToken).toString()
        val (status, text) = request("POST", "$SUPA_URL/auth/v1/token?grant_type=refresh_token", authHeaders(null), body)
        if (status !in 200..299) {
            if (status == 400 || status == 401) {
                clearSession(ctx)
                throw LkException("auth-required", status, "로그인이 만료되었습니다. 다시 로그인해 주세요.")
            }
            throw LkException("refresh-failed", status, friendlyError(serverMessage(text), status))
        }
        val d = parseJson(text) as? JSONObject
            ?: throw LkException("bad-response", status, "토큰 갱신 응답을 읽지 못했습니다.")
        if (d.optString("access_token", "").isBlank()) {
            clearSession(ctx)
            throw LkException("auth-required", status, "로그인이 만료되었습니다. 다시 로그인해 주세요.")
        }
        return adoptAuthResponse(ctx, d, cur.email)
    }

    fun signOut(ctx: Context) {
        val s = session(ctx)
        if (s != null) {
            try {
                request("POST", "$SUPA_URL/auth/v1/logout", authHeaders(s.accessToken), "{}")
            } catch (e: Exception) { /* 서버 연결 실패해도 이 기기 세션은 지운다 */ }
        }
        clearSession(ctx)
    }

    /** 401 이면 토큰을 강제 갱신해 한 번 더 시도한다. HTTP 오류는 LkException 으로 드러낸다. */
    private fun authedRequest(
        ctx: Context,
        method: String,
        url: String,
        body: String? = null,
        extraHeaders: Map<String, String> = emptyMap()
    ): String {
        var s = session(ctx) ?: throw LkException("auth-required", 0, "LK 계정으로 로그인해 주세요.")
        if (!s.isFresh()) s = refreshSession(ctx, false)
        var (code, text) = request(method, url, authHeaders(s.accessToken, extraHeaders), body)
        if (code == 401) {
            s = refreshSession(ctx, true)
            val retry = request(method, url, authHeaders(s.accessToken, extraHeaders), body)
            code = retry.first
            text = retry.second
        }
        if (code == 401) {
            clearSession(ctx)
            throw LkException("auth-required", 401, friendlyError(serverMessage(text), 401))
        }
        if (code !in 200..299) {
            throw LkException("http-$code", code, friendlyError(serverMessage(text), code))
        }
        return text
    }

    /* ---------------- user_sync_data ---------------- */

    fun getRow(ctx: Context, key: String): JSONObject? {
        val q = "/rest/v1/user_sync_data?select=key,value,updated_at&key=eq." + URLEncoder.encode(key, "UTF-8")
        val text = authedRequest(ctx, "GET", SUPA_URL + q)
        val arr = parseJson(text) as? JSONArray ?: return null
        val row = arr.optJSONObject(0) ?: return null
        val v = row.opt("value")
        return when (v) {
            is JSONObject -> v
            is String -> if (v.isBlank()) null else try { JSONObject(v) } catch (e: Exception) { null }
            else -> null
        }
    }

    fun putRow(ctx: Context, key: String, value: JSONObject) {
        val s = session(ctx) ?: throw LkException("auth-required", 0, "LK 계정으로 로그인해 주세요.")
        if (s.userId.isBlank()) {
            val u = try { fetchUser(ctx, s.accessToken) } catch (e: Exception) { null }
            if (u != null) {
                s.userId = u.optString("id", "")
                saveSession(ctx, s)
            }
        }
        if (s.userId.isBlank()) throw LkException("no-user", 0, "계정 정보를 확인하지 못했습니다. 다시 로그인해 주세요.")
        val row = JSONObject().apply {
            put("user_id", s.userId)
            put("key", key)
            put("value", value)
        }
        val body = JSONArray().put(row).toString()
        authedRequest(
            ctx, "POST", "$SUPA_URL/rest/v1/user_sync_data?on_conflict=user_id,key", body,
            mapOf("Prefer" to "resolution=merge-duplicates,return=minimal")
        )
    }

    /* ---------------- Google Drive (PC v1.3.1 호환) ---------------- */

    private fun driveToken(ctx: Context): String {
        val s = session(ctx) ?: throw LkException("auth-required", 0, "LK 계정으로 로그인해 주세요.")
        if (!s.hasFreshDrive()) throw LkException("drive-missing", 0, "Google Drive 연결이 필요합니다. LK 계정에서 Google Drive를 다시 연결해 주세요.")
        return s.providerToken
    }

    fun hasDrive(ctx: Context): Boolean = session(ctx)?.hasFreshDrive() == true

    private fun driveRequest(ctx: Context, method: String, url: String, body: String? = null, contentType: String = "application/json; charset=utf-8"): String {
        val token = driveToken(ctx)
        val b = Request.Builder().url(url).header("Authorization", "Bearer $token")
        val mt = contentType.toMediaType()
        when (method) {
            "GET" -> b.get()
            "POST" -> b.post((body ?: "{}").toRequestBody(mt))
            "PATCH" -> b.patch((body ?: "{}").toRequestBody(mt))
            else -> b.get()
        }
        val (code, text) = execute(b.build())
        if (code == 401) throw LkException("drive-expired", 401, "Google Drive 연결이 만료되었습니다. 다시 연결해 주세요.")
        if (code == 403) throw LkException("drive-forbidden", 403, "Google Drive 접근 권한이 없습니다. 다시 연결해 주세요.")
        if (code !in 200..299) throw LkException("drive-http-$code", code, "Google Drive 요청 실패 (HTTP $code): " + serverMessage(text).take(120))
        return text
    }

    private const val DRIVE_API = "https://www.googleapis.com/drive/v3/files"
    private const val DRIVE_UPLOAD = "https://www.googleapis.com/upload/drive/v3/files"

    private fun encQ(s: String): String = URLEncoder.encode(s, "UTF-8").replace("+", "%20")

    private fun driveEnsureFolder(ctx: Context): String {
        val q = "name = '$FOLDER_NAME' and mimeType = 'application/vnd.google-apps.folder' and trashed = false"
        val url = DRIVE_API + "?q=" + encQ(q) + "&fields=" + encQ("files(id,name)") + "&pageSize=5"
        val d = parseJson(driveRequest(ctx, "GET", url)) as? JSONObject
        val first = d?.optJSONArray("files")?.optJSONObject(0)
        if (first != null && first.optString("id", "").isNotBlank()) return first.optString("id")
        val meta = JSONObject().apply {
            put("name", FOLDER_NAME)
            put("mimeType", "application/vnd.google-apps.folder")
        }.toString()
        val created = parseJson(driveRequest(ctx, "POST", "$DRIVE_API?fields=id", meta)) as? JSONObject
        return created?.optString("id", "") ?: throw LkException("drive-folder-failed", 0, "Drive 폴더를 만들지 못했습니다.")
    }

    private fun driveFindFile(ctx: Context, folderId: String, name: String): JSONObject? {
        val q = "name = '$name' and '$folderId' in parents and trashed = false"
        val url = DRIVE_API + "?q=" + encQ(q) + "&fields=" + encQ("files(id,name,size,modifiedTime)") + "&pageSize=5"
        val d = parseJson(driveRequest(ctx, "GET", url)) as? JSONObject
        return d?.optJSONArray("files")?.optJSONObject(0)
    }

    private fun driveReadText(ctx: Context, fileId: String): String {
        return driveRequest(ctx, "GET", "$DRIVE_API/" + encQ(fileId) + "?alt=media")
    }

    private fun driveWriteJson(ctx: Context, folderId: String, name: String, existing: JSONObject?, value: JSONObject) {
        val text = value.toString()
        if (existing != null && existing.optString("id", "").isNotBlank()) {
            val id = existing.optString("id")
            driveRequest(ctx, "PATCH", "$DRIVE_UPLOAD/" + encQ(id) + "?uploadType=media&fields=" + encQ("id,name,modifiedTime"), text)
        } else {
            val meta = JSONObject().apply {
                put("name", name)
                put("parents", JSONArray().put(folderId))
            }.toString()
            val created = parseJson(driveRequest(ctx, "POST", "$DRIVE_API?fields=id", meta)) as? JSONObject
            val id = created?.optString("id", "") ?: throw LkException("drive-create-failed", 0, "Drive 파일을 만들지 못했습니다.")
            driveRequest(ctx, "PATCH", "$DRIVE_UPLOAD/" + encQ(id) + "?uploadType=media&fields=" + encQ("id,name,modifiedTime"), text)
        }
    }

    private fun driveReadJson(ctx: Context, folderId: String, name: String): Pair<JSONObject?, JSONObject?> {
        val f = driveFindFile(ctx, folderId, name) ?: return null to null
        val id = f.optString("id", "")
        if (id.isBlank()) return f to null
        val txt = driveReadText(ctx, id)
        val data = try { JSONObject(txt) } catch (e: Exception) { null }
        return f to data
    }

    data class DriveBookmarkResult(
        val bookmarks: JSONArray,
        val history: JSONArray,
        val bookmarksPulled: Int,
        val historyPulled: Int,
        val pushed: Boolean
    )

    /** PC v1.3.1 creamy-browser-sync.json 과 같은 형식으로 병합·기록한다. */
    fun driveSyncBookmarks(ctx: Context, localBookmarks: JSONArray, localHistory: JSONArray): DriveBookmarkResult {
        val folderId = driveEnsureFolder(ctx)
        val (file, data) = driveReadJson(ctx, folderId, SYNC_NAME)
        val remoteBm = data?.optJSONArray("bookmarks")
        val remoteHs = data?.optJSONArray("history")
        val bm = SyncMerge.mergeBookmarks(localBookmarks, remoteBm)
        val hs = SyncMerge.mergeHistory(localHistory, remoteHs)
        val payload = JSONObject().apply {
            put("app", "creamy-browser")
            put("schema", 1)
            put("origin", "creamy-browser-android")
            put("updatedAt", System.currentTimeMillis())
            put("bookmarks", bm.list)
            put("history", hs.list)
        }
        // 빈 로컬 목록으로 원격을 덮어쓰지 않는다
        val remoteHasData = (remoteBm?.length() ?: 0) > 0 || (remoteHs?.length() ?: 0) > 0
        val mergedHasData = bm.list.length() > 0 || hs.list.length() > 0
        val pushed = if (remoteHasData && !mergedHasData) false else {
            driveWriteJson(ctx, folderId, SYNC_NAME, file, payload)
            true
        }
        return DriveBookmarkResult(bm.list, hs.list, bm.pulled, hs.pulled, pushed)
    }

    data class DriveVaultResult(val action: String, val vault: JSONObject?)

    /** soft-hub-snapshot.json 의 lemon_pass_vault 만 갱신하거나 내려받는다. */
    fun driveSyncVault(ctx: Context, localVault: JSONObject?): DriveVaultResult {
        val folderId = driveEnsureFolder(ctx)
        val (file, snap) = driveReadJson(ctx, folderId, SNAP_NAME)
        val remoteVault = snap?.optJSONObject("keys")?.optJSONObject(PASS_KEY)
        val decision = SyncMerge.decideVault(localVault, remoteVault)
        return when (decision.action) {
            "push" -> {
                val next = SyncMerge.withVault(snap, decision.vault)
                driveWriteJson(ctx, folderId, SNAP_NAME, file, next)
                DriveVaultResult("push", decision.vault)
            }
            "pull" -> DriveVaultResult("pull", decision.vault)
            else -> DriveVaultResult(decision.action, decision.vault)
        }
    }
}
