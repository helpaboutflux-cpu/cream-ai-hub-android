package io.lk.relay.ui

import android.os.Build
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Draws the calm atmospheric mesh gradient of the whole screen, shifted by [offset]. */
fun androidx.compose.ui.graphics.drawscope.DrawScope.drawMeshBackdrop(screenW: Float, screenH: Float, offset: Offset) {
    drawRect(
        brush = Brush.verticalGradient(
            colors = listOf(RelayColors.Midnight, RelayColors.DeepBlue, Color(0xFF081320)),
            startY = -offset.y,
            endY = screenH - offset.y
        ),
        topLeft = Offset.Zero,
        size = size
    )
    blob(Offset(screenW * 0.88f, screenH * 0.08f) - offset, screenW * 0.98f, Color(0xFF16A3B4), 0.40f)
    blob(Offset(screenW * 0.06f, screenH * 0.30f) - offset, screenW * 0.86f, Color(0xFF2A47A8), 0.40f)
    blob(Offset(screenW * 0.74f, screenH * 0.72f) - offset, screenW * 1.02f, Color(0xFF0C6E7C), 0.26f)
    blob(Offset(screenW * 0.24f, screenH * 0.98f) - offset, screenW * 0.82f, Color(0xFF3B4E9C), 0.24f)
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.blob(center: Offset, radius: Float, color: Color, alpha: Float) {
    if (radius <= 0f) return
    drawCircle(
        brush = Brush.radialGradient(
            colors = listOf(color.copy(alpha = alpha), color.copy(alpha = alpha * 0.38f), Color.Transparent),
            center = center,
            radius = radius
        ),
        radius = radius,
        center = center
    )
}

/** Full-screen atmospheric backdrop. */
@Composable
fun AtmosphericBackdrop(modifier: Modifier = Modifier) {
    val conf = LocalConfiguration.current
    Canvas(modifier) {
        drawMeshBackdrop(conf.screenWidthDp.dp.toPx(), conf.screenHeightDp.dp.toPx(), Offset.Zero)
    }
}

/**
 * Translucent glassmorphism card.
 *
 * On Android 12+ (API 31) the backdrop behind the card is re-drawn inside the card
 * through `RenderEffect` `BlurEffect` (RenderEffect.createBlurEffect) so the card is
 * real frosted glass; on older APIs the translucent gradient + luminous hairline
 * stand in with the same shape and contrast.
 */
@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(26.dp),
    padding: PaddingValues = PaddingValues(18.dp),
    blurRadius: Dp = 24.dp,
    content: @Composable ColumnScope.() -> Unit
) {
    val conf = LocalConfiguration.current
    val density = LocalDensity.current
    val w = with(density) { conf.screenWidthDp.dp.toPx() }
    val h = with(density) { conf.screenHeightDp.dp.toPx() }
    val blurPx = with(density) { blurRadius.toPx() }
    var offset by remember { mutableStateOf(Offset.Zero) }
    val glassBrush = Brush.verticalGradient(listOf(RelayColors.GlassTop, RelayColors.GlassBottom))
    val hair = Brush.verticalGradient(listOf(RelayColors.HairlineTop, RelayColors.HairlineBottom))

    Box(
        modifier
            .onGloballyPositioned { offset = it.positionInRoot() }
            .clip(shape)
    ) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Canvas(
                Modifier
                    .matchParentSize()
                    .graphicsLayer {
                        renderEffect = androidx.compose.ui.graphics.BlurEffect(blurPx, blurPx, TileMode.Clamp)
                    }
            ) {
                drawMeshBackdrop(w, h, offset)
            }
        }
        Box(Modifier.matchParentSize().background(glassBrush))
        Box(Modifier.matchParentSize().border(1.dp, hair, shape))
        Column(
            modifier = Modifier.fillMaxWidth().padding(padding),
            content = content
        )
    }
}

/** Compact glass button; [primary] uses the luminous aqua gradient. */
@Composable
fun GlassButton(
    text: String,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    enabled: Boolean = true,
    primary: Boolean = false,
    compact: Boolean = false,
    onClick: () -> Unit
) {
    val shape = RoundedCornerShape(if (compact) 14.dp else 18.dp)
    val bg = when {
        primary && enabled -> Brush.verticalGradient(listOf(Color(0xFF7FF0E4), Color(0xFF2BB8C9)))
        enabled -> Brush.verticalGradient(listOf(Color(0x33FFFFFF), Color(0x14FFFFFF)))
        else -> Brush.verticalGradient(listOf(Color(0x14FFFFFF), Color(0x0AFFFFFF)))
    }
    val fg = when {
        primary && enabled -> Color(0xFF04211F)
        enabled -> RelayColors.TextPrimary
        else -> RelayColors.TextTertiary
    }
    val borderBrush = if (primary && enabled) Brush.verticalGradient(listOf(Color(0x88FFFFFF), Color(0x22FFFFFF)))
    else Brush.verticalGradient(listOf(RelayColors.HairlineTop, RelayColors.HairlineBottom))

    Row(
        modifier
            .clip(shape)
            .background(bg)
            .border(1.dp, borderBrush, shape)
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = if (compact) 12.dp else 16.dp, vertical = if (compact) 8.dp else 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(if (compact) 16.dp else 18.dp))
            Spacer(Modifier.width(7.dp))
        }
        Text(
            text,
            color = fg,
            style = MaterialTheme.typography.labelLarge,
            fontSize = if (compact) 13.sp else 14.sp,
            maxLines = 1
        )
    }
}

