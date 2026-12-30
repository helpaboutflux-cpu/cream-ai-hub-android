package com.lkgroup.lkaccount.data

/** 저장된 LK 로그인 세션. 토큰은 EncryptedSharedPreferences(Android Keystore)에만 보관한다. */
data class Session(
    val accessToken: String,
    val refreshToken: String,
    /** epoch millis. 0 이면 만료 시각을 모른다. */
    val expiresAt: Long,
    val userId: String,
    val email: String,
    val emailConfirmed: Boolean,
    val provider: String,
    val displayName: String,
    val createdAt: Long = 0
) {
    fun isExpired(now: Long = System.currentTimeMillis(), marginMs: Long = 60_000L): Boolean =
        expiresAt > 0 && now > expiresAt - marginMs
}

data class AuthSettings(
    val passkeysEnabled: Boolean,
    val emailEnabled: Boolean,
    val googleEnabled: Boolean,
    val mailerAutoconfirm: Boolean
)

data class Factor(
    val id: String,
    val factorType: String,
    val status: String,
    val friendlyName: String
)

/** POST /auth/v1/factors 응답 — TOTP 등록에 필요한 factor id 와 수동 입력용 비밀 키. */
data class TotpEnroll(
    val id: String,
    val secret: String,
    val uri: String
)

data class DeviceSession(
    val deviceId: String,
    val deviceType: String,
    val os: String,
    val browser: String,
    val screen: String,
    val tz: String,
    val appName: String,
    val firstSeenAt: Long,
    val lastSeenAt: Long,
    val revokedAt: Long?
)

data class Grant(
    val clientId: String,
    val scopes: String,
    val grantedAt: Long,
    val revokedAt: Long?
)

data class SyncRow(val key: String, val updatedAtMs: Long)

/** 이 기기를 user_sessions 에 기록할 때 쓰는 신원 정보. */
data class DeviceIdentity(
    val deviceId: String,
    val type: String,
    val os: String,
    val browser: String,
    val screen: String,
    val tz: String,
    val userAgent: String,
    val appName: String
)

data class ApiError(val status: Int, val code: String?, val message: String)

data class ApiResult<T>(val value: T?, val error: ApiError?) {
    val ok: Boolean get() = error == null

    companion object {
        fun <T> ok(value: T): ApiResult<T> = ApiResult(value, null)
        fun <T> err(status: Int, code: String? = null, message: String = ""): ApiResult<T> =
            ApiResult(null, ApiError(status, code, message))
    }
}

/** /auth/v1/token, /auth/v1/verify 등이 돌려주는 세션 페이로드. */
data class SessionPayload(
    val accessToken: String,
    val refreshToken: String,
    val expiresInSec: Long,
    val user: LkUser
)

data class LkUser(
    val id: String,
    val email: String,
    val emailConfirmedAt: String?,
    val provider: String,
    val displayName: String,
    val createdAt: String?
)

/** 회원가입 응답 — 바로 세션이 오거나(자동 확인) 코드 확인이 필요하거나. */
data class SignUpResult(
    val session: SessionPayload?,
    val pending: Boolean,
    val email: String
)
