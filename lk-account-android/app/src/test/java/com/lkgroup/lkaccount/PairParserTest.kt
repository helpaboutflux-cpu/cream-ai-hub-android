package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.PairParse
import com.lkgroup.lkaccount.data.PairParser
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class PairParserTest {

    private val jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyLTEyMyJ9.c2lnbmF0dXJl"

    @Test
    fun parsesCreamyPairPayloadFromDesktopApp() {
        val raw = "creamy-pair:#access_token=$jwt&refresh_token=rt_abc123&expires_in=3540&email=someone%40example.com"
        val p = PairParser.parse(raw)
        assertTrue(p is PairParse.CreamyPair)
        p as PairParse.CreamyPair
        assertEquals(jwt, p.accessToken)
        assertEquals("rt_abc123", p.refreshToken)
        assertEquals(3540L, p.expiresInSec)
        assertEquals("someone@example.com", p.email)
    }

    @Test
    fun parsesWithoutEmailAndExpiresIn() {
        val raw = "creamy-pair:#access_token=$jwt&refresh_token=rt_x"
        val p = PairParser.parse(raw) as PairParse.CreamyPair
        assertEquals(null, p.email)
        assertEquals(null, p.expiresInSec)
        assertEquals("rt_x", p.refreshToken)
    }

    @Test
    fun parsesPlainHashPayload() {
        val p = PairParser.parse("#access_token=$jwt&refresh_token=rt") as PairParse.CreamyPair
        assertEquals(jwt, p.accessToken)
    }

    @Test
    fun parsesQueryStringPayload() {
        val p = PairParser.parse("?access_token=$jwt&refresh_token=rt") as PairParse.CreamyPair
        assertEquals(jwt, p.accessToken)
    }

    @Test
    fun parsesLkidApproveLink() {
        val p = PairParser.parse("lkid://login?approve=ABCD2345")
        assertTrue(p is PairParse.LkidApprove)
        assertEquals("ABCD2345", (p as PairParse.LkidApprove).code)
        assertEquals("ABCD-2345", PairParser.formatCode(p.code))
    }

    @Test
    fun rejectsLkidLinkWithoutValidCode() {
        val p = PairParser.parse("lkid://login?approve=XX")
        assertTrue(p is PairParse.Invalid)
        assertTrue(PairParser.parse("lkid://login?approve=ABCD234O") is PairParse.Invalid)
        assertTrue(PairParser.parse("lkid://login?approve=ABCD23450") is PairParse.Invalid)
    }

    @Test
    fun parsesLowercaseAndHyphenatedLkidApproveCode() {
        val lower = PairParser.parse("lkid://login?approve=abcd2345")
        assertEquals("ABCD2345", (lower as PairParse.LkidApprove).code)
        val hyphen = PairParser.parse("lkid://login?approve=ABCD-2345")
        assertEquals("ABCD2345", (hyphen as PairParse.LkidApprove).code)
        val upperScheme = PairParser.parse("LKID://LOGIN?approve=2MT94LQF")
        assertEquals("2MT94LQF", (upperScheme as PairParse.LkidApprove).code)
    }

    @Test
    fun rejectsEmptyAndGarbage() {
        assertTrue(PairParser.parse("   ") is PairParse.Invalid)
        assertTrue(PairParser.parse("hello world") is PairParse.Invalid)
        assertTrue(PairParser.parse("creamy-pair:#refresh_token=only") is PairParse.Invalid)
        assertTrue(PairParser.parse("creamy-pair:#access_token=not-a-jwt&refresh_token=x") is PairParse.Invalid)
    }

    @Test
    fun plusSignInEmailIsNotTurnedIntoSpace() {
        val p = PairParser.parse("creamy-pair:#access_token=$jwt&email=a%2Bb%40example.com") as PairParse.CreamyPair
        assertEquals("a+b@example.com", p.email)
    }
}
