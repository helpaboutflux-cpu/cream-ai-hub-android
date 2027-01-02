package io.lk.relay.ui

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.onSizeChanged
import io.lk.relay.core.WaveSpec
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

enum class WaveMode { OUTGOING, INCOMING }

/**
 * Drives the signature Relay Wave animation with a single progress value.
 * The motion curves themselves live in [WaveSpec] (unit tested).
 */
class RelayWaveState {
    var active by mutableStateOf(false)
        internal set
    var progress by mutableFloatStateOf(0f)
        internal set
    var origin by mutableStateOf(Offset.Zero)
        internal set
    var mode by mutableStateOf(WaveMode.OUTGOING)
        internal set
    internal var job: Job? = null
    internal var size by mutableStateOf(Size.Zero)

    /** Outgoing wave: blooms from [at], accelerates, dissolves upward off the top edge. */
    fun send(scope: CoroutineScope, at: Offset, onStart: () -> Unit = {}) = launch(scope, WaveMode.OUTGOING, at, onStart)

    /** Incoming wave: washes softly downward as the card lands. */
    fun receive(scope: CoroutineScope, at: Offset, onStart: () -> Unit = {}) = launch(scope, WaveMode.INCOMING, at, onStart)

    private fun launch(scope: CoroutineScope, m: WaveMode, at: Offset, onStart: () -> Unit) {
        job?.cancel()
        mode = m
        origin = at
        active = true
        progress = 0f
        onStart()
        val duration = if (m == WaveMode.OUTGOING) WaveSpec.OUTGOING_MS else WaveSpec.INCOMING_MS
        job = scope.launch {
            val a = Animatable(0f)
            a.animateTo(1f, tween(durationMillis = duration, easing = LinearEasing)) { progress = value }
            active = false
        }
    }
}

@Composable
fun rememberRelayWave(): RelayWaveState = remember { RelayWaveState() }

/** Full-area canvas drawing the active wave (draws nothing when idle). */
@Composable
fun RelayWaveCanvas(state: RelayWaveState, modifier: Modifier = Modifier) {
    Canvas(modifier.onSizeChanged { state.size = Size(it.width.toFloat(), it.height.toFloat()) }) {
        if (!state.active) return@Canvas
        val w = size.width
        val h = size.height
        if (w <= 0f || h <= 0f) return@Canvas
        val maxR = maxOf(w, h) * 0.92f
        if (state.mode == WaveMode.OUTGOING) {
            val travel = state.origin.y + maxR * 0.6f
            val p = WaveSpec.outgoing(state.progress, maxR, travel)
            val c = Offset(state.origin.x, state.origin.y + p.rise)
            drawBloomCore(c, p.coreScale, p.alpha)
            drawSoftFront(c, p.radius, p.alpha)
            drawWaveRing(c, p.radius, p.alpha, p.ringWidth, phase = state.progress * 9f)
            drawWaveRing(c, p.radius * 0.78f, p.alpha * 0.58f, p.ringWidth * 0.78f, phase = state.progress * 7f + 1.3f)
            drawWaveRing(c, p.radius * 0.56f, p.alpha * 0.32f, p.ringWidth * 0.58f, phase = state.progress * 5f + 2.6f)
        } else {
            val travel = state.origin.y * 0.72f + 120f
            val p = WaveSpec.incoming(state.progress, maxR * 0.7f, travel)
            val c = Offset(state.origin.x, state.origin.y + p.rise * 0.35f)
            // Soft wash pouring down from the top as the card lands.
            val washBottom = (p.rise + 260f).coerceAtMost(h)
            if (washBottom > 0f) {
                drawRect(
                    brush = Brush.verticalGradient(
                        colors = listOf(Color(0x5538E1D6).copy(alpha = 0.32f * p.alpha), Color(0x20CFF7FF).copy(alpha = 0.16f * p.alpha), Color.Transparent),
                        startY = 0f,
                        endY = washBottom
                    ),
                    topLeft = Offset.Zero,
                    size = Size(w, washBottom)
                )
            }
            drawBloomCore(c, p.coreScale, p.alpha)
            drawSoftFront(c, p.radius, p.alpha * 0.8f)
            drawWaveRing(c, p.radius, p.alpha, p.ringWidth, phase = -state.progress * 8f)
            drawWaveRing(c, p.radius * 0.8f, p.alpha * 0.55f, p.ringWidth * 0.76f, phase = -state.progress * 6f + 1.7f)
        }
    }
}

private fun DrawScope.drawBloomCore(c: Offset, scale: Float, alpha: Float) {
    if (scale <= 0f || alpha <= 0f) return
    val r = 78f * scale
    drawCircle(
        brush = Brush.radialGradient(
            colors = listOf(Color(0xFFEAFBFF).copy(alpha = 0.85f * alpha), Color(0xFF38E1D6).copy(alpha = 0.42f * alpha), Color.Transparent),
            center = c,
            radius = r
        ),
        radius = r,
        center = c
    )
}

private fun DrawScope.drawSoftFront(c: Offset, radius: Float, alpha: Float) {
    if (radius <= 0f || alpha <= 0f) return
    // Broad, very soft translucent body behind the ring front.
    drawCircle(
        brush = Brush.radialGradient(
            colors = listOf(
                Color.Transparent,
                Color(0x22BFF6FF).copy(alpha = 0.14f * alpha),
                Color(0x5538E1D6).copy(alpha = 0.20f * alpha),
                Color.Transparent
            ),
            center = c,
            radius = radius * 1.08f
        ),
        radius = radius * 1.08f,
        center = c
    )
}

/** A wavy glass ring: luminous aqua stroke with a soft outer glow. */
private fun DrawScope.drawWaveRing(c: Offset, radius: Float, alpha: Float, ringWidth: Float, phase: Float) {
    if (radius <= 1f || alpha <= 0.01f) return
    val path = Path()
    val steps = 96
    for (i in 0..steps) {
        val t = i / steps.toFloat()
        val ang = t * 2.0 * PI
        // Wavy ripple rides the front and settles as it expands.
        val ripple = 1f + 0.030f * sin(6.0 * ang + phase) * (1f - 0.55f * alpha)
        val r = radius * ripple
        val x = c.x + (cos(ang) * r).toFloat()
        val y = c.y + (sin(ang) * r).toFloat()
        if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
    }
    path.close()
    // Outer glow
    drawPath(
        path,
        brush = Brush.sweepGradient(
            colors = listOf(
                Color(0xFF38E1D6).copy(alpha = 0.35f * alpha),
                Color(0xFFEAFBFF).copy(alpha = 0.55f * alpha),
                Color(0xFF57C7F2).copy(alpha = 0.35f * alpha),
                Color(0xFF38E1D6).copy(alpha = 0.35f * alpha)
            ),
            center = c
        ),
        style = Stroke(width = ringWidth * 3.2f, cap = androidx.compose.ui.graphics.StrokeCap.Round)
    )
    // Crisp front
    drawPath(
        path,
        brush = Brush.sweepGradient(
            colors = listOf(
                Color(0xFFBFF6FF).copy(alpha = 0.95f * alpha),
                Color(0xFFFFFFFF).copy(alpha = 0.98f * alpha),
                Color(0xFF7FF0E4).copy(alpha = 0.92f * alpha),
                Color(0xFFBFF6FF).copy(alpha = 0.95f * alpha)
            ),
            center = c
        ),
        style = Stroke(width = ringWidth, cap = androidx.compose.ui.graphics.StrokeCap.Round)
    )
}
