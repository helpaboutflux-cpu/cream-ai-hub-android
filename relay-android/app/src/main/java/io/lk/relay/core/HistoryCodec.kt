package io.lk.relay.core

import io.lk.relay.core.RelayProtocol.RelayPayload
import org.json.JSONArray
import org.json.JSONObject

/**
 * Local Relay history: a bounded, newest-first list encoded as a JSON array.
 * Stored in the app's private files directory (no cloud, no backup).
 */
object HistoryCodec {
    const val CAP = 100
    const val DIRECTION_OUT = "out"
    const val DIRECTION_IN = "in"

    data class HistoryEntry(
        val direction: String,          // out | in
        val payload: RelayPayload,
        val savedAt: Long,
        val note: String = ""
    )

    fun encode(list: List<HistoryEntry>): String {
        val arr = JSONArray()
        for (e in list) {
            val o = JSONObject()
            o.put("direction", e.direction)
            o.put("savedAt", e.savedAt)
            o.put("note", e.note)
            o.put("payload", JSONObject(RelayProtocol.encode(e.payload)))
            arr.put(o)
        }
        return arr.toString()
    }

    /** Tolerates corrupted JSON: unreadable entries are skipped rather than crashing. */
    fun decode(raw: String?): List<HistoryEntry> {
        if (raw.isNullOrBlank()) return emptyList()
        val arr = try {
            JSONArray(raw)
        } catch (e: Exception) {
            return emptyList()
        }
        val out = ArrayList<HistoryEntry>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            val p = o.optJSONObject("payload") ?: continue
            val decoded = RelayProtocol.decode(p.toString())
            if (decoded is RelayProtocol.Decoded.Ok) {
                out += HistoryEntry(
                    direction = o.optString("direction", DIRECTION_OUT),
                    payload = decoded.payload,
                    savedAt = o.optLong("savedAt", 0L),
                    note = o.optString("note", "")
                )
            }
        }
        return out
    }

    /** Prepends an entry, drops duplicates by payload id, and keeps at most [cap]. */
    fun add(list: List<HistoryEntry>, entry: HistoryEntry, cap: Int = CAP): List<HistoryEntry> {
        val filtered = list.filterNot { it.payload.id == entry.payload.id && it.direction == entry.direction }
        val merged = listOf(entry) + filtered
        val sorted = merged.sortedByDescending { it.savedAt }
        return sorted.take(cap)
    }

    fun clear(): List<HistoryEntry> = emptyList()
}
