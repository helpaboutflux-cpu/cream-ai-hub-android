package io.lk.relay.data

import android.content.Context
import io.lk.relay.core.HistoryCodec
import io.lk.relay.core.HistoryCodec.HistoryEntry
import java.io.File

/** Relay history stored as a single JSON file in the app's private files directory. */
class HistoryRepository(context: Context) {
    private val file = File(context.applicationContext.filesDir, "relay_history_v1.json")

    @Synchronized
    fun load(): List<HistoryEntry> {
        if (!file.exists()) return emptyList()
        return try {
            HistoryCodec.decode(file.readText(Charsets.UTF_8))
        } catch (e: Exception) {
            emptyList()
        }
    }

    @Synchronized
    fun save(list: List<HistoryEntry>) {
        try {
            file.writeText(HistoryCodec.encode(list), Charsets.UTF_8)
        } catch (_: Exception) {
        }
    }

    @Synchronized
    fun add(entry: HistoryEntry): List<HistoryEntry> {
        val next = HistoryCodec.add(load(), entry)
        save(next)
        return next
    }

    @Synchronized
    fun clear() {
        try {
            if (file.exists()) file.delete()
        } catch (_: Exception) {
        }
    }
}
