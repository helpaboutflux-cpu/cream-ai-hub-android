package com.lkgroup.lkaccount.data

/**
 * LK 계정 인증 규칙.
 *
 * 2027-01-02 계정 서버(soft-hub) 정책 강화에 맞춰 이메일 OTP는 8자리,
 * 신규 가입·변경 비밀번호는 8자 이상으로 통일한다.
 * 기존에 6~7자 비밀번호를 쓰는 계정의 로그인은 길이로 막지 않고 서버가 판정한다.
 * 인증 앱(TOTP) 코드는 원래 6자리다.
 */
object AuthRules {
    const val EMAIL_OTP_LEN = 8
    const val TOTP_LEN = 6
    const val MIN_NEW_PASSWORD = 8

    fun digits(s: String): String = s.filter { it.isDigit() }

    /** 이메일 OTP 입력 완료 — 숫자 8자리. */
    fun emailOtpComplete(code: String): Boolean = digits(code).length == EMAIL_OTP_LEN

    /** 인증 앱(TOTP) 입력 완료 — 숫자 6자리. */
    fun totpComplete(code: String): Boolean = digits(code).length == TOTP_LEN

    /** 신규 가입·변경 비밀번호 — 8자 이상. */
    fun newPasswordOk(pw: String): Boolean = pw.length >= MIN_NEW_PASSWORD

    /** 기존 계정 로그인 — 비어 있지 않으면 허용(6~7자 기존 비밀번호 포함). */
    fun loginPasswordUsable(pw: String): Boolean = pw.isNotEmpty()
}
