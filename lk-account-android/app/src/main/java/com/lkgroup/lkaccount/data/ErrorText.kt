package com.lkgroup.lkaccount.data

/** Supabase Auth 오류를 웹 auth.html 과 같은 한국어 안내로 바꾼다. */
object ErrorText {
    private val netRe = Regex("network|failed to fetch|load failed|timeout|unknown host|unable to resolve", RegexOption.IGNORE_CASE)
    private val rateRe = Regex("rate|too many|security purposes", RegexOption.IGNORE_CASE)
    private val waitRe = Regex("after\\s+(\\d+)\\s+second", RegexOption.IGNORE_CASE)
    private val noUserRe = Regex("signups? not allowed|user not found|unable to send|otp_disabled", RegexOption.IGNORE_CASE)
    private val badCodeRe = Regex("expired|invalid|not found", RegexOption.IGNORE_CASE)

    fun auth(error: ApiError?, fallback: String = "요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요."): String {
        if (error == null) return fallback
        val m = ((error.code ?: "") + " " + error.message).trim()
        if (error.status == 0 || netRe.containsMatchIn(m)) {
            return "네트워크 오류입니다. 연결을 확인한 뒤 다시 시도해 주세요."
        }
        if (rateRe.containsMatchIn(m)) {
            val w = waitRe.find(m)?.groupValues?.getOrNull(1)
            return "너무 자주 요청했습니다. " + (if (w != null) "${w}초 뒤" else "잠시 뒤") + " 다시 시도해 주세요."
        }
        /* 비밀번호 변경(PUT /auth/v1/user) 보안 강화 오류 — 웹 auth.html/lk-account.js 와 같은 안내 */
        if (m.contains("reauthentication_needed", true) || m.contains("reauth", true)) {
            return "보안을 위해 최근 로그인 확인이 필요합니다. 로그아웃한 뒤 다시 로그인하고 비밀번호를 바꿔 주세요."
        }
        if (m.contains("current_password_required", true) || m.contains("current_password_invalid", true) ||
            (m.contains("current password", true) && m.contains("incorrect", true))
        ) {
            return "현재 비밀번호가 올바르지 않습니다."
        }
        if (m.contains("same_password", true) || m.contains("should be different", true)) {
            return "지금 쓰는 비밀번호와 다른 새 비밀번호를 입력해 주세요."
        }
        if (m.contains("weak_password", true) || m.contains("password should be at least", true) ||
            m.contains("password is too short", true)
        ) {
            return "새 비밀번호는 8자 이상이어야 합니다."
        }
        if (noUserRe.containsMatchIn(m)) {
            return "이 이메일로 가입된 LK 계정을 찾지 못했거나 코드를 보낼 수 없습니다. 회원가입으로 계정을 먼저 만들어 주세요."
        }
        if (badCodeRe.containsMatchIn(m)) {
            return "코드가 맞지 않거나 만료되었습니다. 인증 코드를 다시 받아 주세요."
        }
        return fallback
    }
}
