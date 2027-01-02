package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.ApiError
import com.lkgroup.lkaccount.data.LkQr
import com.lkgroup.lkaccount.data.QrReqState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class LkQrTest {

    @Test
    fun normalizesPastedCodesWithHyphenSpacesAndLowercase() {
        assertEquals("ABCD2345", LkQr.normalizeCode("ABCD2345"))
        assertEquals("ABCD2345", LkQr.normalizeCode("abcd-2345"))
        assertEquals("ABCD2345", LkQr.normalizeCode("  abcd - 2345 "))
        assertNull(LkQr.normalizeCode("XX"))
        assertNull(LkQr.normalizeCode("ABCD23450"))
        assertNull(LkQr.normalizeCode("ABCD234I")) // I, O, 0, 1 are excluded from the alphabet
    }

    @Test
    fun mapsServerStatusesToScreenStates() {
        assertEquals(QrReqState.PENDING, LkQr.stateOf("pending"))
        assertEquals(QrReqState.APPROVED, LkQr.stateOf("approved"))
        assertEquals(QrReqState.USED, LkQr.stateOf("consumed"))
        assertEquals(QrReqState.USED, LkQr.stateOf("denied"))
        assertEquals(QrReqState.EXPIRED, LkQr.stateOf("expired"))
        assertEquals(QrReqState.NOT_FOUND, LkQr.stateOf("not_found"))
        assertEquals(QrReqState.NOT_FOUND, LkQr.stateOf("invalid"))
        assertEquals(QrReqState.ERROR, LkQr.stateOf("something-else"))
        assertEquals(QrReqState.ERROR, LkQr.stateOf(null))
    }

    @Test
    fun approveResponseSuccessIsOnlyApproved() {
        assertTrue(LkQr.approveSucceeded("approved"))
        assertTrue(LkQr.approveSucceeded(" Approved "))
        assertFalse(LkQr.approveSucceeded("pending"))
        assertFalse(LkQr.approveSucceeded(""))
        assertFalse(LkQr.approveSucceeded(null))
    }

    @Test
    fun approveErrorsGiveTheRightKoreanGuidance() {
        // 서버 예외 메시지(HTTP 400, code P0001)를 그대로 받는다.
        assertTrue(LkQr.approveErrorText(ApiError(400, "P0001", "expired")).contains("만료"))
        assertTrue(LkQr.approveErrorText(ApiError(400, "P0001", "not_pending")).contains("이미 승인"))
        assertTrue(LkQr.approveErrorText(ApiError(400, "P0001", "not_found")).contains("찾을 수 없"))
        assertTrue(LkQr.approveErrorText(ApiError(400, "P0001", "rate_limited")).contains("너무 많"))
        assertTrue(LkQr.approveErrorText(ApiError(400, "P0001", "not_authenticated")).contains("로그인"))
        assertTrue(LkQr.approveErrorText(ApiError(401, "42501", "permission denied for function lk_qr_approve")).contains("로그인"))
        assertTrue(LkQr.approveErrorText(ApiError(401, "no-session", "로그인이 필요합니다.")).contains("로그인"))
        assertTrue(LkQr.approveErrorText(ApiError(0, "network", "timeout")).contains("네트워크"))
        assertTrue(LkQr.approveErrorText(null).contains("승인하지 못"))
        assertFalse(LkQr.approveErrorText(ApiError(400, "P0001", "expired")).contains("승인되었습니다"))
    }

    @Test
    fun failureStateKeepsPendingForLoginProblemsAndClassifiesOthers() {
        assertEquals(QrReqState.PENDING, LkQr.failureState(ApiError(401, "no-session", "로그인이 필요합니다.")))
        assertEquals(QrReqState.PENDING, LkQr.failureState(ApiError(400, "P0001", "not_authenticated")))
        assertEquals(QrReqState.EXPIRED, LkQr.failureState(ApiError(400, "P0001", "expired")))
        assertEquals(QrReqState.USED, LkQr.failureState(ApiError(400, "P0001", "not_pending")))
        assertEquals(QrReqState.NOT_FOUND, LkQr.failureState(ApiError(400, "P0001", "not_found")))
        assertEquals(QrReqState.ERROR, LkQr.failureState(ApiError(500, "P0001", "boom")))
        assertEquals(QrReqState.ERROR, LkQr.failureState(null))
    }

    @Test
    fun stateMessagesExplainEveryNonPendingState() {
        assertEquals("", LkQr.stateMessage(QrReqState.PENDING))
        listOf(QrReqState.APPROVED, QrReqState.USED, QrReqState.EXPIRED, QrReqState.NOT_FOUND, QrReqState.ERROR).forEach {
            assertTrue(LkQr.stateMessage(it).isNotBlank())
        }
    }

    @Test
    fun remainingMinutesRoundUpAndQuotaTextIsHonest() {
        val now = 1_000_000_000L
        assertEquals(3, LkQr.minutesLeft(now + 121_000L, now))
        assertEquals(1, LkQr.minutesLeft(now + 1_000L, now))
        assertEquals(0, LkQr.minutesLeft(now - 1L, now))
        assertNull(LkQr.minutesLeft(0L, now))
        assertEquals("약 3분 남음", LkQr.quotaText(3))
        assertEquals("만료됨", LkQr.quotaText(0))
        assertEquals("만료 시각 정보 없음", LkQr.quotaText(null))
    }
}
