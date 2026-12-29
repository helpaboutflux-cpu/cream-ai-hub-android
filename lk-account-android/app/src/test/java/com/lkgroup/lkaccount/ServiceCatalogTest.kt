package com.lkgroup.lkaccount

import com.lkgroup.lkaccount.data.ErrorText
import com.lkgroup.lkaccount.data.ApiError
import com.lkgroup.lkaccount.data.ServiceCatalog
import com.lkgroup.lkaccount.data.SyncRow
import com.lkgroup.lkaccount.data.TimeText
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ServiceCatalogTest {

    private val svc = ServiceCatalog.services.first { it.id == "velomusic" }

    @Test
    fun catalogCoversRequestedServices() {
        val names = ServiceCatalog.services.map { it.name }
        listOf("VeloMusic", "Creamy Browser", "Velo Store", "Velo Maps", "Rainbow Class", "Kite").forEach {
            assertTrue("missing $it", names.contains(it))
        }
        // 모든 링크는 https 여야 한다.
        ServiceCatalog.services.forEach { assertTrue(it.link.startsWith("https://")) }
        // 홈 서비스 id 는 카탈로그에 있어야 한다.
        ServiceCatalog.homeIds.forEach { id -> assertTrue(ServiceCatalog.byId(id) != null) }
    }

    @Test
    fun statusLoggedOut() {
        val st = ServiceCatalog.status(svc, false, null, null, 0L)
        assertEquals("로그인하면 동기화", st.label)
        assertEquals("로그인 전", st.badge)
    }

    @Test
    fun statusErrorShowsCode() {
        val st = ServiceCatalog.status(svc, true, null, "401", 0L)
        assertEquals("err", st.tone)
        assertEquals("오류 코드 401", st.label)
    }

    @Test
    fun statusNoRows() {
        val st = ServiceCatalog.status(svc, true, emptyList(), null, 1_000L)
        assertEquals("동기화 기록 없음", st.label)
        assertEquals("", st.tone)
    }

    @Test
    fun statusFreshAndStale() {
        val now = 1_700_000_000_000L
        val fresh = ServiceCatalog.status(
            svc, true,
            listOf(SyncRow("velomusic:v1", now - 5 * 60_000), SyncRow("velomusic:prefs", now - 10 * 60_000)),
            null, now
        )
        assertEquals("ok", fresh.tone)
        assertEquals(2, fresh.count)
        assertTrue(fresh.label.startsWith("동기화 완료 · 5분 전"))
        assertTrue(fresh.label.contains("2개 항목"))

        val stale = ServiceCatalog.status(
            svc, true,
            listOf(SyncRow("velomusic:v1", now - 30 * 3600_000L)),
            null, now
        )
        assertEquals("warn", stale.tone)
        assertEquals("지연", stale.badge)
    }

    @Test
    fun prefixMatchingIsolatesServices() {
        val now = 1_700_000_000_000L
        val rows = listOf(SyncRow("creamy:sync", now), SyncRow("velomusic:v1", now - 1000))
        val creamy = ServiceCatalog.status(ServiceCatalog.byId("creamy-browser")!!, true, rows, null, now)
        assertEquals(1, creamy.count)
        val velo = ServiceCatalog.status(svc, true, rows, null, now)
        assertEquals(1, velo.count)
        val map = ServiceCatalog.status(ServiceCatalog.byId("velomaps")!!, true, rows, null, now)
        assertEquals(0, map.count)
    }

    @Test
    fun errorTextMapsSupabaseErrors() {
        assertTrue(ErrorText.auth(ApiError(429, "over_email_send_rate_limit", "For security purposes, you can only request this after 47 seconds.")).contains("47초 뒤"))
        assertTrue(ErrorText.auth(ApiError(400, "otp_disabled", "Signups not allowed for otp")).contains("회원가입"))
        assertTrue(ErrorText.auth(ApiError(403, "otp_expired", "Token has expired or is invalid")).contains("만료"))
        assertTrue(ErrorText.auth(ApiError(0, "network", "timeout")).contains("네트워크"))
    }

    @Test
    fun timeTextFormatsRelative() {
        val now = 1_700_000_000_000L
        assertEquals("방금 전", TimeText.ago(now - 10_000, now))
        assertEquals("3분 전", TimeText.ago(now - 3 * 60_000, now))
        assertEquals("2시간 전", TimeText.ago(now - 2 * 3600_000L, now))
        assertEquals("4일 전", TimeText.ago(now - 4 * 86_400_000L, now))
        assertEquals("약 58분 남음", TimeText.remaining(now + 58 * 60_000, now))
        assertEquals("만료됨", TimeText.remaining(now - 1, now))
        assertTrue(TimeText.whenIso("2026-12-29T15:00:00Z") > 0)
        assertEquals(0L, TimeText.whenIso("not-a-date"))
    }
}
