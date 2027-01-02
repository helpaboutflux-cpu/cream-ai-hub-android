package io.lk.relay.core

import org.json.JSONObject

/**
 * Presence bookkeeping for the LK account channel.
 *
 * Supabase Realtime Presence (`presence_state` / `presence_diff`) maps a
 * presence key (we use the device id) to `{ metas: [{ name, platform, ts, phx_ref }] }`.
 * This object is pure: it turns those frames into the online device list.
 */
object DevicePresence {
    const val ONLINE_TTL_MS = 75_000L

    data class Meta(val name: String, val platform: String, val ts: Long, val phxRef: String = "")

    data class Entry(val key: String, val metas: List<Meta>)

    data class OnlineDevice(
        val deviceId: String,
        val name: String,
        val platform: String,
        val lastSeen: Long,
        val isSelf: Boolean = false
    )

    private fun parseMetas(obj: JSONObject?): List<Meta> {
        if (obj == null) return emptyList()
        val arr = obj.optJSONArray("metas") ?: return emptyList()
        val out = ArrayList<Meta>(arr.length())
        for (i in 0 until arr.length()) {
            val m = arr.optJSONObject(i) ?: continue
            out += Meta(
                name = m.optString("name", ""),
                platform = m.optString("platform", "android"),
                ts = m.optLong("ts", 0L),
                phxRef = m.optString("phx_ref", "")
            )
        }
        return out
    }

    /** Parses a `presence_state` payload map. Malformed entries are skipped. */
    fun parseState(json: JSONObject?): Map<String, Entry> {
        if (json == null) return emptyMap()
        val out = LinkedHashMap<String, Entry>()
        val keys = json.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            val obj = json.optJSONObject(k) ?: continue
            val metas = parseMetas(obj)
            if (metas.isNotEmpty()) out[k] = Entry(k, metas)
        }
        return out
    }

    /** Applies a `presence_diff` ({ joins, leaves }) to the current state. */
    fun applyDiff(state: Map<String, Entry>, diff: JSONObject?): Map<String, Entry> {
        if (diff == null) return state
        val out = LinkedHashMap(state)
        val joins = diff.optJSONObject("joins")
        if (joins != null) {
            val keys = joins.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                val obj = joins.optJSONObject(k) ?: continue
                val metas = parseMetas(obj)
                if (metas.isNotEmpty()) out[k] = Entry(k, metas)
            }
        }
        val leaves = diff.optJSONObject("leaves")
        if (leaves != null) {
            val keys = leaves.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                // A leave only removes the presence key; a later join re-adds it.
                out.remove(k)
            }
        }
        return out
    }

    /**
     * Flattens presence state into the online device list:
     * one row per device id (latest meta wins, stale metas dropped), self excluded,
     * devices silent longer than [ttlMs] dropped, ordered by name.
     */
    fun onlineDevices(
        state: Map<String, Entry>,
        selfDeviceId: String,
        nowMs: Long,
        ttlMs: Long = ONLINE_TTL_MS,
        includeSelf: Boolean = false
    ): List<OnlineDevice> {
        val latest = HashMap<String, OnlineDevice>()
        for ((key, entry) in state) {
            for (meta in entry.metas) {
                // The presence key is the device id; fall back to the state key.
                val deviceId = key.ifBlank { meta.phxRef }
                if (deviceId.isBlank()) continue
                // Key suffix "_ref" is appended by Realtime to the presence key on duplicate joins.
                val pureId = deviceId.substringBefore("_ref")
                val prev = latest[pureId]
                val candidate = OnlineDevice(
                    deviceId = pureId,
                    name = DeviceNames.sanitize(meta.name).ifBlank { "기기" },
                    platform = meta.platform.ifBlank { "android" },
                    lastSeen = meta.ts,
                    isSelf = pureId == selfDeviceId
                )
                if (prev == null || candidate.lastSeen >= prev.lastSeen) latest[pureId] = candidate
            }
        }
        return latest.values
            .filter { includeSelf || !it.isSelf }
            .filter { d -> d.lastSeen <= 0L || nowMs - d.lastSeen <= ttlMs }
            .sortedWith(compareBy({ it.name.lowercase() }, { it.deviceId }))
    }

    /** Device picker label: friendly name and platform. */
    fun platformLabel(platform: String): String = when (platform.lowercase()) {
        "android" -> "Android"
        "tablet" -> "태블릿"
        "windows", "pc" -> "Windows PC"
        "mac", "macos" -> "Mac"
        "web" -> "웹"
        "tv" -> "TV"
        else -> platform.ifBlank { "기기" }
    }
}
