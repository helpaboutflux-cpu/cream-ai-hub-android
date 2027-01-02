package com.cream.aihub

import android.graphics.Color
import android.graphics.drawable.Drawable
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.LayerDrawable
import android.view.Gravity
import android.view.animation.Interpolator
import android.view.animation.PathInterpolator

/**
 * v2.6.0 Liquid Glass — Relay 와 같은 결의 반투명 유리 표면을 코드로 만든다.
 *
 *  · layered frosted translucency : 위->아래로 아주 미세하게 짙어지는 3단 그라데이션 (알파 58~82%)
 *  · luminous hairline            : 가장자리 1px, 가운데가 가장 밝고 좌우로 사라지는 발광 라인
 *  · ambient depth                : 호출부에서 elevation 으로 은은한 그림자를 얹는다
 *  · silky motion                 : 긴 감속 cubic-bezier(0.22, 1, 0.36, 1)
 *
 * API 31+ 에서는 실제 RenderEffect 블러(뒷배경 흐림)를 함께 쓰고, 그 아래 API 에서는
 * 알파가 조금 더 진한 반투명 유리로 자연스럽게 대체된다(MainActivity 쪽 처리).
 */
object GlassKit {
    const val EDGE_NONE = 0
    const val EDGE_TOP = 1
    const val EDGE_BOTTOM = 2
    const val EDGE_BOTH = 3

    /** 긴 감속 곡선 — cubic-bezier(0.22, 1, 0.36, 1). */
    fun ease(): Interpolator = PathInterpolator(0.22f, 1f, 0.36f, 1f)

    fun withAlpha(color: Int, alpha: Float): Int {
        val a = (alpha.coerceIn(0f, 1f) * 255f + 0.5f).toInt()
        return Color.argb(a, Color.red(color), Color.green(color), Color.blue(color))
    }

    fun mix(base: Int, target: Int, amount: Float): Int {
        val a = amount.coerceIn(0f, 1f)
        val r = (Color.red(target) * a + Color.red(base) * (1f - a) + 0.5f).toInt()
        val g = (Color.green(target) * a + Color.green(base) * (1f - a) + 0.5f).toInt()
        val b = (Color.blue(target) * a + Color.blue(base) * (1f - a) + 0.5f).toInt()
        return Color.rgb(r, g, b)
    }

    /** 가운데가 밝고 좌우로 사라지는 1px 발광 라인. */
    private fun glowLine(color: Int): Drawable {
        val g = GradientDrawable(
            GradientDrawable.Orientation.LEFT_RIGHT,
            intArrayOf(withAlpha(color, 0f), color, withAlpha(color, 0f))
        )
        g.shape = GradientDrawable.RECTANGLE
        return g
    }

    /**
     * 액체유리 바(툴바·하단 내비·주소 캡슐 등).
     *
     * @param base      테마 기준색 (다크는 어두운 색, 라이트는 흰색 계열)
     * @param dark      다크 테마 여부
     * @param edge      EDGE_TOP / EDGE_BOTTOM / EDGE_BOTH / EDGE_NONE
     * @param radiusPx  모서리 반경(px), 0 이면 각진 바
     * @param hairline  헤어라인 색
     * @param linePx    헤어라인 두께(px) — 보통 1px
     * @param strokePx  전체 테두리 두께(px), 0 이면 없음
     */
    fun glassBar(
        base: Int,
        dark: Boolean,
        edge: Int = EDGE_BOTH,
        radiusPx: Float = 0f,
        hairline: Int = if (dark) Color.WHITE else Color.WHITE,
        linePx: Int = 1,
        strokePx: Int = 0,
        alphaBoost: Float = 0f
    ): Drawable {
        val topTint = if (dark) mix(base, Color.WHITE, 0.09f) else mix(base, Color.WHITE, 0.40f)
        val bottomTint = if (dark) mix(base, Color.BLACK, 0.22f) else mix(base, Color.parseColor("#DDE3EC"), 0.16f)
        // gradient stops: 위(밝고 살짝 더 투명) -> 가운데 -> 아래(짙고 살짝 더 불투명)
        val up = if (dark) 0.56f else 0.60f
        val mid = if (dark) 0.70f else 0.70f
        val down = if (dark) 0.82f else 0.80f
        val aTop = (up + alphaBoost).coerceAtMost(0.96f)
        val aMid = (mid + alphaBoost).coerceAtMost(0.96f)
        val aBottom = (down + alphaBoost).coerceAtMost(0.96f)

        val body = GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            intArrayOf(
                withAlpha(topTint, aTop),
                withAlpha(base, aMid),
                withAlpha(bottomTint, aBottom)
            )
        )
        body.shape = GradientDrawable.RECTANGLE
        if (radiusPx > 0f) body.cornerRadius = radiusPx
        if (strokePx > 0) {
            body.setStroke(strokePx, withAlpha(hairline, if (dark) 0.20f else 0.55f))
        }

