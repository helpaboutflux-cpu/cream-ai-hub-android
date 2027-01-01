package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.AuthRules
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AuthRulesTest {

    @Test
    fun emailOtpRequiresExactlyEightDigits() {
        assertFalse(AuthRules.emailOtpComplete(""))
        assertFalse(AuthRules.emailOtpComplete("123456"))
        assertFalse(AuthRules.emailOtpComplete("1234567"))
        assertTrue(AuthRules.emailOtpComplete("12345678"))
        assertTrue(AuthRules.emailOtpComplete("1234-5678"))
        assertFalse(AuthRules.emailOtpComplete("123456789"))
    }

    @Test
    fun totpStaysSixDigits() {
        assertFalse(AuthRules.totpComplete("12345"))
        assertTrue(AuthRules.totpComplete("123456"))
        assertFalse(AuthRules.totpComplete("1234567"))
        assertFalse(AuthRules.totpComplete("12345678"))
    }

    @Test
    fun newPasswordRequiresEightCharacters() {
        assertFalse(AuthRules.newPasswordOk(""))
        assertFalse(AuthRules.newPasswordOk("123456"))
        assertFalse(AuthRules.newPasswordOk("1234567"))
        assertTrue(AuthRules.newPasswordOk("12345678"))
        assertTrue(AuthRules.newPasswordOk("longer-password"))
    }

    @Test
    fun existingShortPasswordCanStillLogin() {
        assertFalse(AuthRules.loginPasswordUsable(""))
        assertTrue(AuthRules.loginPasswordUsable("123456"))
        assertTrue(AuthRules.loginPasswordUsable("1234567"))
        assertTrue(AuthRules.loginPasswordUsable("12345678"))
    }
}
