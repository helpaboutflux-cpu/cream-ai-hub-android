package com.lkgroup.lkaccount.ui

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Cloud
import androidx.compose.material.icons.outlined.ContentPaste
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Map
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.MusicNote
import androidx.compose.material.icons.outlined.Public
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.RadioButtonChecked
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextFieldColors
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.ui.theme.LkColors

enum class PillTone { Neutral, Gold, Ok, Warn, Err }

data class ToneColors(val bg: Color, val fg: Color, val line: Color)

fun toneColors(tone: PillTone): ToneColors = when (tone) {
    PillTone.Neutral -> ToneColors(LkColors.Surface2, LkColors.Ink3, LkColors.Line)
    PillTone.Gold -> ToneColors(LkColors.GoldSoft, LkColors.Gold2, LkColors.GoldLine)
    PillTone.Ok -> ToneColors(LkColors.OkSoft, LkColors.Ok, LkColors.Ok.copy(alpha = 0.22f))
    PillTone.Warn -> ToneColors(LkColors.WarnSoft, LkColors.Warn, LkColors.Warn.copy(alpha = 0.25f))
    PillTone.Err -> ToneColors(LkColors.ErrSoft, LkColors.Err, LkColors.Err.copy(alpha = 0.22f))
}

fun pillToneOf(tone: String): PillTone = when (tone) {
    "ok" -> PillTone.Ok
    "warn" -> PillTone.Warn
    "err" -> PillTone.Err
    "gold" -> PillTone.Gold
    else -> PillTone.Neutral
}

/** 서비스 아이콘 키 → 실제 아이콘 벡터. */
fun serviceIcon(key: String): ImageVector = when (key) {
    "music" -> Icons.Outlined.MusicNote
    "browser" -> Icons.Outlined.Public
    "store" -> Icons.Outlined.ShoppingBag
    "cloud" -> Icons.Outlined.Cloud
    "kite" -> Icons.Outlined.Edit
    "book" -> Icons.Outlined.MenuBook
    "arena" -> Icons.Outlined.RadioButtonChecked
    "map" -> Icons.Outlined.Map
    "shield" -> Icons.Outlined.Shield
    "qr" -> Icons.Outlined.QrCodeScanner
    "paste" -> Icons.Outlined.ContentPaste
    "sync" -> Icons.Outlined.Sync
    "info" -> Icons.Outlined.Info
    else -> Icons.Outlined.Info
}

fun openUrl(context: Context, url: String): Boolean = try {
    val i = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(i)
    true
} catch (e: Exception) {
    false
}

@Composable
fun LkWordmark(size: TextUnit = 20.sp, color: Color = LkColors.Ink) {
    Text(
        text = "LK 계정",
        color = color,
        fontWeight = FontWeight.ExtraBold,
        fontSize = size,
        letterSpacing = (-0.02f * size.value).sp,
        lineHeight = (size.value * 1.15f).sp
    )
}

@Composable
fun LkCard(
    modifier: Modifier = Modifier,
    padding: Dp = 18.dp,
    color: Color = LkColors.Surface,
    borderColor: Color = LkColors.Line,
    content: @Composable ColumnScope.() -> Unit
) {
    val shape = RoundedCornerShape(18.dp)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(color)
            .border(1.dp, borderColor, shape)
            .padding(padding),
        content = content
    )
}

@Composable
fun LkPill(
    text: String,
    tone: PillTone = PillTone.Neutral,
    icon: ImageVector? = null,
    modifier: Modifier = Modifier
) {
    val c = toneColors(tone)
    val shape = RoundedCornerShape(50)
    Row(
        modifier = modifier
            .clip(shape)
            .background(c.bg)
            .border(1.dp, c.line, shape)
            .padding(horizontal = 10.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, tint = c.fg, modifier = Modifier.size(13.dp))
            Spacer(Modifier.width(4.dp))
        }
        Text(text, color = c.fg, fontSize = 11.5.sp, fontWeight = FontWeight.Bold, lineHeight = 14.sp)
    }
}

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    icon: ImageVector? = null
) {
    Button(
        onClick = onClick,
        enabled = enabled && !loading,
        modifier = modifier.fillMaxWidth().height(52.dp),
        shape = RoundedCornerShape(14.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = LkColors.Ink,
            contentColor = Color.White,
            disabledContainerColor = LkColors.Line2,
            disabledContentColor = LkColors.Muted
        ),
        contentPadding = PaddingValues(horizontal = 18.dp)
    ) {
        if (loading) {
            CircularProgressIndicator(
                color = Color.White,
                strokeWidth = 2.dp,
                modifier = Modifier.size(18.dp)
            )
            Spacer(Modifier.width(10.dp))
        } else if (icon != null) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
        }
        Text(text, fontSize = 15.sp, fontWeight = FontWeight.Bold, letterSpacing = (-0.1).sp)
    }
}

