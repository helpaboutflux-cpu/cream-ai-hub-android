package com.lkgroup.lkaccount.data

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import java.security.SecureRandom

/**
 * LK 세션 토큰을 Android Keystore 로 암호화해(EncryptedSharedPreferences) 이 기기에만 보관한다.
 * 토큰은 평문 SharedPreferences / 로그 / 백업으로 나가지 않는다.
 */
class SessionStore(context: Context) {
    private val prefs: SharedPreferences = createPrefs(context.applicationContext)

    private fun createPrefs(ctx: Context): SharedPreferences {
        val key = MasterKey.Builder(ctx)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()
        return EncryptedSharedPreferences.create(
            ctx,
            "lk_account_secure_v1",
            key,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun loadSession(): Session? {
        val at = prefs.getString(K_ACCESS, null)
        if (at.isNullOrBlank()) return null
        val uid = prefs.getString(K_UID, "").orEmpty()
        return Session(
            accessToken = at,
            refreshToken = prefs.getString(K_REFRESH, "").orEmpty(),
            expiresAt = prefs.getLong(K_EXPIRES, 0L),
            userId = uid,
            email = prefs.getString(K_EMAIL, "").orEmpty(),
            emailConfirmed = prefs.getBoolean(K_CONFIRMED, false),
            provider = prefs.getString(K_PROVIDER, "").orEmpty(),
            displayName = prefs.getString(K_NAME, "").orEmpty(),
            createdAt = prefs.getLong(K_CREATED, 0L)
        )
    }

    fun saveSession(s: Session) {
        prefs.edit()
            .putString(K_ACCESS, s.accessToken)
            .putString(K_REFRESH, s.refreshToken)
            .putLong(K_EXPIRES, s.expiresAt)
            .putString(K_UID, s.userId)
            .putString(K_EMAIL, s.email)
            .putBoolean(K_CONFIRMED, s.emailConfirmed)
            .putString(K_PROVIDER, s.provider)
            .putString(K_NAME, s.displayName)
            .putLong(K_CREATED, s.createdAt)
            .apply()
    }

    fun clearSession() {
        prefs.edit()
            .remove(K_ACCESS)
            .remove(K_REFRESH)
            .remove(K_EXPIRES)
            .remove(K_UID)
            .remove(K_EMAIL)
            .remove(K_CONFIRMED)
            .remove(K_PROVIDER)
            .remove(K_NAME)
            .remove(K_CREATED)
            .apply()
    }

    fun lastEmail(): String = prefs.getString(K_LAST_EMAIL, "").orEmpty()

    fun setLastEmail(email: String) {
        prefs.edit().putString(K_LAST_EMAIL, email).apply()
    }

    /** 웹의 lemon_lk_device_v1 과 같은 형식: [a-z0-9] 16자. 토큰이 아닌 기기 식별자다. */
    fun deviceId(): String {
        val cur = prefs.getString(K_DEVICE, null)
        if (cur != null && Regex("^[a-z0-9]{16}$").matches(cur)) return cur
        val abc = "abcdefghijkmnopqrstuvwxyz23456789"
        val rnd = SecureRandom()
        val sb = StringBuilder()
        repeat(16) { sb.append(abc[rnd.nextInt(abc.length)]) }
        val id = sb.toString()
        prefs.edit().putString(K_DEVICE, id).apply()
        return id
    }

    private companion object {
        const val K_ACCESS = "access_token"
        const val K_REFRESH = "refresh_token"
        const val K_EXPIRES = "expires_at"
        const val K_UID = "user_id"
        const val K_EMAIL = "email"
        const val K_CONFIRMED = "email_confirmed"
        const val K_PROVIDER = "provider"
        const val K_NAME = "display_name"
        const val K_CREATED = "created_at"
        const val K_LAST_EMAIL = "last_email"
        const val K_DEVICE = "device_id"
    }
}
