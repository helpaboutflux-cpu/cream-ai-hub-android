package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.DeviceIdentity
import com.lkgroup.lkaccount.data.DeviceSession
import com.lkgroup.lkaccount.data.GoldShield
import com.lkgroup.lkaccount.data.ScoreKeys
import com.lkgroup.lkaccount.data.SecurityDestination
import com.lkgroup.lkaccount.data.SecurityRouteMap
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

    @Test
    fun scoreItemsAlwaysSumToTotalAndHundredMax() {
        // 어떤 조합에서도 7개 항목의 최대 배점 합은 100, 총점은 항목 pts 합과 정확히 같아야 한다.
        var combos = 0
        for (emailConfirmed in listOf(false, true)) {
            for (provider in listOf("email", "google", "")) {
                for (totp in listOf(false, true)) {
                    for (passkey in listOf(false, true)) {
                        for (others in listOf(0, 1, 2, 5)) {
                            for (grants in listOf(0, 1, 2, 4)) {
                                val r = GoldShield.compute(emailConfirmed, provider, totp, others, grants, passkey)
                                assertEquals(7, r.items.size)
                                assertEquals(100, r.items.sumOf { it.max })
                                assertEquals(r.total, r.items.sumOf { it.pts })
                                assertEquals(ScoreKeys.ALL, r.items.map { it.key })
                                combos++
                            }
                        }
                    }
                }
            }
        }
        assertTrue(combos > 0)
    }

    @Test
    fun seventyIsVisibleSixItemsPlusGrantsBelowFold() {
        // 스크린샷: 보이는 6개 합 = 20 + 15 + 15 + 0 + 0 + 10 = 60.
        // 화면 아래로 잘린 7번째 항목 '외부 앱 권한'이 10 / 10 이라 총점 70 / 100 과 정확히 일치한다.
        val r = GoldShield.compute(true, "email", false, 0, 0, false)
        assertEquals(60, r.items.take(6).sumOf { it.pts })
        assertEquals(ScoreKeys.DEVICES, r.items[5].key)
        assertEquals(ScoreKeys.GRANTS, r.items[6].key)
        val grants = r.items.first { it.key == ScoreKeys.GRANTS }
        assertEquals(10, grants.pts)
        assertEquals(10, grants.max)
        assertEquals(70, r.items.take(6).sumOf { it.pts } + grants.pts)
        assertEquals(70, r.total)
    }

    @Test
    fun everyScoreItemHasItsOwnSettingsDestination() {
        val r = GoldShield.compute(true, "email", false, 0, 0, false)
        r.items.forEach { item ->
            val dest = SecurityRouteMap.destinationFor(item.key)
            assertTrue("${item.key} 항목에 연결된 설정 화면이 없습니다", dest != null)
            assertEquals(item.key, dest!!.key)
            assertTrue(dest.title.isNotBlank())
            assertTrue(dest.subtitle.isNotBlank())
        }
        assertEquals(7, SecurityDestination.entries.size)
        assertEquals(7, SecurityDestination.entries.map { it.key }.toSet().size)
        assertEquals(SecurityDestination.TOTP, SecurityRouteMap.destinationFor("totp"))
        assertEquals(SecurityDestination.PASSWORD, SecurityRouteMap.destinationFor("login"))
        assertEquals(SecurityDestination.EMAIL_CODE, SecurityRouteMap.destinationFor("emailcode"))
        assertEquals(SecurityDestination.GRANTS, SecurityRouteMap.destinationFor("grants"))
        assertEquals(null, SecurityRouteMap.destinationFor("unknown"))
    }
}
