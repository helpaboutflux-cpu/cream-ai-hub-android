package io.lk.relay.core

/**
 * Geometry for the translucent edge-handle grab pills shown in the lower left /
 * right corners of the screen. Kept pure so the bounds are unit tested:
 * handles stay inside the screen, above the system navigation bar, and clear of
 * the bottom-center Circle to Search zone.
 */
object EdgeHandleGeometry {
    enum class Side(val wire: String, val label: String) {
        LEFT("left", "왼쪽"),
        RIGHT("right", "오른쪽"),
        BOTH("both", "양쪽");

        companion object {
            fun fromWire(v: String?): Side = entries.firstOrNull { it.wire == v } ?: BOTH
        }
    }

    data class HandleSpec(
        val side: Side = Side.BOTH,
        val heightDp: Float = 96f,
        val opacity: Float = 0.55f,
        val widthDp: Float = 14f,
        val edgeMarginDp: Float = 2f,
        val bottomGapDp: Float = 40f
    )

    data class HandleRect(
        val side: Side,
        val xDp: Float,
        val yDp: Float,
        val wDp: Float,
        val hDp: Float
    )

    const val MIN_HEIGHT_DP = 64f
    const val MAX_HEIGHT_DP = 200f
    const val MIN_OPACITY = 0.15f
    const val MAX_OPACITY = 0.75f
    const val DEFAULT_OPACITY = 0.55f

    /** Bottom-center Circle to Search zone: middle 40% of the width, lowest ~56dp. */
    const val CENTER_ZONE_START_FRACTION = 0.30f
    const val CENTER_ZONE_END_FRACTION = 0.70f

    fun clamp(spec: HandleSpec): HandleSpec = spec.copy(
        heightDp = spec.heightDp.coerceIn(MIN_HEIGHT_DP, MAX_HEIGHT_DP),
        opacity = spec.opacity.coerceIn(MIN_OPACITY, MAX_OPACITY)
    )

    /**
     * Rectangles for the visible sides, in dp.
     * The pill is anchored just above the system bar (`bottomInsetDp`) with a small gap
     * so it never collides with the gesture handle or the bottom-center search zone.
     */
    fun rects(spec: HandleSpec, screenWidthDp: Float, screenHeightDp: Float, bottomInsetDp: Float): List<HandleRect> {
        val s = clamp(spec)
        if (screenWidthDp <= 0f || screenHeightDp <= 0f) return emptyList()
        val w = s.widthDp.coerceAtMost(screenWidthDp / 3f)
        val h = s.heightDp.coerceIn(MIN_HEIGHT_DP, (screenHeightDp * 0.45f).coerceAtLeast(MIN_HEIGHT_DP))
        val bottom = (screenHeightDp - bottomInsetDp - s.bottomGapDp).coerceAtLeast(0f)
        val top = (bottom - h).coerceAtLeast(0f)
        val leftX = s.edgeMarginDp.coerceIn(0f, screenWidthDp)
        val rightX = (screenWidthDp - s.edgeMarginDp - w).coerceAtLeast(0f)
        return when (s.side) {
            Side.LEFT -> listOf(HandleRect(Side.LEFT, leftX, top, w, bottom - top))
            Side.RIGHT -> listOf(HandleRect(Side.RIGHT, rightX, top, w, bottom - top))
            Side.BOTH -> listOf(
                HandleRect(Side.LEFT, leftX, top, w, bottom - top),
                HandleRect(Side.RIGHT, rightX, top, w, bottom - top)
            )
        }
    }

    /** Handle sits inside the screen bounds. */
    fun isWithin(rect: HandleRect, screenWidthDp: Float, screenHeightDp: Float): Boolean =
        rect.xDp >= 0f && rect.yDp >= 0f && rect.wDp > 0f && rect.hDp > 0f &&
            rect.xDp + rect.wDp <= screenWidthDp + 0.01f && rect.yDp + rect.hDp <= screenHeightDp + 0.01f

    /** True when the rect intrudes on the bottom-center Circle to Search zone. */
    fun overlapsBottomCenter(rect: HandleRect, screenWidthDp: Float, screenHeightDp: Float): Boolean {
        val zoneLeft = screenWidthDp * CENTER_ZONE_START_FRACTION
        val zoneRight = screenWidthDp * CENTER_ZONE_END_FRACTION
        val zoneTop = screenHeightDp - 56f
        val overlapsX = rect.xDp < zoneRight && rect.xDp + rect.wDp > zoneLeft
        val overlapsY = rect.yDp + rect.hDp > zoneTop
        return overlapsX && overlapsY
    }

    /**
     * Swipe detection on a handle: moving up by [thresholdDp] (and, for side pills,
     * drifting inward toward the screen center) triggers quick send.
     */
    fun swipeTriggered(
        side: Side,
        downXDp: Float,
        downYDp: Float,
        upXDp: Float,
        upYDp: Float,
        thresholdDp: Float = 22f
    ): Boolean {
        val dy = upYDp - downYDp
        if (dy > -thresholdDp) return false
        val dx = upXDp - downXDp
        // A mostly-horizontal drag is a different gesture; only accept a clean upward swipe.
        if (kotlin.math.abs(dx) > thresholdDp * 2f) return false
        return when (side) {
            Side.LEFT -> dx >= -thresholdDp * 0.6f
            Side.RIGHT -> dx <= thresholdDp * 0.6f
            Side.BOTH -> true
        }
    }

    /** Overlay alpha for the pill at rest. */
    fun restAlpha(spec: HandleSpec): Float = clamp(spec).opacity
}
