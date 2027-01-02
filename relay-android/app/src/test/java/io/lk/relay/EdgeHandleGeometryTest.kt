package io.lk.relay

import io.lk.relay.core.EdgeHandleGeometry
import io.lk.relay.core.EdgeHandleGeometry.HandleSpec
import io.lk.relay.core.EdgeHandleGeometry.Side
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class EdgeHandleGeometryTest {
    private val w = 392f
    private val h = 856f
    private val inset = 24f

    @Test
    fun bothSidesProduceTwoHandlesInsideBounds() {
        val rects = EdgeHandleGeometry.rects(HandleSpec(side = Side.BOTH, heightDp = 96f), w, h, inset)
        assertEquals(2, rects.size)
        assertEquals(setOf(Side.LEFT, Side.RIGHT), rects.map { it.side }.toSet())
        rects.forEach {
            assertTrue(it.side.name, EdgeHandleGeometry.isWithin(it, w, h))
            assertFalse(it.side.name, EdgeHandleGeometry.overlapsBottomCenter(it, w, h))
        }
    }

    @Test
    fun leftAndRightOnlyProduceOneHandle() {
        assertEquals(listOf(Side.LEFT), EdgeHandleGeometry.rects(HandleSpec(side = Side.LEFT), w, h, inset).map { it.side })
        assertEquals(listOf(Side.RIGHT), EdgeHandleGeometry.rects(HandleSpec(side = Side.RIGHT), w, h, inset).map { it.side })
    }

    @Test
    fun handlesSitAboveBottomInsetAndGap() {
        val r = EdgeHandleGeometry.rects(HandleSpec(side = Side.LEFT, heightDp = 96f, bottomGapDp = 40f), w, h, inset).single()
        val bottom = r.yDp + r.hDp
        assertEquals(h - inset - 40f, bottom, 0.01f)
        assertEquals(96f, r.hDp, 0.01f)
        assertEquals(2f, r.xDp, 0.01f)
    }

    @Test
    fun rightHandleHugsRightEdge() {
        val r = EdgeHandleGeometry.rects(HandleSpec(side = Side.RIGHT, widthDp = 14f, edgeMarginDp = 2f), w, h, inset).single()
        assertEquals(w - 16f, r.xDp, 0.01f)
        assertEquals(w - 2f, r.xDp + r.wDp, 0.01f)
    }

    @Test
    fun heightAndOpacityAreClamped() {
        val low = EdgeHandleGeometry.clamp(HandleSpec(heightDp = 10f, opacity = 0.01f))
        assertEquals(EdgeHandleGeometry.MIN_HEIGHT_DP, low.heightDp, 0.01f)
        assertEquals(EdgeHandleGeometry.MIN_OPACITY, low.opacity, 0.01f)
        val high = EdgeHandleGeometry.clamp(HandleSpec(heightDp = 999f, opacity = 5f))
        assertEquals(EdgeHandleGeometry.MAX_HEIGHT_DP, high.heightDp, 0.01f)
        assertEquals(EdgeHandleGeometry.MAX_OPACITY, high.opacity, 0.01f)
        val mid = EdgeHandleGeometry.clamp(HandleSpec(opacity = 0.55f))
        assertEquals(0.55f, mid.opacity, 0.001f)
        assertEquals(0.55f, EdgeHandleGeometry.restAlpha(HandleSpec(opacity = 0.55f)), 0.001f)
    }

    @Test
    fun tallHandleIsCappedToScreen() {
        val rects = EdgeHandleGeometry.rects(HandleSpec(side = Side.BOTH, heightDp = 190f, bottomGapDp = 30f), w, 240f, 20f)
        rects.forEach { assertTrue(EdgeHandleGeometry.isWithin(it, w, 240f)) }
    }

    @Test
    fun degenerateScreenGivesNoHandles() {
        assertTrue(EdgeHandleGeometry.rects(HandleSpec(), 0f, 800f, 0f).isEmpty())
        assertTrue(EdgeHandleGeometry.rects(HandleSpec(), 400f, 0f, 0f).isEmpty())
    }

    @Test
    fun narrowScreenKeepsHandlesClearOfCenterZone() {
        for (width in listOf(320f, 360f, 392f, 480f, 800f)) {
            val rects = EdgeHandleGeometry.rects(HandleSpec(side = Side.BOTH), width, 800f, 16f)
            rects.forEach { assertFalse("width=$width", EdgeHandleGeometry.overlapsBottomCenter(it, width, 800f)) }
        }
    }

    @Test
    fun sideParsingFallsBackToBoth() {
        assertEquals(Side.LEFT, Side.fromWire("left"))
        assertEquals(Side.RIGHT, Side.fromWire("right"))
        assertEquals(Side.BOTH, Side.fromWire("both"))
        assertEquals(Side.BOTH, Side.fromWire(null))
        assertEquals(Side.BOTH, Side.fromWire("weird"))
    }

    @Test
    fun swipeUpTriggersAndSmallMoveDoesNot() {
        assertTrue(EdgeHandleGeometry.swipeTriggered(Side.LEFT, 8f, 800f, 20f, 760f))
        assertTrue(EdgeHandleGeometry.swipeTriggered(Side.RIGHT, 384f, 800f, 372f, 760f))
        assertFalse(EdgeHandleGeometry.swipeTriggered(Side.LEFT, 8f, 800f, 8f, 790f))
        assertFalse(EdgeHandleGeometry.swipeTriggered(Side.LEFT, 8f, 800f, 8f, 840f))
        // swiping inward on the left handle is fine; swiping far outward past the edge is not
        assertTrue(EdgeHandleGeometry.swipeTriggered(Side.LEFT, 8f, 800f, 14f, 770f))
        assertFalse(EdgeHandleGeometry.swipeTriggered(Side.LEFT, 8f, 800f, 60f, 770f))
    }
}
