package com.cream.aihub

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.Shader
import android.view.View
import android.view.animation.LinearInterpolator
import kotlin.math.pow

/**
 * Relay 시그니처 "빛나는 유리 파동" 수식 (Relay 앱 WaveSpec 과 같은 곡선).
 *  · outgoing : 탭한 지점에서 둥근 파동이 퍼져 위쪽 화면 밖으로 빠르게 솟아 사라진다.
 *  · incoming : 받은 항목이 도착할 때 화면 위에서 아래로 부드럽게 씻겨 내려온다.
 * progress 는 0..1 선형, 긴 감속(cubic-bezier(0.22, 1, 0.36, 1) 근사 1-(1-t)^3.2).
 */
object RelayWaveMath {
    data class WavePoint(
        val radius: Float,
        val alpha: Float,
        val rise: Float,
        val ringWidth: Float,
        val coreScale: Float
    )

    fun easeOutSoft(t: Float): Float {
        val c = t.coerceIn(0f, 1f)
        return 1f - (1f - c).toDouble().pow(3.2).toFloat()
    }

    fun outgoing(progress: Float, maxRadius: Float, travel: Float): WavePoint {
        val t = progress.coerceIn(0f, 1f)
        val e = easeOutSoft(t)
        val radius = 6f + maxRadius * (0.25f * t + 0.75f * e)
        val alpha = if (t < 0.12f) t / 0.12f else (1f - t).toDouble().pow(1.5).toFloat()
        return WavePoint(
            radius = radius,
            alpha = alpha.coerceIn(0f, 1f),
            rise = -travel * e,
            ringWidth = 7f - 5.6f * t,
            coreScale = if (t < 0.2f) t / 0.2f else 1f - (t - 0.2f) / 0.8f
        )
    }

    fun incoming(progress: Float, maxRadius: Float, travel: Float): WavePoint {
        val t = progress.coerceIn(0f, 1f)
        val e = easeOutSoft(t)
        val radius = maxRadius * (0.35f + 0.65f * e)
        val alpha = if (t < 0.1f) t / 0.1f else (1f - t).toDouble().pow(1.3).toFloat()
        return WavePoint(
            radius = radius,
            alpha = alpha.coerceIn(0f, 1f),
            rise = travel * e,
            ringWidth = 5f - 3.8f * t,
            coreScale = if (t < 0.15f) t / 0.15f else 1f - (t - 0.15f) / 0.85f
        )
    }

    const val OUTGOING_MS = 1050L
    const val INCOMING_MS = 900L
}

/**
 * 화면 전체를 덮는 글래스 파동 오버레이. 터치를 가로채지 않는다.
 */
class RelayWaveView(context: Context) : View(context) {
    companion object {
        const val MODE_OUTGOING = 0
        const val MODE_INCOMING = 1
    }

