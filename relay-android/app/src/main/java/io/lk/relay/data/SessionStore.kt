package io.lk.relay.data

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

/** LK account session kept only in Android Keystore-backed EncryptedSharedPreferences. */
data class LkSession(
    val accessToken: String,
    val refreshToken: String,
    val expiresAtMs: Long,
    val userId: String,
    val email: String
) {
    fun isExpiring(nowMs: Long): Boolean = expiresAtMs - nowMs < 60_000L
}

class SessionStore(context: Context) {
    private val prefs: SharedPreferences = create(context.applicationContext)

    private fun create(ctx: Context): SharedPreferences {
        val key = MasterKey.Builder(ctx)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        return EncryptedSharedPreferences.create(
            ctx,
            "relay_lk_session_v1",
            key,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun load(): LkSession? {
        val at = prefs.getString(K_ACCESS, null)
        val uid = prefs.getString(K_UID, null)
        if (at.isNullOrBlank() || uid.isNullOrBlank()) return null
        return LkSession(
            accessToken = at,
            refreshToken = prefs.getString(K_REFRESH, "").orEmpty(),
            expiresAtMs = prefs.getLong(K_EXPIRES, 0L),
            userId = uid,
            email = prefs.getString(K_EMAIL, "").orEmpty()
        )
    }

    fun save(s: LkSession) {
        prefs.edit()
            .putString(K_ACCESS, s.accessToken)
            .putString(K_REFRESH, s.refreshToken)
            .putLong(K_EXPIRES, s.expiresAtMs)
            .putString(K_UID, s.userId)
            .putString(K_EMAIL, s.email)
            .apply()
    }

    fun clear() {
        prefs.edit().remove(K_ACCESS).remove(K_REFRESH).remove(K_EXPIRES).remove(K_UID).remove(K_EMAIL).apply()
    }

    fun lastEmail(): String = prefs.getString(K_LAST_EMAIL, "").orEmpty()
    fun setLastEmail(email: String) = prefs.edit().putString(K_LAST_EMAIL, email).apply()

    private companion object {
        const val K_ACCESS = "access_token"
        const val K_REFRESH = "refresh_token"
        const val K_EXPIRES = "expires_at"
        const val K_UID = "user_id"
        const val K_EMAIL = "email"
        const val K_LAST_EMAIL = "last_email"
    }
}
