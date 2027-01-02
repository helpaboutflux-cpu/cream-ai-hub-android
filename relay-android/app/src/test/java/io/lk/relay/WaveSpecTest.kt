package io.lk.relay

import io.lk.relay.core.WaveSpec
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WaveSpecTest {
    @Test
    fun easeOutSoftStartsAtZeroEndsAtOneAndAcceleratesOut() {
        assertEquals(0f, WaveSpec.easeOutSoft(0f), 0.0001f)
        assertEquals(1f, WaveSpec.easeOutSoft(1f), 0.0001f)
        // Long graceful deceleration: most of the distance is covered early.
        assertTrue(WaveSpec.easeOutSoft(0.25f) > 0.5f)
        assertTrue(WaveSpec.easeOutSoft(0.5f) > 0.85f)
        var prev = -1f
        for (i in 0..20) {
            val v = WaveSpec.easeOutSoft(i / 20f)
            assertTrue(v >= prev)
            prev = v
        }
        assertEquals(1f, WaveSpec.easeOutSoft(5f), 0.0001f)
        assertEquals(0f, WaveSpec.easeOutSoft(-1f), 0.0001f)
    }

    @Test
    fun outgoingBloomsAcceleratesUpwardAndDissolves() {
        val maxR = 600f
        val travel = 900f
        val start = WaveSpec.outgoing(0f, maxR, travel)
        val mid = WaveSpec.outgoing(0.5f, maxR, travel)
        val end = WaveSpec.outgoing(1f, maxR, travel)
        assertTrue(start.radius < mid.radius && mid.radius < end.radius)
        assertTrue(start.alpha < 0.05f)
        assertTrue(mid.alpha > 0.2f)
        assertEquals(0f, end.alpha, 0.0001f)
        // upward travel (negative rise) increases with progress
        assertTrue(start.rise == 0f)
        assertTrue(mid.rise < start.rise && end.rise < mid.rise)
        assertTrue(end.rise <= -travel + 0.01f)
        assertTrue(mid.ringWidth < start.ringWidth)
        assertTrue(mid.coreScale in 0f..1f)
    }

    @Test
    fun incomingWashesDownwardInward() {
        val start = WaveSpec.incoming(0f, 500f, 420f)
        val mid = WaveSpec.incoming(0.5f, 500f, 420f)
        val end = WaveSpec.incoming(1f, 500f, 420f)
        assertTrue(start.rise == 0f)
        assertTrue(mid.rise > 0f)
        assertEquals(420f, end.rise, 0.01f)
        assertTrue(start.radius < mid.radius && mid.radius <= end.radius)
        assertEquals(0f, end.alpha, 0.0001f)
        assertTrue(mid.alpha > 0.1f)
    }

    @Test
    fun progressIsClamped() {
        val over = WaveSpec.outgoing(3f, 100f, 100f)
        val end = WaveSpec.outgoing(1f, 100f, 100f)
        assertEquals(end, over)
        val under = WaveSpec.incoming(-2f, 100f, 100f)
        assertEquals(WaveSpec.incoming(0f, 100f, 100f), under)
    }

    @Test
    fun durationsAndHapticsAreSane() {
        assertTrue(WaveSpec.OUTGOING_MS in 700..1500)
        assertTrue(WaveSpec.INCOMING_MS in 600..1200)
        assertTrue(WaveSpec.HAPTIC_LAUNCH > 0 && WaveSpec.HAPTIC_LAND > 0)
    }
}
