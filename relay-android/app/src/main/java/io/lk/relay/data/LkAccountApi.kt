package io.lk.relay.data

import io.lk.relay.core.LkAuthRules
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/**
 * LK account auth on the shared `soft-hub` Supabase project, same endpoints the
 * LK account web (`auth.html`, `js/lk-account.js`) and LK 계정 app use:
 * password sign-in, email 8-digit OTP, refresh and sign-out.
 * Only the public anon key + the user's own access token are sent.
 */
class LkAccountApi(
    private val baseUrl: String = RelayConfig.SUPABASE_URL,
    private val anonKey: String = RelayConfig.SUPABASE_ANON,
    private val client: OkHttpClient = defaultClient()
) {
    sealed class Result<out T> {
        data class Ok<T>(val value: T) : Result<T>()
        data class Err(val status: Int, val code: String?, val message: String) : Result<Nothing>()
    }

    private val jsonType = "application/json; charset=utf-8".toMediaType()

    private data class Raw(val status: Int, val body: String)

    private suspend fun exec(method: String, path: String, token: String?, body: String?): Raw =
        withContext(Dispatchers.IO) {
            try {
                val b = Request.Builder()
                    .url(baseUrl + path)
                    .header("apikey", anonKey)
                    .header("Accept", "application/json")
                    .header("Authorization", "Bearer " + (token ?: anonKey))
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

    private fun errorOf(raw: Raw): Result.Err {
        var code: String? = null
        var msg = raw.body
        try {
            val j = JSONObject(raw.body)
            msg = j.optString("error_description", "").ifBlank { j.optString("msg", "") }
                .ifBlank { j.optString("error", "") }.ifBlank { j.optString("message", "") }
            code = j.optString("error_code", "").ifBlank { j.optString("code", "") }.ifBlank { null }
        } catch (_: Exception) {
        }
        return Result.Err(raw.status, code, LkAuthRules.errorMessage(raw.status, code, msg))
    }

    private fun parseSession(raw: Raw): Result<LkSession> {
        if (raw.status !in 200..299) return errorOf(raw)
        return try {
            val o = JSONObject(raw.body)
            val user = o.optJSONObject("user") ?: JSONObject()
            val access = o.optString("access_token", "")
            val uid = user.optString("id", "")
            if (access.isBlank() || uid.isBlank()) {
                Result.Err(raw.status, "parse", "로그인 응답을 해석하지 못했습니다.")
            } else {
                val expiresIn = o.optLong("expires_in", 3600L).let { if (it > 0) it else 3600L }
                Result.Ok(
                    LkSession(
                        accessToken = access,
                        refreshToken = o.optString("refresh_token", ""),
                        expiresAtMs = System.currentTimeMillis() + expiresIn * 1000L,
                        userId = uid,
                        email = user.optString("email", "")
                    )
                )
            }
        } catch (e: Exception) {
            Result.Err(raw.status, "parse", "로그인 응답을 해석하지 못했습니다.")
        }
    }

    suspend fun signInWithPassword(email: String, password: String): Result<LkSession> {
        val body = JSONObject().put("email", email.trim()).put("password", password).toString()
        return parseSession(exec("POST", "/auth/v1/token?grant_type=password", null, body))
    }

    suspend fun signUp(email: String, password: String): Result<LkSession> {
        val body = JSONObject().put("email", email.trim()).put("password", password).toString()
        val raw = exec("POST", "/auth/v1/signup", null, body)
        if (raw.status in 200..299) {
            // With email confirmation on, signup returns a user without a session:
            // tell the person to sign in with the password or the 8-digit email code.
            val parsed = parseSession(raw)
            if (parsed is Result.Ok) return parsed
            return Result.Err(raw.status, "confirm_email", "가입을 접수했습니다. 이메일로 받은 8자리 코드로 로그인하거나 방금 정한 비밀번호로 로그인해 주세요.")
        }
        return parseSession(raw)
    }

    /** Sends (or re-sends) an 8-digit email login code to an existing LK account. */
    suspend fun sendEmailOtp(email: String): Result<Unit> {
        val body = JSONObject().put("email", email.trim()).put("create_user", false).toString()
        val raw = exec("POST", "/auth/v1/otp", null, body)
        return if (raw.status in 200..299) Result.Ok(Unit) else errorOf(raw)
    }

    suspend fun verifyEmailOtp(email: String, code: String): Result<LkSession> {
        val body = JSONObject().put("type", "email").put("email", email.trim()).put("token", code.trim()).toString()
        return parseSession(exec("POST", "/auth/v1/verify", null, body))
    }

    suspend fun refresh(session: LkSession): Result<LkSession> {
        if (session.refreshToken.isBlank()) return Result.Err(401, "no_refresh", "다시 로그인해 주세요.")
        val body = JSONObject().put("refresh_token", session.refreshToken).toString()
        val res = parseSession(exec("POST", "/auth/v1/token?grant_type=refresh_token", null, body))
        return when (res) {
            is Result.Ok -> Result.Ok(res.value.copy(email = res.value.email.ifBlank { session.email }))
            is Result.Err -> res
        }
    }

    suspend fun signOut(session: LkSession): Result<Unit> {
        val raw = exec("POST", "/auth/v1/logout", session.accessToken, "{}")
        return if (raw.status in 200..299 || raw.status == 401) Result.Ok(Unit) else errorOf(raw)
    }

    companion object {
        fun defaultClient(): OkHttpClient = OkHttpClient.Builder()
            .connectTimeout(12, TimeUnit.SECONDS)
            .readTimeout(18, TimeUnit.SECONDS)
            .writeTimeout(12, TimeUnit.SECONDS)
            .build()
    }
}
