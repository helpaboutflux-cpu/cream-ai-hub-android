package io.lk.relay.core

/**
 * Motion math for the signature Relay Wave, kept pure for unit tests.
 *
 * Outgoing: a luminous glass wave blooms from the tap point, accelerates, and
 * dissolves outward off the *top* edge (rise is negative).
 * Incoming: a matching wave washes softly downward / inward as the card lands.
 *
 * `progress` is linear 0..1; the spec applies a long graceful deceleration:
 * cubic-bezier(0.22, 1, 0.36, 1) approximated by 1 - (1 - t)^3.2.
 */
object WaveSpec {
    data class WavePoint(
        val radius: Float,      // current front radius (px)
        val alpha: Float,       // 0..1 opacity of the wave front
        val rise: Float,        // vertical travel (px), negative = upward
        val ringWidth: Float,   // stroke width (px)
        val coreScale: Float    // 0..1 bloom core halo scale
    )

    fun easeOutSoft(t: Float): Float {
        val c = t.coerceIn(0f, 1f)
        return 1f - Math.pow((1f - c).toDouble(), 3.2).toFloat()
    }

    fun outgoing(progress: Float, maxRadius: Float, travel: Float): WavePoint {
        val t = progress.coerceIn(0f, 1f)
        val e = easeOutSoft(t)
        val radius = 6f + maxRadius * (0.25f * t + 0.75f * e)
        val alpha = if (t < 0.12f) t / 0.12f else Math.pow((1f - t).toDouble(), 1.5).toFloat()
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
        val alpha = if (t < 0.1f) t / 0.1f else Math.pow((1f - t).toDouble(), 1.3).toFloat()
        return WavePoint(
            radius = radius,
            alpha = alpha.coerceIn(0f, 1f),
            rise = travel * e,             // downward wash
            ringWidth = 5f - 3.8f * t,
            coreScale = if (t < 0.15f) t / 0.15f else 1f - (t - 0.15f) / 0.85f
        )
    }

    /** Outgoing duration ms / incoming duration ms (long graceful deceleration). */
    const val OUTGOING_MS = 1050
    const val INCOMING_MS = 900

    /** Assume a device can vibrate: one crisp tick per phase. */
    const val HAPTIC_LAUNCH = 12
    const val HAPTIC_LAND = 8
}