    private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
    private val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
    private val edgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }

    private var animator: ValueAnimator? = null
    private var progress = 0f
    private var mode = MODE_OUTGOING
    private var anchorX = 0f
    private var anchorY = 0f
    private var tint = Color.WHITE
    private var maxRadius = 400f
    private var travel = 400f
    private val density = resources.displayMetrics.density

    init {
        isClickable = false
        isFocusable = false
        setWillNotDraw(false)
    }

    fun isPlaying(): Boolean = animator?.isRunning == true

    fun playOutgoing(ax: Float, ay: Float, color: Int, onEnd: (() -> Unit)? = null) {
        mode = MODE_OUTGOING
        anchorX = ax
        anchorY = ay
        tint = color
        val minSide = minOf(width.coerceAtLeast(1), height.coerceAtLeast(1)).toFloat()
        maxRadius = minSide * 0.42f
        travel = ay + 48f * density
        start(RelayWaveMath.OUTGOING_MS, onEnd)
    }

    fun playIncoming(color: Int, onEnd: (() -> Unit)? = null) {
        mode = MODE_INCOMING
        anchorX = width / 2f
        anchorY = -height * 0.06f
        tint = color
        maxRadius = width.coerceAtLeast(1) * 0.62f
        travel = height * 0.55f
        start(RelayWaveMath.INCOMING_MS, onEnd)
    }

    private fun start(durationMs: Long, onEnd: (() -> Unit)?) {
        animator?.cancel()
        progress = 0f
        invalidate()
        val a = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = durationMs
            interpolator = LinearInterpolator()
            addUpdateListener {
                progress = it.animatedValue as Float
                invalidate()
            }
            addListener(object : AnimatorListenerAdapter() {
                private var cancelled = false
                override fun onAnimationCancel(animation: Animator) {
                    cancelled = true
                }

                override fun onAnimationEnd(animation: Animator) {
                    progress = 1f
                    invalidate()
                    animator = null
                    if (!cancelled) onEnd?.invoke()
                }
            })
        }
        animator = a
        a.start()
    }

    fun cancelPlayback() {
        animator?.cancel()
        animator = null
        progress = 1f
        invalidate()
    }

    override fun onDetachedFromWindow() {
        animator?.cancel()
        animator = null
        super.onDetachedFromWindow()
    }

    private fun withAlpha(color: Int, alpha: Float): Int {
        val a = (alpha.coerceIn(0f, 1f) * 255f + 0.5f).toInt()
        return Color.argb(a, Color.red(color), Color.green(color), Color.blue(color))
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (progress <= 0f || progress >= 1f) return
        if (width <= 0 || height <= 0) return
        val w = if (mode == MODE_OUTGOING) {
            RelayWaveMath.outgoing(progress, maxRadius, travel)
        } else {
            RelayWaveMath.incoming(progress, maxRadius, travel)
        }
        val a = w.alpha
        if (a <= 0.001f) return

        if (mode == MODE_OUTGOING) {
            val cx = anchorX
            val cy = anchorY + w.rise
            // 부드러운 빛무리
            fillPaint.shader = RadialGradient(
                cx, cy, w.radius * 1.3f + 1f,
                intArrayOf(withAlpha(tint, 0.42f * a), withAlpha(tint, 0.14f * a), withAlpha(tint, 0f)),
                floatArrayOf(0f, 0.55f, 1f),
                Shader.TileMode.CLAMP
            )
            canvas.drawCircle(cx, cy, w.radius * 1.3f + 1f, fillPaint)
            fillPaint.shader = null
            // 메인 유리 링
            strokePaint.color = withAlpha(tint, 0.85f * a)
            strokePaint.strokeWidth = w.ringWidth * density
            canvas.drawCircle(cx, cy, w.radius, strokePaint)
            // 안쪽 얇은 링
            strokePaint.color = withAlpha(tint, 0.32f * a)
            strokePaint.strokeWidth = 1.4f * density
            canvas.drawCircle(cx, cy, w.radius * 0.68f, strokePaint)
            // 중심 코어 블룸
            if (w.coreScale > 0.01f) {
                val coreR = 34f * density * maxOf(0.25f, w.coreScale)
                fillPaint.shader = RadialGradient(
                    cx, cy, coreR + 1f,
                    intArrayOf(withAlpha(tint, 0.75f * a * w.coreScale), withAlpha(tint, 0f)),
                    floatArrayOf(0f, 1f),
                    Shader.TileMode.CLAMP
                )
                canvas.drawCircle(cx, cy, coreR + 1f, fillPaint)
                fillPaint.shader = null
            }
        } else {
            val cx = anchorX
            val cy = anchorY + w.rise
            val washR = w.radius * 1.6f + 1f
            fillPaint.shader = RadialGradient(
                cx, cy, washR,
                intArrayOf(withAlpha(tint, 0.30f * a), withAlpha(tint, 0.10f * a), withAlpha(tint, 0f)),
                floatArrayOf(0f, 0.6f, 1f),
                Shader.TileMode.CLAMP
            )
            canvas.drawCircle(cx, cy, washR, fillPaint)
            fillPaint.shader = null
            strokePaint.color = withAlpha(tint, 0.55f * a)
            strokePaint.strokeWidth = w.ringWidth * density
            canvas.drawCircle(cx, cy, w.radius, strokePaint)
            // 화면 위쪽 유리 하이라이트 라인
            val glint = withAlpha(tint, 0.7f * a)
            edgePaint.shader = LinearGradient(
                0f, 0f, width.toFloat(), 0f,
                intArrayOf(withAlpha(tint, 0f), glint, withAlpha(tint, 0f)),
                floatArrayOf(0f, 0.5f, 1f),
                Shader.TileMode.CLAMP
            )
            canvas.drawRect(0f, 0f, width.toFloat(), 2.2f * density, edgePaint)
            edgePaint.shader = null
        }
    }
}
