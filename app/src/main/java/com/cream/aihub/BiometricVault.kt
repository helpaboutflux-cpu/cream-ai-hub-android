package com.cream.aihub

import android.content.Context
import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import org.json.JSONObject
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Lemon Pass 지문 잠금 해제.
 * 마스터 비밀번호로 한 번 연 금고의 AES 키(32바이트)를 Android Keystore 의 지문 인증 키로
 * 감싸 두고, 다음부터는 BiometricPrompt + CryptoObject 로만 풀어 쓸 수 있게 한다.
 * 평문 비밀번호는 어디에도 저장하지 않는다.
 */
object BiometricVault {
    private const val ALIAS = "creamy_vault_bio_key"
    private const val K_BLOB = "creamy_vault_bio_blob"
    private const val PREFS = "cream_ai_prefs"

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun available(ctx: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return false
        return try {
            BiometricManager.from(ctx).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_STRONG) ==
                BiometricManager.BIOMETRIC_SUCCESS
        } catch (e: Exception) { false }
    }

    fun hasWrapped(ctx: Context): Boolean = prefs(ctx).getString(K_BLOB, null) != null && available(ctx)

    private fun getOrCreateKey(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        val existing = ks.getEntry(ALIAS, null) as? KeyStore.SecretKeyEntry
        if (existing != null) return existing.secretKey
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        val builder = KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .setUserAuthenticationRequired(true)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            builder.setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG)
        } else {
            @Suppress("DEPRECATION")
            builder.setUserAuthenticationValidityDurationSeconds(-1)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            builder.setInvalidatedByBiometricEnrollment(true)
        }
        gen.init(builder.build())
        return gen.generateKey()
    }

    private fun deleteKey() {
        try {
            val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            if (ks.containsAlias(ALIAS)) ks.deleteEntry(ALIAS)
        } catch (e: Exception) { }
    }

    fun disable(ctx: Context) {
        prefs(ctx).edit().remove(K_BLOB).apply()
        deleteKey()
    }

    private fun promptInfo(): BiometricPrompt.PromptInfo =
        BiometricPrompt.PromptInfo.Builder()
            .setTitle("Lemon Pass 지문 잠금 해제")
            .setSubtitle("지문으로 금고 열쇠를 안전하게 엽니다")
            .setNegativeButtonText("취소")
            .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_STRONG)
            .build()

    /** 마스터 비밀번호로 연 직후 금고 키를 지문 키로 감싸 저장한다. */
    fun wrap(activity: FragmentActivity, keyBytes: ByteArray, onDone: (Boolean, String) -> Unit) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) { onDone(false, "이 안드로이드 버전에서는 지문 잠금을 지원하지 않습니다"); return }
        try {
            val key = try { getOrCreateKey() } catch (e: Exception) {
                deleteKey()
                getOrCreateKey()
            }
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, key)
            val prompt = BiometricPrompt(activity, ContextCompat.getMainExecutor(activity),
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        try {
                            val c = result.cryptoObject?.cipher ?: cipher
                            val ct = c.doFinal(keyBytes)
                            val blob = JSONObject().apply {
                                put("iv", LemonVault.b64Encode(c.iv))
                                put("ct", LemonVault.b64Encode(ct))
                            }
                            prefs(activity).edit().putString(K_BLOB, blob.toString()).apply()
                            onDone(true, "지문 잠금을 켰습니다")
                        } catch (e: Exception) {
                            onDone(false, "지문 잠금을 설정하지 못했습니다")
                        }
                    }
                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                        if (errorCode == BiometricPrompt.ERROR_NEGATIVE_BUTTON || errorCode == BiometricPrompt.ERROR_USER_CANCELED || errorCode == BiometricPrompt.ERROR_CANCELED) {
                            onDone(false, "지문 잠금 설정을 취소했습니다")
                        } else {
                            onDone(false, "지문 인증 오류: $errString")
                        }
                    }
                })
            prompt.authenticate(promptInfo(), BiometricPrompt.CryptoObject(cipher))
        } catch (e: Exception) {
            deleteKey()
            onDone(false, "지문 잠금을 설정하지 못했습니다: " + (e.message ?: "오류"))
        }
    }

    /** BiometricPrompt 로 감싼 금고 키를 꺼낸다. */
    fun unwrap(activity: FragmentActivity, onDone: (ByteArray?, String) -> Unit) {
        val raw = prefs(activity).getString(K_BLOB, null)
        if (raw.isNullOrBlank()) { onDone(null, "지문 잠금이 설정되어 있지 않습니다"); return }
        try {
            val blob = JSONObject(raw)
            val iv = LemonVault.b64Decode(blob.optString("iv", ""))
            val ct = LemonVault.b64Decode(blob.optString("ct", ""))
            val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
            val key = (ks.getEntry(ALIAS, null) as? KeyStore.SecretKeyEntry)?.secretKey
            if (key == null) { disable(activity); onDone(null, "지문 잠금을 다시 설정해 주세요"); return }
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, iv))
            val prompt = BiometricPrompt(activity, ContextCompat.getMainExecutor(activity),
                object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        try {
                            val c = result.cryptoObject?.cipher ?: cipher
                            onDone(c.doFinal(ct), "지문 인증 완료")
                        } catch (e: Exception) {
                            disable(activity)
                            onDone(null, "지문 잠금을 다시 설정해 주세요")
                        }
                    }
                    override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                        if (errorCode == BiometricPrompt.ERROR_NEGATIVE_BUTTON || errorCode == BiometricPrompt.ERROR_USER_CANCELED || errorCode == BiometricPrompt.ERROR_CANCELED) {
                            onDone(null, "지문 인증을 취소했습니다")
                        } else {
                            onDone(null, "지문 인증 오류: $errString")
                        }
                    }
                })
            prompt.authenticate(promptInfo(), BiometricPrompt.CryptoObject(cipher))
        } catch (e: Exception) {
            deleteKey()
            prefs(activity).edit().remove(K_BLOB).apply()
            onDone(null, "지문 잠금을 다시 설정해 주세요")
        }
    }
}
