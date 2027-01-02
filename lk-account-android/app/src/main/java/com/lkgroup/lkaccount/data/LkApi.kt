package com.lkgroup.lkaccount.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder
import java.time.Instant
import java.util.concurrent.TimeUnit

/**
 * soft-hub Supabase 프로젝트의 Auth · REST 엔드포인트를 웹 클라이언트와 같은 경로로 호출한다.
 * 공개 anon key + 사용자 access token 만 쓰며, 서비스롤 키는 어디에도 없다.
 */
class LkApi(
    private val baseUrl: String = LkConfig.SUPABASE_URL,
    private val anonKey: String = LkConfig.SUPABASE_ANON
) {
    private val client = OkHttpClient.Builder()
        .connectTimeout(12, TimeUnit.SECONDS)
        .readTimeout(18, TimeUnit.SECONDS)
        .writeTimeout(12, TimeUnit.SECONDS)
        .build()

    private val jsonType = "application/json; charset=utf-8".toMediaType()

    private data class Raw(val status: Int, val body: String)

    private suspend fun exec(
        method: String,
        path: String,
        token: String?,
        body: String?,
        extraHeaders: Map<String, String> = emptyMap()
    ): Raw = withContext(Dispatchers.IO) {
        try {
            val b = Request.Builder()
                .url(baseUrl + path)
                .header("apikey", anonKey)
                .header("Accept", "application/json")
                .header("Authorization", "Bearer " + (token ?: anonKey))
            if (extraHeaders.isNotEmpty()) {
                extraHeaders.forEach { (k, v) -> b.header(k, v) }
            }
            when {
                body != null -> b.method(method, body.toRequestBody(jsonType))
                method == "GET" -> b.method("GET", null)
                else -> b.method(method, ByteArray(0).toRequestBody(null))
            }
            client.newCall(b.build()).execute().use { r ->
                Raw(r.code, r.body?.string().orEmpty())
            }
        } catch (e: Exception) {
            Raw(0, e.message ?: "network")
        }
    }

    private fun errOf(raw: Raw): ApiError {
        if (raw.status == 0) return ApiError(0, "network", raw.body.ifBlank { "network" })
        var msg = ""
        var code: String? = null
        try {
            val j = JSONObject(raw.body)
            msg = j.str("msg").ifBlank { j.str("error_description") }
                .ifBlank { j.str("error") }
                .ifBlank { j.str("message") }
                .ifBlank { j.str("hint") }
            code = j.str("error_code").ifBlank { j.str("code") }.ifBlank { null }
        } catch (e: Exception) {
            msg = raw.body.take(140)
        }
        if (msg.isBlank()) msg = "HTTP " + raw.status
        return ApiError(raw.status, code, msg)
    }

    private inline fun <T> toResult(raw: Raw, transform: (JSONObject) -> T): ApiResult<T> {
        if (raw.status in 200..299) {
            return try {
                val obj = if (raw.body.isBlank()) JSONObject() else JSONObject(raw.body)
                ApiResult.ok(transform(obj))
            } catch (e: Exception) {
                ApiResult.err(raw.status, "parse", "응답을 해석하지 못했습니다.")
            }
        }
        val e = errOf(raw)
        return ApiResult.err(e.status, e.code, e.message)
    }

    private fun JSONObject.str(key: String): String = if (isNull(key)) "" else optString(key, "")

    private fun parseUser(u: JSONObject): LkUser {
        val appMeta = u.optJSONObject("app_metadata")
        val userMeta = u.optJSONObject("user_metadata")
        val provider = appMeta?.str("provider").orEmpty()
        val name = userMeta?.str("full_name").orEmpty().ifBlank { userMeta?.str("name").orEmpty() }
        val confirmed = u.str("email_confirmed_at").ifBlank { u.str("confirmed_at") }
        return LkUser(
            id = u.str("id"),
            email = u.str("email"),
            emailConfirmedAt = confirmed.ifBlank { null },
            provider = provider,
            displayName = name,
            createdAt = u.str("created_at").ifBlank { null }
        )
    }

    private fun parseSession(o: JSONObject): SessionPayload {
        val userObj = o.optJSONObject("user") ?: JSONObject()
        return SessionPayload(
            accessToken = o.str("access_token"),
            refreshToken = o.str("refresh_token"),
            expiresInSec = o.optLong("expires_in", 3600L).let { if (it > 0) it else 3600L },
            user = parseUser(userObj)
        )
    }

    // ---------------- Auth ----------------

    suspend fun sendOtp(email: String): ApiResult<Unit> {
        val body = JSONObject().put("email", email).put("create_user", false).toString()
        return toResult(exec("POST", "/auth/v1/otp", null, body)) { }
    }

    suspend fun resendSignup(email: String): ApiResult<Unit> {
        val body = JSONObject().put("type", "signup").put("email", email).toString()
        return toResult(exec("POST", "/auth/v1/resend", null, body)) { }
    }

    suspend fun verifyEmailOtp(email: String, token: String): ApiResult<SessionPayload> {
        val body = JSONObject().put("type", "email").put("email", email).put("token", token).toString()
        return toResult(exec("POST", "/auth/v1/verify", null, body)) { parseSession(it) }
    }

    suspend fun verifySignup(email: String, token: String): ApiResult<SessionPayload> {
        val body = JSONObject().put("type", "signup").put("email", email).put("token", token).toString()
        return toResult(exec("POST", "/auth/v1/verify", null, body)) { parseSession(it) }
    }

    suspend fun signInPassword(email: String, password: String): ApiResult<SessionPayload> {
        val body = JSONObject().put("email", email).put("password", password).toString()
        return toResult(exec("POST", "/auth/v1/token?grant_type=password", null, body)) { parseSession(it) }
    }

    suspend fun signUp(email: String, password: String): ApiResult<SignUpResult> {
        val body = JSONObject()
            .put("email", email)
            .put("password", password)
            .put(
                "options",
                JSONObject().put("emailRedirectTo", LkConfig.URL_AUTH)
            )
            .toString()
        return toResult(exec("POST", "/auth/v1/signup", null, body)) { o ->
            val access = o.str("access_token")
            val user = o.optJSONObject("user")
            val pending = access.isBlank()
            SignUpResult(
                session = if (!pending) parseSession(o) else null,
                pending = pending,
                email = user?.str("email").orEmpty()
            )
        }
    }

    suspend fun recover(email: String): ApiResult<Unit> {
        val body = JSONObject().put("email", email).toString()
        return toResult(exec("POST", "/auth/v1/recover", null, body)) { }
    }

    suspend fun refresh(refreshToken: String): ApiResult<SessionPayload> {
        val body = JSONObject().put("refresh_token", refreshToken).toString()
        return toResult(exec("POST", "/auth/v1/token?grant_type=refresh_token", null, body)) { parseSession(it) }
    }

    suspend fun logout(accessToken: String): ApiResult<Unit> {
        return toResult(exec("POST", "/auth/v1/logout", accessToken, null)) { }
    }

    suspend fun getUser(accessToken: String): ApiResult<SessionPayload> {
        return toResult(exec("GET", "/auth/v1/user", accessToken, null)) { o ->
            SessionPayload("", "", 0, parseUser(o))
        }
    }

    suspend fun getSettings(): ApiResult<AuthSettings> {
        return toResult(exec("GET", "/auth/v1/settings", null, null)) { o ->
            val ext = o.optJSONObject("external") ?: JSONObject()
            AuthSettings(
                passkeysEnabled = o.optBoolean("passkeys_enabled", false),
                emailEnabled = ext.optBoolean("email", false),
                googleEnabled = ext.optBoolean("google", false),
                mailerAutoconfirm = o.optBoolean("mailer_autoconfirm", false)
            )
        }
    }

    suspend fun getFactors(accessToken: String): ApiResult<List<Factor>> {
        val raw = exec("GET", "/auth/v1/factors", accessToken, null)
        if (raw.status !in 200..299) {
            val e = errOf(raw)
            return ApiResult.err(e.status, e.code, e.message)
        }
        return try {
            val arr: JSONArray = if (raw.body.trimStart().startsWith("[")) {
                JSONArray(raw.body)
            } else {
                JSONObject(raw.body).optJSONArray("factors") ?: JSONArray()
            }
            val list = (0 until arr.length()).mapNotNull { i ->
                arr.optJSONObject(i)?.let {
                    Factor(
                        id = it.str("id"),
                        factorType = it.str("factor_type"),
                        status = it.str("status"),
                        friendlyName = it.str("friendly_name")
                    )
                }
            }
            ApiResult.ok(list)
        } catch (e: Exception) {
            ApiResult.err(500, "parse", "응답을 해석하지 못했습니다.")
        }
    }

    suspend fun deleteFactor(accessToken: String, factorId: String): ApiResult<Unit> {
        return toResult(exec("DELETE", "/auth/v1/factors/" + enc(factorId), accessToken, null)) { }
    }

    // ---------------- Auth: 비밀번호 변경 · TOTP 등록 ----------------

    /**
     * PUT /auth/v1/user { password, current_password } — 로그인한 사용자의 비밀번호를 바꾼다.
     * 계정 서버가 "비밀번호 변경 시 현재 비밀번호 요구"를 켜 두었으므로 current_password 를 함께 보낸다.
     */
    suspend fun updatePassword(accessToken: String, newPassword: String, currentPassword: String): ApiResult<Unit> {
        val body = JSONObject()
            .put("password", newPassword)
            .put("current_password", currentPassword)
            .toString()
        return toResult(exec("PUT", "/auth/v1/user", accessToken, body)) { }
    }

    /** POST /auth/v1/factors — 인증 앱(TOTP) 등록을 시작한다. 서버 MFA가 꺼져 있으면 403/404/422 가 온다. */
    suspend fun createTotpFactor(accessToken: String): ApiResult<TotpEnroll> {
        val body = JSONObject()
            .put("factor_type", "totp")
            .put("friendly_name", "LK 계정 인증 앱")
            .put("issuer", "LK Group")
            .toString()
        return toResult(exec("POST", "/auth/v1/factors", accessToken, body)) { o ->
            val totp = o.optJSONObject("totp") ?: JSONObject()
            TotpEnroll(
                id = o.str("id"),
                secret = totp.str("secret"),
                uri = totp.str("uri")
            )
        }
    }

    /** POST /auth/v1/factors/{id}/challenge — 등록 확인용 challenge id 를 받는다. */
    suspend fun challengeFactor(accessToken: String, factorId: String): ApiResult<String> {
        return toResult(
            exec("POST", "/auth/v1/factors/" + enc(factorId) + "/challenge", accessToken, "{}")
        ) { o -> o.str("id") }
    }

    /** POST /auth/v1/factors/{id}/verify { challenge_id, code } — 인증 앱 6자리 코드로 등록을 확정한다. */
    suspend fun verifyFactor(
        accessToken: String,
        factorId: String,
        challengeId: String,
        code: String
    ): ApiResult<Unit> {
        val body = JSONObject()
            .put("challenge_id", challengeId)
            .put("code", code)
            .toString()
        return toResult(
            exec("POST", "/auth/v1/factors/" + enc(factorId) + "/verify", accessToken, body)
        ) { }
    }

    // ---------------- Edge Function: 계정 탈퇴 ----------------

    /**
     * POST /functions/v1/delete-account { confirmEmail }
     * 사용자 access token 으로만 호출한다. service_role 키는 앱에 절대 넣지 않는다.
     * 200 이면 서버가 계정과 user_sync_data 를 삭제한 것이다. 404 등이면 미배포·미연결로 정직하게 안내한다.
     */
    suspend fun deleteAccount(accessToken: String, confirmEmail: String): ApiResult<Unit> {
        val body = JSONObject().put("confirmEmail", confirmEmail).toString()
        return toResult(exec("POST", "/functions/v1/delete-account", accessToken, body)) { }
    }

    // ---------------- REST: user_sessions ----------------

    suspend fun syncSession(
        accessToken: String,
        userId: String,
        id: DeviceIdentity,
        freshAuth: Boolean
    ): ApiResult<String> {
        val nowIso = Instant.now().toString()
        val rowQuery = "/rest/v1/user_sessions?user_id=eq.$userId&device_id=eq.${enc(id.deviceId)}&select=id,revoked_at"
        val cur = exec("GET", rowQuery, accessToken, null)
        if (cur.status == 404) return ApiResult.err(404, "missing", "user_sessions 표를 찾을 수 없습니다.")
        if (cur.status !in 200..299) {
            val e = errOf(cur)
            return ApiResult.err(e.status, e.code, e.message)
        }
        val rows = try {
            JSONArray(cur.body)
        } catch (e: Exception) {
            JSONArray()
        }
        val row = rows.optJSONObject(0)
        if (row != null) {
            val revoked = row.str("revoked_at").isNotBlank()
            if (revoked && !freshAuth) return ApiResult.ok("revoked")
            val body = JSONObject()
                .put("device_type", id.type)
                .put("os", id.os)
                .put("browser", id.browser)
                .put("screen", id.screen)
                .put("tz", id.tz)
                .put("user_agent", id.userAgent)
                .put("app_name", id.appName)
                .put("last_seen_at", nowIso)
            if (freshAuth) body.put("revoked_at", JSONObject.NULL)
            val r = exec(
                "PATCH",
                "/rest/v1/user_sessions?user_id=eq.$userId&device_id=eq.${enc(id.deviceId)}",
                accessToken,
                body.toString(),
                mapOf("Prefer" to "return=minimal")
            )
            if (r.status !in 200..299) {
                val e = errOf(r)
                return ApiResult.err(e.status, e.code, e.message)
            }
            return ApiResult.ok("updated")
        }
        val body = JSONObject()
            .put("user_id", userId)
            .put("device_id", id.deviceId)
            .put("device_type", id.type)
            .put("os", id.os)
            .put("browser", id.browser)
            .put("screen", id.screen)
            .put("tz", id.tz)
            .put("user_agent", id.userAgent)
            .put("app_name", id.appName)
            .put("first_seen_at", nowIso)
            .put("last_seen_at", nowIso)
            .put("revoked_at", JSONObject.NULL)
        val r = exec(
            "POST",
            "/rest/v1/user_sessions?on_conflict=user_id,device_id",
            accessToken,
            "[" + body.toString() + "]",
            mapOf("Prefer" to "resolution=merge-duplicates,return=minimal")
        )
        if (r.status !in 200..299) {
            val e = errOf(r)
            return ApiResult.err(e.status, e.code, e.message)
        }
        return ApiResult.ok("created")
    }

    suspend fun listSessions(accessToken: String, userId: String): ApiResult<List<DeviceSession>> {
        val q = "/rest/v1/user_sessions?select=device_id,device_type,os,browser,screen,tz,app_name,first_seen_at,last_seen_at,revoked_at" +
            "&user_id=eq.$userId&order=last_seen_at.desc&limit=20"
        val raw = exec("GET", q, accessToken, null)
        if (raw.status !in 200..299) {
            val e = errOf(raw)
            return ApiResult.err(e.status, e.code, e.message)
        }
        return try {
            val arr = JSONArray(raw.body)
            val cut = System.currentTimeMillis() - 60L * 86_400_000L
            val list = (0 until arr.length()).mapNotNull { i ->
                val o = arr.optJSONObject(i) ?: return@mapNotNull null
                val revoked = TimeText.whenIso(o.str("revoked_at")).takeIf { it > 0 }
                if (revoked != null && revoked <= cut) return@mapNotNull null
                DeviceSession(
                    deviceId = o.str("device_id"),
                    deviceType = o.str("device_type"),
                    os = o.str("os"),
                    browser = o.str("browser"),
                    screen = o.str("screen"),
                    tz = o.str("tz"),
                    appName = o.str("app_name"),
                    firstSeenAt = TimeText.whenIso(o.str("first_seen_at")),
                    lastSeenAt = TimeText.whenIso(o.str("last_seen_at")),
                    revokedAt = revoked
                )
            }.filter { it.deviceId.isNotBlank() }
            ApiResult.ok(list)
        } catch (e: Exception) {
            ApiResult.err(500, "parse", "응답을 해석하지 못했습니다.")
        }
    }

    suspend fun revokeSession(accessToken: String, userId: String, deviceId: String): ApiResult<Unit> {
        val body = JSONObject().put("revoked_at", Instant.now().toString()).toString()
        val r = exec(
            "PATCH",
            "/rest/v1/user_sessions?user_id=eq.$userId&device_id=eq.${enc(deviceId)}",
            accessToken,
            body,
            mapOf("Prefer" to "return=minimal")
        )
        if (r.status in 200..299) return ApiResult.ok(Unit)
        val e = errOf(r)
        return ApiResult.err(e.status, e.code, e.message)
    }

    suspend fun revokeOthers(accessToken: String, userId: String, myDeviceId: String): ApiResult<Unit> {
        val body = JSONObject().put("revoked_at", Instant.now().toString()).toString()
        exec(
            "PATCH",
            "/rest/v1/user_sessions?user_id=eq.$userId&device_id=neq.${enc(myDeviceId)}&revoked_at=is.null",
            accessToken,
            body,
            mapOf("Prefer" to "return=minimal")
        )
        // Supabase Auth 의 logout?scope=others 로 다른 기기의 토큰도 무효화한다 (실패해도 행 갱신은 유지).
        exec("POST", "/auth/v1/logout?scope=others", accessToken, null)
        return ApiResult.ok(Unit)
    }

    // ---------------- REST: 동기화 · 권한 ----------------

    suspend fun getSyncRows(accessToken: String): ApiResult<List<SyncRow>> {
        val raw = exec(
            "GET",
            "/rest/v1/user_sync_data?select=key,updated_at&order=updated_at.desc&limit=200",
            accessToken,
            null
        )
        if (raw.status !in 200..299) {
            val e = errOf(raw)
            return ApiResult.err(e.status, e.code, e.message)
        }
        return try {
            val arr = JSONArray(raw.body)
            val list = (0 until arr.length()).mapNotNull { i ->
                val o = arr.optJSONObject(i) ?: return@mapNotNull null
                val k = o.str("key")
                if (k.isBlank()) null else SyncRow(k, TimeText.whenIso(o.str("updated_at")))
            }
            ApiResult.ok(list)
        } catch (e: Exception) {
            ApiResult.err(500, "parse", "응답을 해석하지 못했습니다.")
        }
    }

    suspend fun getGrants(accessToken: String, userId: String): ApiResult<List<Grant>> {
        val raw = exec(
            "GET",
            "/rest/v1/oauth_grants?select=client_id,scopes,granted_at,revoked_at&user_id=eq.$userId",
            accessToken,
            null
        )
        if (raw.status !in 200..299) {
            val e = errOf(raw)
            return ApiResult.err(e.status, e.code, e.message)
        }
        return try {
            val arr = JSONArray(raw.body)
            val list = (0 until arr.length()).mapNotNull { i ->
                val o = arr.optJSONObject(i) ?: return@mapNotNull null
                Grant(
                    clientId = o.str("client_id"),
                    scopes = o.str("scopes"),
                    grantedAt = TimeText.whenIso(o.str("granted_at")),
                    revokedAt = TimeText.whenIso(o.str("revoked_at")).takeIf { it > 0 }
                )
            }
            ApiResult.ok(list)
        } catch (e: Exception) {
            ApiResult.err(500, "parse", "응답을 해석하지 못했습니다.")
        }
    }

    /** PATCH /rest/v1/oauth_grants { revoked_at } — 웹 lemon-cloud.js oauthRevokeGrant 와 같은 경로. */
    suspend fun revokeGrant(accessToken: String, userId: String, clientId: String): ApiResult<Unit> {
        val body = JSONObject().put("revoked_at", Instant.now().toString()).toString()
        val r = exec(
            "PATCH",
            "/rest/v1/oauth_grants?user_id=eq.$userId&client_id=eq." + enc(clientId),
            accessToken,
            body,
            mapOf("Prefer" to "return=minimal")
        )
        if (r.status in 200..299) return ApiResult.ok(Unit)
        val e = errOf(r)
        return ApiResult.err(e.status, e.code, e.message)
    }

    // ---------------- RPC: LK 웹 QR 로그인 승인 (lk_qr_*) ----------------

    /** POST /rest/v1/rpc/lk_qr_peek { p_code } — anon. 승인 전 코드 상태·요청 기기 라벨 확인. */
    suspend fun qrPeek(code: String): ApiResult<QrPeek> {
        val body = JSONObject().put("p_code", code).toString()
        return toResult(exec("POST", "/rest/v1/rpc/lk_qr_peek", null, body)) { o ->
            QrPeek(
                statusRaw = o.str("status"),
                state = LkQr.stateOf(o.str("status")),
                expiresAtMs = parseIsoMs(o.str("expires_at")),
                requesterLabel = o.str("requester_label")
            )
        }
    }

    /** POST /rest/v1/rpc/lk_qr_approve { p_code } — 로그인한 사용자의 access token 으로만 승인된다. */
    suspend fun qrApprove(accessToken: String, code: String): ApiResult<QrApprove> {
        val body = JSONObject().put("p_code", code).toString()
        return toResult(exec("POST", "/rest/v1/rpc/lk_qr_approve", accessToken, body)) { o ->
            QrApprove(
                statusRaw = o.str("status"),
                email = o.str("email"),
                expiresAtMs = parseIsoMs(o.str("expires_at"))
            )
        }
    }

    private fun parseIsoMs(s: String): Long = try {
        if (s.isBlank()) 0L else java.time.OffsetDateTime.parse(s).toInstant().toEpochMilli()
    } catch (e: Exception) {
        0L
    }

    private fun enc(s: String): String = URLEncoder.encode(s, "UTF-8").replace("+", "%20")
}
