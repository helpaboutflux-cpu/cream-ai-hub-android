package io.lk.relay

import io.lk.relay.core.HistoryCodec
import io.lk.relay.core.HistoryCodec.HistoryEntry
import io.lk.relay.core.RelayProtocol.RelayPayload
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class HistoryCodecTest {
    private fun payload(id: String, ts: Long, kind: String = "text", body: String = "본문 $id") = RelayPayload(
        id = id, fromDeviceId = "me", fromName = "Galaxy S26", toDeviceId = "tab", kind = kind,
        title = "제목 $id", body = body, url = if (kind == "url") body else "", ts = ts
    )

    @Test
    fun roundTripKeepsEntriesInOrder() {
        val list = listOf(
            HistoryEntry(HistoryCodec.DIRECTION_OUT, payload("a", 1000), 1000),
            HistoryEntry(HistoryCodec.DIRECTION_IN, payload("b", 2000, "url", "https://example.com"), 2000, "받음")
        )
        val decoded = HistoryCodec.decode(HistoryCodec.encode(list))
        assertEquals(list, decoded)
    }

    @Test
    fun addPrependsAndSortsNewestFirst() {
        var list = emptyList<HistoryEntry>()
        list = HistoryCodec.add(list, HistoryEntry("out", payload("a", 100), 100))
        list = HistoryCodec.add(list, HistoryEntry("out", payload("b", 300), 300))
        list = HistoryCodec.add(list, HistoryEntry("in", payload("c", 200), 200))
        assertEquals(listOf("b", "c", "a"), list.map { it.payload.id })
    }

    @Test
    fun capIsEnforcedAtHundred() {
        var list = emptyList<HistoryEntry>()
        for (i in 1..130) list = HistoryCodec.add(list, HistoryEntry("out", payload("id$i", i.toLong() * 10), i.toLong() * 10))
        assertEquals(HistoryCodec.CAP, list.size)
        assertEquals("id130", list.first().payload.id)
        assertEquals("id31", list.last().payload.id)
    }

    @Test
    fun duplicateIdDirectionIsReplaced() {
        var list = listOf(HistoryEntry("out", payload("a", 100), 100))
        list = HistoryCodec.add(list, HistoryEntry("out", payload("a", 500), 500))
        assertEquals(1, list.size)
        assertEquals(500L, list.first().savedAt)
    }

    @Test
    fun sameIdOtherDirectionIsKept() {
        var list = listOf(HistoryEntry("out", payload("a", 100), 100))
        list = HistoryCodec.add(list, HistoryEntry("in", payload("a", 200), 200))
        assertEquals(2, list.size)
    }

    @Test
    fun corruptOrEmptyInputReturnsEmptyList() {
        assertTrue(HistoryCodec.decode(null).isEmpty())
        assertTrue(HistoryCodec.decode("").isEmpty())
        assertTrue(HistoryCodec.decode("not-json").isEmpty())
        assertTrue(HistoryCodec.decode("[{\"payload\":{\"v\":9}}]").isEmpty())
        assertTrue(HistoryCodec.clear().isEmpty())
    }

    @Test
    fun partialCorruptionSkipsOnlyBadRows() {
        val good = HistoryCodec.encode(listOf(HistoryEntry("out", payload("ok", 10), 10)))
        val mixed = good.removeSuffix("]") + ",{\"payload\":{\"v\":1}}" + "]"
        val decoded = HistoryCodec.decode(mixed)
        assertEquals(1, decoded.size)
        assertEquals("ok", decoded.first().payload.id)
    }
}