        val layers = ArrayList<Drawable>()
        val gravities = ArrayList<Int>()
        layers.add(body); gravities.add(-1)
        val glow = if (dark) 0.30f else 0.95f
        if (edge and EDGE_TOP != 0) {
            layers.add(glowLine(withAlpha(hairline, glow))); gravities.add(Gravity.TOP)
        }
        if (edge and EDGE_BOTTOM != 0) {
            layers.add(glowLine(withAlpha(hairline, if (dark) 0.16f else 0.35f))); gravities.add(Gravity.BOTTOM)
        }
        if (layers.size == 1) return body
        val ld = LayerDrawable(layers.toTypedArray())
        for (i in 1 until layers.size) {
            ld.setLayerGravity(i, gravities[i])
            ld.setLayerHeight(i, linePx.coerceAtLeast(1))
            ld.setLayerInsetLeft(i, radiusPx.toInt())
            ld.setLayerInsetRight(i, radiusPx.toInt())
        }
        return ld
    }

    /** 유리 카드: 3단 그라데이션 + 1px 유리 테두리. */
    fun glassCard(
        base: Int,
        dark: Boolean,
        radiusPx: Float,
        stroke: Int,
        strokePx: Int,
        alpha: Float = if (dark) 0.72f else 0.72f
    ): GradientDrawable = glassCardRadii(
        base, dark,
        floatArrayOf(radiusPx, radiusPx, radiusPx, radiusPx, radiusPx, radiusPx, radiusPx, radiusPx),
        stroke, strokePx, alpha
    )

    /** 라운드 반지름을 모서리별로 지정하는 유리 카드(바텀시트용: 상단만 라운드). */
    fun glassCardRadii(
        base: Int,
        dark: Boolean,
        radiiPx: FloatArray,
        stroke: Int,
        strokePx: Int,
        alpha: Float = if (dark) 0.72f else 0.72f
    ): GradientDrawable {
        val top = if (dark) mix(base, Color.WHITE, 0.08f) else mix(base, Color.WHITE, 0.30f)
        val bottom = if (dark) mix(base, Color.BLACK, 0.16f) else mix(base, Color.parseColor("#E2E8F0"), 0.10f)
        return GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            intArrayOf(
                withAlpha(top, (alpha + 0.06f).coerceAtMost(0.96f)),
                withAlpha(base, alpha),
                withAlpha(bottom, (alpha + 0.04f).coerceAtMost(0.96f))
            )
        ).apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadii = radiiPx
            if (strokePx > 0) setStroke(strokePx, stroke)
        }
    }

    /** 유리 알약 (버튼·칩) — 은은한 그라데이션 + 테두리. */
    fun glassPill(
        base: Int,
        dark: Boolean,
        radiusPx: Float,
        stroke: Int? = null,
        strokePx: Int = 1,
        alpha: Float = if (dark) 0.78f else 0.82f,
        alphaBoost: Float = 0f
    ): GradientDrawable {
        val top = if (dark) mix(base, Color.WHITE, 0.10f) else mix(base, Color.WHITE, 0.40f)
        val bottom = if (dark) mix(base, Color.BLACK, 0.18f) else mix(base, Color.parseColor("#E2E8F0"), 0.14f)
        return GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            intArrayOf(
                withAlpha(top, (alpha + alphaBoost).coerceAtMost(0.97f)),
                withAlpha(bottom, (alpha + alphaBoost).coerceAtMost(0.97f))
            )
        ).apply {
            shape = GradientDrawable.RECTANGLE
            cornerRadius = radiusPx
            if (stroke != null) setStroke(strokePx, stroke)
        }
    }
}