@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    loading: Boolean = false,
    icon: ImageVector? = null,
    contentColor: Color = LkColors.Ink
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled && !loading,
        modifier = modifier.fillMaxWidth().height(50.dp),
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, LkColors.Line2),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = LkColors.Surface,
            contentColor = contentColor,
            disabledContentColor = LkColors.Muted
        ),
        contentPadding = PaddingValues(horizontal = 16.dp)
    ) {
        if (loading) {
            CircularProgressIndicator(color = LkColors.Ink, strokeWidth = 2.dp, modifier = Modifier.size(16.dp))
            Spacer(Modifier.width(8.dp))
        } else if (icon != null) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
        }
        Text(text, fontSize = 14.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun SmallLineButton(
    text: String,
    onClick: () -> Unit,
    enabled: Boolean = true,
    contentColor: Color = LkColors.Ink
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        modifier = Modifier.height(34.dp),
        shape = RoundedCornerShape(10.dp),
        border = BorderStroke(1.dp, LkColors.Line2),
        colors = ButtonDefaults.outlinedButtonColors(
            containerColor = LkColors.Surface,
            contentColor = contentColor,
            disabledContentColor = LkColors.Muted
        ),
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 0.dp)
    ) {
        Text(text, fontSize = 12.sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun TextAction(
    text: String,
    onClick: () -> Unit,
    enabled: Boolean = true,
    color: Color = LkColors.Ink,
    modifier: Modifier = Modifier
) {
    Text(
        text = text,
        color = if (enabled) color else LkColors.Muted,
        fontSize = 13.sp,
        fontWeight = FontWeight.SemiBold,
        modifier = modifier
            .clip(RoundedCornerShape(8.dp))
            .clickable(enabled = enabled, onClick = onClick)
            .padding(horizontal = 8.dp, vertical = 8.dp)
    )
}

@Composable
fun InlineNotice(
    text: String,
    tone: PillTone = PillTone.Neutral,
    icon: ImageVector? = Icons.Outlined.Info,
    title: String? = null,
    modifier: Modifier = Modifier,
    action: (@Composable () -> Unit)? = null
) {
    val c = toneColors(tone)
    val shape = RoundedCornerShape(14.dp)
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(c.bg)
            .border(1.dp, c.line, shape)
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.Top
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, tint = c.fg, modifier = Modifier.padding(top = 1.dp).size(18.dp))
            Spacer(Modifier.width(10.dp))
        }
        Column(Modifier.weight(1f)) {
            if (!title.isNullOrBlank()) {
                Text(title, color = c.fg, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
                Spacer(Modifier.height(2.dp))
            }
            Text(text, color = LkColors.Ink2, fontSize = 12.5.sp, lineHeight = 18.sp)
            if (action != null) {
                Spacer(Modifier.height(6.dp))
                action()
            }
        }
    }
}

@Composable
fun InlineConfirm(
    question: String,
    confirmLabel: String,
    onConfirm: () -> Unit,
    onCancel: () -> Unit,
    modifier: Modifier = Modifier,
    cancelLabel: String = "취소",
    tone: PillTone = PillTone.Err,
    busy: Boolean = false
) {
    val shape = RoundedCornerShape(14.dp)
    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(LkColors.Surface2)
            .border(1.dp, LkColors.Line, shape)
            .padding(14.dp)
    ) {
        Text(question, color = LkColors.Ink2, fontSize = 13.sp, lineHeight = 19.sp)
        Spacer(Modifier.height(10.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End, verticalAlignment = Alignment.CenterVertically) {
            TextAction(cancelLabel, onCancel, enabled = !busy)
            Spacer(Modifier.width(6.dp))
            val bg = if (tone == PillTone.Err) LkColors.Err else LkColors.Ink
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(10.dp))
                    .background(bg)
                    .clickable(enabled = !busy, onClick = onConfirm)
                    .padding(horizontal = 14.dp, vertical = 9.dp)
            ) {
                Text(
                    text = if (busy) "처리 중…" else confirmLabel,
                    color = Color.White,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@Composable
fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text,
        color = LkColors.Gold2,
        fontSize = 11.5.sp,
        fontWeight = FontWeight.ExtraBold,
        letterSpacing = 0.6.sp,
        modifier = modifier
    )
}

@Composable
fun ScreenTitle(title: String, sub: String? = null, modifier: Modifier = Modifier) {
    Column(modifier) {
        Text(
            text = title,
            color = LkColors.Ink,
            fontSize = 24.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = (-0.7).sp,
            lineHeight = 28.sp
        )
        if (!sub.isNullOrBlank()) {
            Spacer(Modifier.height(5.dp))
            Text(text = sub, color = LkColors.Muted, fontSize = 13.sp, lineHeight = 19.sp)
        }
    }
}

@Composable
fun IconBox(
    icon: ImageVector,
    tint: Color = LkColors.Ink,
    bg: Color = LkColors.Surface2,
    border: Color = LkColors.Line,
    size: Dp = 42.dp,
    iconSize: Dp = 20.dp
) {
    val shape = RoundedCornerShape(13.dp)
    Box(
        modifier = Modifier
            .size(size)
            .clip(shape)
            .background(bg)
            .border(1.dp, border, shape),
        contentAlignment = Alignment.Center
    ) {
        Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(iconSize))
    }
}

