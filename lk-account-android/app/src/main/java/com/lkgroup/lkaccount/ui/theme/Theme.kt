package com.lkgroup.lkaccount.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

/**
 * LK 계정 — Obsidian Black(#111827) + GOLD SHIELD(#C9972C) + 흰/밝은 표면.
 * 웹 css/lk-account.css 의 디자인 토큰과 같은 값.
 */
object LkColors {
    val Ink = Color(0xFF111827)
    val Ink2 = Color(0xFF374151)
    val Ink3 = Color(0xFF4B5563)
    val Muted = Color(0xFF8A94A6)
    val Line = Color(0xFFE3E8F0)
    val Line2 = Color(0xFFD5DCE7)
    val Bg = Color(0xFFF5F7FA)
    val Surface = Color(0xFFFFFFFF)
    val Surface2 = Color(0xFFF8FAFC)
    val Hover = Color(0xFF1F2937)

    val Gold = Color(0xFFC9972C)
    val Gold2 = Color(0xFFA97B1E)
    val GoldSoft = Color(0xFFFBF4E4)
    val GoldLine = Color(0xFFECD8AC)

    val Ok = Color(0xFF059669)
    val OkSoft = Color(0xFFECFDF5)
    val Warn = Color(0xFFD97706)
    val WarnSoft = Color(0xFFFFF7ED)
    val Err = Color(0xFFDC2626)
    val ErrSoft = Color(0xFFFEF2F2)
}

private val LkColorScheme = lightColorScheme(
    primary = LkColors.Ink,
    onPrimary = Color.White,
    primaryContainer = LkColors.Ink,
    onPrimaryContainer = Color.White,
    secondary = LkColors.Gold,
    onSecondary = Color.White,
    secondaryContainer = LkColors.GoldSoft,
    onSecondaryContainer = LkColors.Gold2,
    background = LkColors.Bg,
    onBackground = LkColors.Ink,
    surface = LkColors.Surface,
    onSurface = LkColors.Ink,
    surfaceVariant = LkColors.Surface2,
    onSurfaceVariant = LkColors.Ink3,
    outline = LkColors.Line2,
    outlineVariant = LkColors.Line,
    error = LkColors.Err,
    onError = Color.White,
    errorContainer = LkColors.ErrSoft,
    onErrorContainer = LkColors.Err
)

@Composable
fun LkTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = LkColorScheme, content = content)
}
