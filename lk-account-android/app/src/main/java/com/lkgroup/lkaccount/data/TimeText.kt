package com.lkgroup.lkaccount.data

import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/** 시간 표시 — 웹 lk-account.js 의 when/ago/whenFull 과 같은 결. */
object TimeText {
    private val shortFmt = DateTimeFormatter.ofPattern("M. d. HH:mm", Locale.KOREAN)
    private val fullFmt = DateTimeFormatter.ofPattern("yyyy. M. d. HH:mm", Locale.KOREAN)
    private val dateFmt = DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.KOREAN)

    fun ago(ts: Long, now: Long = System.currentTimeMillis()): String {
        if (ts <= 0) return "-"
        val d = (now - ts).coerceAtLeast(0)
        val m = d / 60_000
        if (m < 1) return "방금 전"
        if (m < 60) return "${m}분 전"
        val h = m / 60
        if (h < 24) return "${h}시간 전"
        val day = h / 24
        if (day < 30) return "${day}일 전"
        return whenShort(ts)
    }

    fun whenShort(ts: Long): String {
        if (ts <= 0) return "-"
        return try {
            shortFmt.format(Instant.ofEpochMilli(ts).atZone(ZoneId.systemDefault()))
        } catch (e: Exception) {
            "-"
        }
    }

    fun whenFull(ts: Long): String {
        if (ts <= 0) return "-"
        return try {
            fullFmt.format(Instant.ofEpochMilli(ts).atZone(ZoneId.systemDefault()))
        } catch (e: Exception) {
            "-"
        }
    }

    fun date(ts: Long): String {
        if (ts <= 0) return "-"
        return try {
            dateFmt.format(Instant.ofEpochMilli(ts).atZone(ZoneId.systemDefault()))
        } catch (e: Exception) {
            "-"
        }
    }

    fun whenIso(iso: String?): Long {
        if (iso.isNullOrBlank()) return 0
        return try {
            Instant.parse(iso).toEpochMilli()
        } catch (e: Exception) {
            0
        }
    }

    /** "약 58분 남음" — 만료까지 남은 시간. */
    fun remaining(ms: Long, now: Long = System.currentTimeMillis()): String {
        val left = ms - now
        if (left <= 0) return "만료됨"
        val sec = left / 1000
        return when {
            sec >= 3600 -> "약 ${sec / 3600}시간 ${(sec % 3600) / 60}분 남음"
            sec >= 60 -> "약 ${sec / 60}분 남음"
            else -> "약 ${sec}초 남음"
        }
    }
}