/** Selectable glass pill (device picker, side picker). */
@Composable
fun GlassChip(
    text: String,
    selected: Boolean,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    enabled: Boolean = true,
    onClick: () -> Unit
) {
    val shape = RoundedCornerShape(50)
    val bg = if (selected) Brush.verticalGradient(listOf(Color(0x5538E1D6), Color(0x2238E1D6)))
    else Brush.verticalGradient(listOf(Color(0x24FFFFFF), Color(0x0DFFFFFF)))
    val border = if (selected) Color(0xAA7FF0E4) else Color(0x33FFFFFF)
    val fg = when {
        !enabled -> RelayColors.TextTertiary
        selected -> RelayColors.WaveIce
        else -> RelayColors.TextSecondary
    }
    Row(
        modifier
            .clip(shape)
            .background(bg)
            .border(1.dp, border, shape)
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 13.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, tint = fg, modifier = Modifier.size(15.dp))
            Spacer(Modifier.width(6.dp))
        }
        Text(text, color = fg, style = MaterialTheme.typography.labelLarge, fontSize = 13.sp, maxLines = 1)
    }
}

/** Custom glass text field (no Material boxed style, no default UI chrome). */
@Composable
fun GlassTextField(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier,
    singleLine: Boolean = true,
    minHeight: Dp = 50.dp,
    keyboardType: KeyboardType = KeyboardType.Text,
    password: Boolean = false,
    enabled: Boolean = true,
    textStyle: TextStyle = MaterialTheme.typography.bodyLarge,
    trailing: (@Composable () -> Unit)? = null
) {
    val shape = RoundedCornerShape(16.dp)
    Box(
        modifier
            .clip(shape)
            .background(Brush.verticalGradient(listOf(Color(0x1FFFFFFF), Color(0x0AFFFFFF))))
            .border(1.dp, Brush.verticalGradient(listOf(Color(0x3DFFFFFF), Color(0x14FFFFFF))), shape)
            .padding(horizontal = 14.dp, vertical = 4.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.weight(1f).height(minHeight), contentAlignment = Alignment.CenterStart) {
                if (value.isEmpty()) {
                    Text(placeholder, color = RelayColors.TextTertiary, style = textStyle.copy(color = RelayColors.TextTertiary))
                }
                BasicTextField(
                    value = value,
                    onValueChange = onValueChange,
                    enabled = enabled,
                    singleLine = singleLine,
                    textStyle = textStyle.copy(color = if (enabled) RelayColors.TextPrimary else RelayColors.TextTertiary),
                    cursorBrush = androidx.compose.ui.graphics.SolidColor(RelayColors.WaveAqua),
                    visualTransformation = if (password) PasswordVisualTransformation() else VisualTransformation.None,
                    keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
                    modifier = Modifier.fillMaxWidth()
                )
            }
            if (trailing != null) {
                Spacer(Modifier.width(8.dp))
                trailing()
            }
        }
    }
}

/** Small functional status dot (connection state) — not a decorative badge. */
@Composable
fun StatusDot(color: Color, modifier: Modifier = Modifier) {
    Box(modifier.size(8.dp).clip(CircleShape).background(color))
}

@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier) {
    Text(
        text,
        modifier = modifier,
        color = RelayColors.TextPrimary,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.SemiBold
    )
}

@Composable
fun Caption(text: String, modifier: Modifier = Modifier, color: Color = RelayColors.TextSecondary) {
    Text(text, modifier = modifier, color = color, style = MaterialTheme.typography.bodySmall)
}

/** Inline, non-blocking notice line. */
@Composable
fun NoticeLine(text: String, modifier: Modifier = Modifier, color: Color = RelayColors.WaveIce) {
    if (text.isBlank()) return
    Row(
        modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(Color(0x1F38E1D6))
            .border(1.dp, Color(0x3338E1D6), RoundedCornerShape(14.dp))
            .padding(horizontal = 12.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(RelayIcons.Wave, contentDescription = null, tint = color, modifier = Modifier.size(15.dp))
        Spacer(Modifier.width(8.dp))
        Text(text, color = color, style = MaterialTheme.typography.bodySmall)
    }
}

/** Thin glass divider. */
@Composable
fun GlassDivider(modifier: Modifier = Modifier) {
    Box(modifier.fillMaxWidth().height(1.dp).background(Brush.horizontalGradient(listOf(Color.Transparent, Color(0x33FFFFFF), Color.Transparent))))
}

/** Custom glass toggle (no default Material switch chrome). */
@Composable
fun GlassSwitch(
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true
) {
    val trackShape = RoundedCornerShape(50)
    val trackBrush = if (checked) Brush.horizontalGradient(listOf(Color(0xFF49DCCF), Color(0xFF2BB8C9)))
    else Brush.horizontalGradient(listOf(Color(0x2EFFFFFF), Color(0x1AFFFFFF)))
    val borderColor = if (checked) Color(0x997FF0E4) else Color(0x33FFFFFF)
    Box(
        modifier
            .size(width = 50.dp, height = 30.dp)
            .clip(trackShape)
            .background(trackBrush)
            .border(1.dp, borderColor, trackShape)
            .clickable(enabled = enabled) { onCheckedChange(!checked) },
        contentAlignment = if (checked) Alignment.CenterEnd else Alignment.CenterStart
    ) {
        Box(
            Modifier
                .padding(horizontal = 3.dp)
                .size(24.dp)
                .clip(CircleShape)
                .background(if (checked) Color(0xFFEAFBFF) else Color(0xFFB9C7D8))
        )
    }
}

/** Full-screen soft scrim used by translucent activities to keep text legible over any app. */
@Composable
fun FrostedScrim(modifier: Modifier = Modifier, strong: Boolean = false) {
    Box(
        modifier.fillMaxSize().background(
            Brush.verticalGradient(
                listOf(
                    Color(0xCC070B14),
                    Color(0xB80A1424),
                    Color(0xD1070B14)
                )
            )
        )
    )
}