@Composable
fun StatusDot(tone: String, modifier: Modifier = Modifier) {
    val color = when (tone) {
        "ok" -> LkColors.Ok
        "warn" -> LkColors.Warn
        "err" -> LkColors.Err
        "gold" -> LkColors.Gold
        else -> LkColors.Muted
    }
    Box(modifier.size(8.dp).clip(CircleShape).background(color))
}

@Composable
fun ScoreRing(score: Int?, size: Dp = 176.dp, stroke: Dp = 12.dp, label: String? = null) {
    val anim by animateFloatAsState(
        targetValue = if (score == null) 0f else (score.coerceIn(0, 100) / 100f),
        animationSpec = tween(durationMillis = 900, easing = FastOutSlowInEasing),
        label = "scoreRing"
    )
    Box(Modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(size)) {
            val sw = stroke.toPx()
            val inset = sw / 2f
            val arcSize = Size(this.size.width - sw, this.size.height - sw)
            val topLeft = Offset(inset, inset)
            drawArc(
                color = LkColors.Line,
                startAngle = 135f,
                sweepAngle = 270f,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = sw, cap = StrokeCap.Round)
            )
            if (score != null && anim > 0.001f) {
                drawArc(
                    color = if (toneOfScore(score) == "err") LkColors.Err else LkColors.Gold,
                    startAngle = 135f,
                    sweepAngle = 270f * anim,
                    useCenter = false,
                    topLeft = topLeft,
                    size = arcSize,
                    style = Stroke(width = sw, cap = StrokeCap.Round)
                )
            }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Row(verticalAlignment = Alignment.Bottom) {
                Text(
                    text = if (score == null) "--" else score.toString(),
                    color = LkColors.Ink,
                    fontSize = 44.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-1.5).sp,
                    lineHeight = 46.sp
                )
                Text(
                    text = " / 100",
                    color = LkColors.Muted,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(bottom = 8.dp)
                )
            }
            if (!label.isNullOrBlank()) {
                Text(label, color = LkColors.Gold2, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
    }
}

private fun toneOfScore(score: Int): String = when {
    score >= 80 -> "ok"
    score >= 55 -> "warn"
    else -> "err"
}

@Composable
fun AccordionItem(
    question: String,
    answer: String,
    expanded: Boolean,
    onToggle: () -> Unit
) {
    val shape = RoundedCornerShape(14.dp)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(LkColors.Surface)
            .border(1.dp, LkColors.Line, shape)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onToggle
            )
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = question,
                color = LkColors.Ink,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                lineHeight = 20.sp,
                modifier = Modifier.weight(1f)
            )
            Spacer(Modifier.width(8.dp))
            Icon(
                imageVector = if (expanded) Icons.Outlined.ExpandLess else Icons.Outlined.ExpandMore,
                contentDescription = null,
                tint = LkColors.Muted,
                modifier = Modifier.size(20.dp)
            )
        }
        AnimatedVisibility(
            visible = expanded,
            enter = expandVertically(animationSpec = tween(220)) + fadeIn(tween(180)),
            exit = shrinkVertically(animationSpec = tween(180)) + fadeOut(tween(120))
        ) {
            Text(
                text = answer,
                color = LkColors.Ink3,
                fontSize = 13.sp,
                lineHeight = 20.sp,
                modifier = Modifier.padding(start = 16.dp, end = 16.dp, bottom = 16.dp)
            )
        }
    }
}

@Composable
fun FieldLabel(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text,
        color = LkColors.Ink2,
        fontSize = 12.5.sp,
        fontWeight = FontWeight.Bold,
        modifier = modifier.padding(bottom = 6.dp)
    )
}

@Composable
fun lkFieldColors(): TextFieldColors = OutlinedTextFieldDefaults.colors(
    focusedBorderColor = LkColors.Ink,
    unfocusedBorderColor = LkColors.Line2,
    disabledBorderColor = LkColors.Line,
    focusedContainerColor = LkColors.Surface,
    unfocusedContainerColor = LkColors.Surface,
    disabledContainerColor = LkColors.Surface2,
    cursorColor = LkColors.Ink,
    focusedTextColor = LkColors.Ink,
    unfocusedTextColor = LkColors.Ink,
    disabledTextColor = LkColors.Muted,
    focusedPlaceholderColor = LkColors.Muted,
    unfocusedPlaceholderColor = LkColors.Muted
)

/** 왼쪽 라벨 / 오른쪽 값 한 줄. */
@Composable
fun KvRow(label: String, value: String, valueTone: Color = LkColors.Ink) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, color = LkColors.Muted, fontSize = 12.5.sp, modifier = Modifier.weight(1f))
        Spacer(Modifier.width(10.dp))
        Text(value, color = valueTone, fontSize = 12.5.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.End)
    }
}

@Composable
fun DividerLine(modifier: Modifier = Modifier) {
    Box(modifier.fillMaxWidth().height(1.dp).background(LkColors.Line))
}

