package io.lk.relay

import io.lk.relay.core.LkAuthRules
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class LkAuthRulesTest {
    @Test
    fun emailValidation() {
        assertTrue(LkAuthRules.isEmail("helpaboutflux@gmail.com"))
        assertTrue(LkAuthRules.isEmail("a.b+c@sub.domain.co.kr"))
        assertFalse(LkAuthRules.isEmail("no-at-sign"))
        assertFalse(LkAuthRules.isEmail("a@b"))
        assertFalse(LkAuthRules.isEmail("a b@c.com"))
        assertFalse(LkAuthRules.isEmail(""))
    }

    @Test
    fun otpIsExactlyEightDigits() {
        assertTrue(LkAuthRules.isOtp("12345678"))
        assertFalse(LkAuthRules.isOtp("1234567"))
        assertFalse(LkAuthRules.isOtp("123456789"))
        assertFalse(LkAuthRules.isOtp("1234abcd"))
        assertEquals("12345678", LkAuthRules.digitsOnly("12-34 5678 999"))
        assertEquals(8, LkAuthRules.OTP_LEN)
    }

    @Test
    fun loginValidation() {
        assertNull(LkAuthRules.loginProblem("a@b.com", "old6ch"))
        assertNotNull(LkAuthRules.loginProblem("bad", "pw"))
        assertNotNull(LkAuthRules.loginProblem("a@b.com", ""))
    }

    @Test
    fun newPasswordRequiresEightCharacters() {
        assertFalse(LkAuthRules.isStrongNewPassword("1234567"))
        assertTrue(LkAuthRules.isStrongNewPassword("12345678"))
        assertNotNull(LkAuthRules.signUpProblem("a@b.com", "short"))
        assertNull(LkAuthRules.signUpProblem("a@b.com", "longenough"))
        assertNotNull(LkAuthRules.otpProblem("a@b.com", "123"))
    }

    @Test
    fun supabaseErrorsAreTranslated() {
        assertEquals("네트워크에 연결하지 못했습니다. 연결을 확인해 주세요.", LkAuthRules.errorMessage(0, null, "timeout"))
        assertEquals("이메일 또는 비밀번호가 맞지 않습니다.", LkAuthRules.errorMessage(400, "invalid_credentials", "Invalid login credentials"))
        assertTrue(LkAuthRules.errorMessage(400, "email_not_confirmed", null).contains("이메일 인증"))
        assertTrue(LkAuthRules.errorMessage(422, "user_already_exists", null).contains("이미 가입된"))
        assertTrue(LkAuthRules.errorMessage(422, "weak_password", null).contains("8자"))
        assertTrue(LkAuthRules.errorMessage(429, null, null).contains("너무 많"))
        assertTrue(LkAuthRules.errorMessage(403, "otp_expired", null).contains("만료"))
        assertTrue(LkAuthRules.errorMessage(418, null, null).contains("HTTP 418"))
    }
}
