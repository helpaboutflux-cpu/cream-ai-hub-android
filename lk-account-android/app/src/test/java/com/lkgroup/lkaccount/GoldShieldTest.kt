package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.DeviceIdentity
import com.lkgroup.lkaccount.data.DeviceSession
import com.lkgroup.lkaccount.data.GoldShield
import com.lkgroup.lkaccount.data.SessionViewBuilder
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class GoldShieldTest {

    private fun session(id: String, last: Long, revokedAt: Long? = null) = DeviceSession(
        deviceId = id,
        deviceType = "모바일",
        os = "Android 16",
        browser = "LK 계정 앱 1.0.0",
        screen = "1080 × 2400",
        tz = "Asia/Seoul",
        appName = "LK 계정 앱",
        firstSeenAt = last,
        lastSeenAt = last,
        revokedAt = revokedAt
    )

    private val me = DeviceIdentity(
        deviceId = "medevice00000001",
        type = "모바일",
        os = "Android 16",
        browser = "LK 계정 앱 1.0.0",
        screen = "1080 × 2400",
        tz = "Asia/Seoul",
        userAgent = "LkAccountAndroid/1.0.0",
        appName = "LK 계정 앱"
    )

    @Test
    fun strictServerStateScoresHonestPoints() {
        // 실제 서버 상태와 같은 조건: 이메일 인증 O, 이메일 로그인, TOTP 없음, 패스키 서버 꺼짐, 다른 기기 없음, 외부 앱 없음
        val r = GoldShield.compute(
            emailConfirmed = true,
            provider = "email",
            hasVerifiedTotp = false,
            otherDevices = 0,
            activeGrants = 0,
            passkeysEnabled = false
        )
        // 20 + 15 + 15 + 0 + 0 + 10 + 10 = 70
        assertEquals(70, r.total)
        assertEquals("주의", r.label)
        assertEquals("warn", r.tone)
        val passkey = r.items.first { it.key == "passkey" }
        assertEquals(0, passkey.pts)
        assertFalse(passkey.ok)
        assertTrue(r.tips.any { it.contains("WebAuthn") })
        assertTrue(r.tips.any { it.contains("TOTP") })
    }

    @Test
    fun fullyEnabledAccountIsSafe() {
        val r = GoldShield.compute(
            emailConfirmed = true,
            provider = "google",
            hasVerifiedTotp = true,
            otherDevices = 0,
            activeGrants = 0,
            passkeysEnabled = true
        )
        assertEquals(100, r.total)
        assertEquals("안전", r.label)
        assertEquals("ok", r.tone)
        assertTrue(r.tips.isEmpty())
    }

    @Test
    fun manyOtherDevicesAndGrantsReducePoints() {
        val r = GoldShield.compute(
            emailConfirmed = false,
            provider = "",
            hasVerifiedTotp = false,
            otherDevices = 3,
            activeGrants = 5,
            passkeysEnabled = false
        )
        // 0 + 0 + 15 + 0 + 0 + 3 + 4 = 22
        assertEquals(22, r.total)
        assertEquals("위험", r.label)
        assertEquals("err", r.tone)
    }

    @Test
    fun sessionListPrependsThisDeviceWhenMissing() {
        val rows = SessionViewBuilder.build(
            remote = listOf(session("other00000000001", 1_000L)),
            me = me,
            loggedIn = true
        )
        assertEquals(2, rows.size)
        assertEquals(me.deviceId, rows[0].deviceId)
    }

    @Test
    fun sessionListSkipsRevokedAndSortsThisDeviceFirst() {
        val rows = SessionViewBuilder.build(
            remote = listOf(
                session(me.deviceId, 500L),
                session("other00000000002", 9_000L),
                session("revoked000000003", 8_000L, revokedAt = 8_500L)
            ),
            me = me,
            loggedIn = true
        )
        assertEquals(2, rows.size)
        assertEquals(me.deviceId, rows[0].deviceId)
        assertEquals("other00000000002", rows[1].deviceId)
    }

    @Test
    fun sessionListEmptyWhenLoggedOut() {
        assertTrue(SessionViewBuilder.build(listOf(session("x", 1L)), me, false).isEmpty())
    }
}
