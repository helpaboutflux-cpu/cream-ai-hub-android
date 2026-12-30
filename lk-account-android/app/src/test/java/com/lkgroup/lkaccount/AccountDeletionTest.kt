package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.AccountDeletion
import com.lkgroup.lkaccount.data.ApiError
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AccountDeletionTest {

    @Test
    fun exactEmailMatchesIgnoringCaseAndOuterSpaces() {
        assertTrue(AccountDeletion.confirmMatches("minjoong@example.com", "minjoong@example.com"))
        assertTrue(AccountDeletion.confirmMatches("minjoong@example.com", "  MinJoong@Example.COM  "))
    }

    @Test
    fun wrongOrBlankEmailNeverMatches() {
        assertFalse(AccountDeletion.confirmMatches("minjoong@example.com", "other@example.com"))
        assertFalse(AccountDeletion.confirmMatches("minjoong@example.com", "minjoong@example.co"))
        assertFalse(AccountDeletion.confirmMatches("minjoong@example.com", ""))
        assertFalse(AccountDeletion.confirmMatches("minjoong@example.com", "   "))
        assertFalse(AccountDeletion.confirmMatches("", "minjoong@example.com"))
        assertFalse(AccountDeletion.confirmMatches("", ""))
    }

    @Test
    fun notDeployedAndNetworkErrorsUseTheHonestMessage() {
        val expected = "계정 삭제 서버 함수(delete-account)가 아직 배포되지 않았거나 연결되지 않았습니다"
        val notFound = AccountDeletion.failureMessage(
            ApiError(404, "NOT_FOUND", "Requested function was not found")
        )
        val network = AccountDeletion.failureMessage(ApiError(0, "network", "timeout"))
        val missing = AccountDeletion.failureMessage(null)
        val notConfigured = AccountDeletion.failureMessage(ApiError(500, "server_not_configured", "server_not_configured"))
        assertTrue(notFound.contains(expected))
        assertTrue(network.contains(expected))
        assertTrue(missing.contains(expected))
        assertTrue(notConfigured.contains(expected))
        listOf(notFound, network, missing, notConfigured).forEach {
            assertFalse(it.contains("삭제되었습니다"))
        }
    }

    @Test
    fun serverErrorsNeverClaimDeletion() {
        val m = AccountDeletion.failureMessage(ApiError(500, "server_error", "boom"))
        assertFalse(m.contains("삭제되었습니다"))
        assertTrue(m.contains("HTTP 500"))
        val unauthorized = AccountDeletion.failureMessage(ApiError(401, "invalid_token", "invalid JWT"))
        assertTrue(unauthorized.contains("로그인이 만료"))
        val mismatch = AccountDeletion.failureMessage(ApiError(400, "email_mismatch", "email_mismatch"))
        assertTrue(mismatch.contains("일치하지 않"))
    }

    @Test
    fun warningTellsUserDeletionIsPermanentAndIncludesSyncData() {
        assertTrue(AccountDeletion.WARNING.contains("user_sync_data"))
        assertTrue(AccountDeletion.WARNING.contains("영구 삭제"))
        assertTrue(AccountDeletion.WARNING.contains("되돌릴 수 없"))
        assertTrue(AccountDeletion.SUCCESS_NOTICE.contains("영구 삭제"))
    }
}
