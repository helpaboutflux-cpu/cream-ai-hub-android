package io.lk.relay.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/** Relay palette: deep calm midnight glass with a luminous aqua wave accent. */
object RelayColors {
    val Midnight = Color(0xFF070B14)
    val DeepBlue = Color(0xFF0A1424)
    val DeepTeal = Color(0xFF06171C)
    val WaveAqua = Color(0xFF38E1D6)
    val WaveCyan = Color(0xFF57C7F2)
    val WaveBlue = Color(0xFF3B82F6)
    val WaveIce = Color(0xFFEAFBFF)

    val TextPrimary = Color(0xFFF2F8FF)
    val TextSecondary = Color(0xFFA9BACF)
    val TextTertiary = Color(0xFF70839B)

    val HairlineTop = Color(0x66FFFFFF)
    val HairlineBottom = Color(0x0FFFFFFF)
    val GlassTop = Color(0x24FFFFFF)
    val GlassBottom = Color(0x0AFFFFFF)

    val Good = Color(0xFF7FF0C4)
    val Warn = Color(0xFFFFD58A)
    val Danger = Color(0xFFFF8A8A)
}

private val RelayColorScheme = darkColorScheme(
    primary = RelayColors.WaveAqua,
    onPrimary = Color(0xFF04211F),
    secondary = RelayColors.WaveCyan,
    onSecondary = Color(0xFF06202B),
    background = RelayColors.Midnight,
    onBackground = RelayColors.TextPrimary,
    surface = RelayColors.DeepBlue,
    onSurface = RelayColors.TextPrimary,
    surfaceVariant = Color(0x14FFFFFF),
    onSurfaceVariant = RelayColors.TextSecondary,
    outline = Color(0x33FFFFFF),
    error = RelayColors.Danger
)

private val RelayTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Bold,
        fontSize = 30.sp, letterSpacing = (-0.5).sp, lineHeight = 36.sp
    ),
    headlineSmall = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.SemiBold,
        fontSize = 21.sp, letterSpacing = (-0.2).sp, lineHeight = 28.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp, letterSpacing = 0.sp, lineHeight = 22.sp
    ),
    titleSmall = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Medium,
        fontSize = 14.sp, lineHeight = 20.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Normal,
        fontSize = 15.sp, lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Normal,
        fontSize = 13.5.sp, lineHeight = 19.sp
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Normal,
        fontSize = 12.sp, lineHeight = 17.sp
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp, letterSpacing = 0.1.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif, fontWeight = FontWeight.Medium,
        fontSize = 12.sp, letterSpacing = 0.2.sp
    )
)

@Composable
fun RelayTheme(content: @Composable () -> Unit) {
    // Relay is always the calm dark glass look, in or out of system dark mode.
    @Suppress("UNUSED_VARIABLE") val dark = isSystemInDarkTheme()
    MaterialTheme(colorScheme = RelayColorScheme, typography = RelayTypography, content = content)
}
