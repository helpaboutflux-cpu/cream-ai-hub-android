package io.lk.relay.core

/**
 * Client-side validation and Korean error copy for LK account sign-in.
 * Mirrors the server rules of the shared `soft-hub` project as of 2027-01-02:
 * 8-digit email OTP codes, new passwords at least 8 characters.
 */
object LkAuthRules {
    const val OTP_LEN = 8
    const val MIN_NEW_PASSWORD = 8

    private val EMAIL = Regex("^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$")

    fun isEmail(s: String): Boolean = EMAIL.matches(s.trim())

    fun isOtp(s: String): Boolean = s.trim().length == OTP_LEN && s.trim().all { it.isDigit() }

    fun digitsOnly(s: String): String = s.filter { it.isDigit() }.take(OTP_LEN)

    /** New-password rule (sign-up / change). Existing short passwords may still sign in. */
    fun isStrongNewPassword(s: String): Boolean = s.length >= MIN_NEW_PASSWORD

    fun loginProblem(email: String, password: String): String? = when {
        !isEmail(email) -> "이메일 주소를 확인해 주세요."
        password.isEmpty() -> "비밀번호를 입력해 주세요."
        else -> null
    }

    fun otpProblem(email: String, code: String): String? = when {
        !isEmail(email) -> "이메일 주소를 확인해 주세요."
        !isOtp(code) -> "이메일로 받은 " + OTP_LEN + "자리 코드를 입력해 주세요."
        else -> null
    }

    fun signUpProblem(email: String, password: String): String? = when {
        !isEmail(email) -> "이메일 주소를 확인해 주세요."
        !isStrongNewPassword(password) -> "새 비밀번호는 " + MIN_NEW_PASSWORD + "자 이상이어야 합니다."
        else -> null
    }

    /** Maps Supabase auth errors to plain Korean. */
    fun errorMessage(status: Int, errorCode: String?, rawMessage: String?): String {
        val code = errorCode.orEmpty().lowercase()
        val msg = rawMessage.orEmpty().lowercase()
        if (status == 0) return "네트워크에 연결하지 못했습니다. 연결을 확인해 주세요."
        return when {
            code == "invalid_credentials" || msg.contains("invalid login credentials") -> "이메일 또는 비밀번호가 맞지 않습니다."
            code == "email_not_confirmed" || msg.contains("email not confirmed") -> "이메일 인증이 아직 끝나지 않았습니다. 이메일로 받은 코드로 로그인해 주세요."
            code == "user_already_exists" || msg.contains("already registered") || msg.contains("already been registered") -> "이미 가입된 이메일입니다."
            code == "weak_password" || msg.contains("password should be") -> "비밀번호가 너무 짧습니다. 새 비밀번호는 " + MIN_NEW_PASSWORD + "자 이상이어야 합니다."
            code == "over_request_rate_limit" || code == "over_email_send_rate_limit" || status == 429 -> "요청이 너무 많습니다. 잠시 뒤에 다시 시도해 주세요."
            code == "otp_expired" || msg.contains("expired") || msg.contains("invalid otp") || code == "otp_disabled" -> "코드가 만료되었거나 맞지 않습니다. 다시 보내 주세요."
            code == "validation_failed" || msg.contains("invalid email") -> "이메일 주소를 확인해 주세요."
            rawMessage.isNullOrBlank() -> "요청을 처리하지 못했습니다. (HTTP " + status + ")"
            else -> "요청을 처리하지 못했습니다. (HTTP " + status + ")"
        }
    }
}
