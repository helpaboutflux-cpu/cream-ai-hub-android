package io.lk.relay

import io.lk.relay.core.DevicePresence
import io.lk.relay.core.DeviceNames
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class DevicePresenceTest {
    private val now = 1_700_000_100_000L

    private fun meta(name: String, ts: Long, platform: String = "android") =
        JSONObject().put("metas", org.json.JSONArray().put(JSONObject().put("name", name).put("platform", platform).put("ts", ts).put("phx_ref", "r1")))

    private fun state(vararg pairs: Pair<String, JSONObject>): JSONObject {
        val o = JSONObject()
        pairs.forEach { o.put(it.first, it.second) }
        return o
    }

    @Test
    fun parseStateReadsKeysAndMetas() {
        val s = DevicePresence.parseState(state("devA" to meta("Galaxy S26", now), "devB" to meta("Tab S11 Ultra", now - 1000, "tablet")))
        assertEquals(2, s.size)
        assertEquals("Galaxy S26", s["devA"]!!.metas.first().name)
        assertEquals("tablet", s["devB"]!!.metas.first().platform)
    }

    @Test
    fun malformedPresenceEntriesAreSkipped() {
        val json = JSONObject().put("broken", JSONObject().put("x", 1)).put("ok", meta("PC", now))
        val s = DevicePresence.parseState(json)
        assertEquals(1, s.size)
        assertTrue(s.containsKey("ok"))
        assertTrue(DevicePresence.parseState(null).isEmpty())
    }

    @Test
    fun applyDiffAddsAndRemoves() {
        var s = DevicePresence.parseState(state("devA" to meta("Galaxy S26", now)))
        val diff = JSONObject()
            .put("joins", state("devB" to meta("Tab S11 Ultra", now - 500, "tablet")))
            .put("leaves", state("devA" to JSONObject()))
        s = DevicePresence.applyDiff(s, diff)
        assertEquals(1, s.size)
        assertTrue(s.containsKey("devB"))
    }

    @Test
    fun onlineDevicesExcludeSelfAndStaleAndSortByName() {
        val s = DevicePresence.parseState(
            state(
                "me" to meta("Galaxy S26", now),
                "tab" to meta("Tab S11 Ultra", now - 1000, "tablet"),
                "pc" to meta("Windows PC", now - 2000, "windows"),
                "old" to meta("LG TV", now - DevicePresence.ONLINE_TTL_MS - 1, "tv")
            )
        )
        val list = DevicePresence.onlineDevices(s, selfDeviceId = "me", nowMs = now)
        assertEquals(listOf("Tab S11 Ultra", "Windows PC"), list.map { it.name })
        assertFalse(list.any { it.deviceId == "me" })
        assertFalse(list.any { it.name == "LG TV" })
    }

    @Test
    fun includeSelfReturnsSelfFlagged() {
        val s = DevicePresence.parseState(state("me" to meta("Galaxy S26", now)))
        val list = DevicePresence.onlineDevices(s, "me", now, includeSelf = true)
        assertEquals(1, list.size)
        assertTrue(list.first().isSelf)
    }

    @Test
    fun duplicatePresenceKeysForSameDeviceAreDeduplicatedLatestWins() {
        // Realtime appends _ref to the presence key on duplicate joins; same device must collapse to one row.
        val s = DevicePresence.parseState(
            state(
                "devA" to meta("Galaxy S26 (old)", now - 5000),
                "devA_ref" to meta("Galaxy S26", now - 100)
            )
        )
        val list = DevicePresence.onlineDevices(s, "me", now)
        assertEquals(1, list.size)
        assertEquals("Galaxy S26", list.first().name)
    }

    @Test
    fun laterJoinWithNewerTsReplacesOlderMeta() {
        val s = DevicePresence.parseState(state("devA" to meta("Galaxy S26", now - 5000)))
        val diff = JSONObject().put("joins", state("devA" to meta("Galaxy S26 새 이름", now)))
        val merged = DevicePresence.applyDiff(s, diff)
        val list = DevicePresence.onlineDevices(merged, "me", now)
        assertEquals("Galaxy S26 새 이름", list.single().name)
    }

    @Test
    fun blankDeviceNameFallsBackToGenericLabel() {
        val s = DevicePresence.parseState(state("devA" to meta("  ", now)))
        assertEquals("기기", DevicePresence.onlineDevices(s, "me", now).single().name)
    }

    @Test
    fun deviceNameTable() {
        assertEquals("Galaxy S26", DeviceNames.friendly("SM-S942N"))
        assertEquals("Tab S11 Ultra", DeviceNames.friendly("SM-X930"))
        assertEquals("Galaxy S25", DeviceNames.friendly("SM-S931N"))
        assertEquals("SM-Z999", DeviceNames.friendly("SM-Z999"))
        assertEquals("기기", DeviceNames.friendly("  "))
        assertEquals("My PC", DeviceNames.sanitize("My\n PC\t"))
        assertEquals(32, DeviceNames.sanitize("a".repeat(80)).length)
        assertEquals("tablet", DeviceNames.platformFor("SM-X930"))
        assertEquals("android", DeviceNames.platformFor("SM-S942N"))
    }

    @Test
    fun platformLabels() {
        assertEquals("Android", DevicePresence.platformLabel("android"))
        assertEquals("Windows PC", DevicePresence.platformLabel("windows"))
        assertEquals("TV", DevicePresence.platformLabel("tv"))
        assertEquals("기기", DevicePresence.platformLabel(""))
    }
}
