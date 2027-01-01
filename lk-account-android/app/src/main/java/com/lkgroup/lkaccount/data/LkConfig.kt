package com.lkgroup.lkaccount.data

/**
 * LK 계정 앱의 고정 설정.
 *
 * Supabase URL 과 anon(publishable) key 는 웹의 `lemon-cloud-config.js` 가 그대로 공개하는
 * 값이다. 실제 접근 제어는 서버의 RLS 정책이 맡으며, 시크릿/서비스롤 키는 앱에 넣지 않는다.
 */
object LkConfig {
    const val SUPABASE_URL = "https://dgqagaiaykmrmmyxqtol.supabase.co"
    const val SUPABASE_ANON = "sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY"

    const val WEB_BASE = "https://helpaboutflux-cpu.github.io/cream-ai-hub-android/"
    const val URL_LK_INTRO = WEB_BASE + "lk-account.html"
    const val URL_AUTH = WEB_BASE + "auth.html"
    const val URL_PRIVACY = WEB_BASE + "privacy.html"
    const val URL_TERMS = WEB_BASE + "terms.html"
    const val URL_VELO_STORE = WEB_BASE + "velo-store/"
    const val URL_KITE = "https://kite-6lf.pages.dev/"

    /** user_sessions.app_name 에 기록되는 이 앱의 이름. */
    const val APP_NAME = "LK 계정 앱"

    /** 이메일 OTP 코드는 8자리(2027-01-02 서버 정책). 인증 앱(TOTP)은 별도로 6자리다. */
    const val OTP_MAX_LEN = 8
    const val OTP_MIN_LEN = 8
    const val TOTP_LEN = 6
}
