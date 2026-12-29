package com.cream.aihub

import org.json.JSONArray
import org.json.JSONObject

/**
 * Creamy Browser 동기화 병합 규칙.
 * PC v1.3.1 desktop/sync-merge.js 와 같은 규칙을 그대로 따른다.
 *  · 북마크 : URL 기준 합집합. 같은 URL 이면 ts(또는 time·id)가 더 큰 항목의 제목·폴더를 쓴다.
 *  · 방문기록: URL 기준 합집합. 같은 URL 이면 더 최근 방문 시각을 남기고 500개로 자른다.
 *  · Bag    : id(없으면 type+content) 기준 합집합, 최신 순, 상한 유지.
 *  · 금고   : lemon_pass_vault 의 updated 가 더 큰 쪽을 쓰고, 암호문은 복호화하지 않는다.
 * 네트워크·파일 입출력이 없는 순수 함수만 둔다.
 */
object SyncMerge {
    const val HISTORY_CAP = 500
    const val BAG_CAP = 200
    const val INBOX_CAP = 30

    data class MergeOut(val list: JSONArray, val pulled: Int, val changed: Boolean)
    data class VaultDecision(val action: String, val vault: JSONObject?)

    fun num(v: Any?): Long {
        return when (v) {
            is Number -> v.toLong()
            is String -> v.trim().toDoubleOrNull()?.toLong() ?: 0L
            else -> 0L
        }
    }

    fun urlKey(url: String?): String = (url ?: "").trim().trimEnd('/')

    private fun bookmarkTime(b: JSONObject?): Long {
        if (b == null) return 0L
        val ts = num(b.opt("ts"))
        if (ts != 0L) return ts
        val time = num(b.opt("time"))
        if (time != 0L) return time
        return num(b.opt("id"))
    }

    private fun historyTime(h: JSONObject?): Long {
        if (h == null) return 0L
        val t = num(h.opt("time"))
        if (t != 0L) return t
        val ts = num(h.opt("ts"))
        if (ts != 0L) return ts
        return num(h.opt("id"))
    }

    private fun bagTime(b: JSONObject?): Long {
        if (b == null) return 0L
        val t = num(b.opt("timestamp"))
        if (t != 0L) return t
        val ts = num(b.opt("ts"))
        if (ts != 0L) return ts
        return num(b.opt("time"))
    }

    private fun bagKey(b: JSONObject?): String {
        if (b == null) return ""
        val id = b.optString("id", "").trim()
        if (id.isNotEmpty()) return "id:$id"
        val type = b.optString("type", "").trim()
        val content = b.optString("content", "").trim()
        if (content.isEmpty()) return ""
        return "$type|$content"
    }

    fun mergeBookmarks(local: JSONArray?, remote: JSONArray?): MergeOut {
        val localList = local ?: JSONArray()
        val remoteList = remote ?: JSONArray()
        val remoteMap = LinkedHashMap<String, JSONObject>()
        for (i in 0 until remoteList.length()) {
            val b = remoteList.optJSONObject(i) ?: continue
            val k = urlKey(b.optString("url", ""))
            if (k.isEmpty()) continue
            val prev = remoteMap[k]
            if (prev == null || bookmarkTime(b) > bookmarkTime(prev)) remoteMap[k] = b
        }

        val out = JSONArray()
        val seen = HashSet<String>()
        var pulled = 0
        for (i in 0 until localList.length()) {
            val b = localList.optJSONObject(i) ?: continue
            val k = urlKey(b.optString("url", ""))
            if (k.isEmpty() || !seen.add(k)) continue
            val r = remoteMap[k]
            if (r != null && bookmarkTime(r) > bookmarkTime(b)) {
                val merged = JSONObject()
                merged.put("id", b.optString("id", "").ifBlank { r.optString("id", "") })
                merged.put("title", r.optString("title", "").ifBlank { b.optString("title", "") })
                merged.put("url", b.optString("url", ""))
                merged.put("folder", r.optString("folder", "").ifBlank { b.optString("folder", "기본") })
                merged.put("ts", bookmarkTime(r))
                out.put(merged)
                pulled++
            } else {
                out.put(b)
            }
        }

        val extra = ArrayList<JSONObject>()
        for (i in 0 until remoteList.length()) {
            val b = remoteList.optJSONObject(i) ?: continue
            val k = urlKey(b.optString("url", ""))
            if (k.isEmpty() || !seen.add(k)) continue
            extra.add(b)
            pulled++
        }
        extra.sortByDescending { bookmarkTime(it) }
        for (b in extra) out.put(b)

        val changed = pulled > 0 || out.length() != localList.length()
        return MergeOut(out, pulled, changed)
    }

    fun mergeHistory(local: JSONArray?, remote: JSONArray?, cap: Int = HISTORY_CAP): MergeOut {
        val limit = if (cap > 0) cap else HISTORY_CAP
        val localList = local ?: JSONArray()
        val remoteList = remote ?: JSONArray()
        val map = LinkedHashMap<String, JSONObject>()
        val order = ArrayList<String>()

        fun add(h: JSONObject?) {
            if (h == null) return
            val url = h.optString("url", "")
            val k = urlKey(url)
            if (k.isEmpty()) return
            val prev = map[k]
            if (prev == null) {
                map[k] = JSONObject().apply {
                    put("url", url)
                    put("title", h.optString("title", "").ifBlank { url })
                    put("time", historyTime(h))
                }
                order.add(k)
            } else {
                val t = historyTime(h)
                if (t > num(prev.opt("time"))) {
                    prev.put("time", t)
                    val title = h.optString("title", "")
                    if (title.isNotBlank()) prev.put("title", title)
                }
            }
        }

        for (i in 0 until localList.length()) add(localList.optJSONObject(i))
        for (i in 0 until remoteList.length()) add(remoteList.optJSONObject(i))

        val list = order.mapNotNull { map[it] }.sortedByDescending { num(it.opt("time")) }
        val out = JSONArray()
        val localUrls = HashSet<String>()
        for (i in 0 until localList.length()) {
            localList.optJSONObject(i)?.let { localUrls.add(urlKey(it.optString("url", ""))) }
        }
        var pulled = 0
        for (i in 0 until minOf(limit, list.size)) {
            val h = list[i]
            out.put(h)
            if (!localUrls.contains(urlKey(h.optString("url", "")))) pulled++
        }
        val changed = out.length() != localList.length() || pulled > 0
        return MergeOut(out, pulled, changed)
    }

    fun mergeBag(local: JSONArray?, remote: JSONArray?, cap: Int = BAG_CAP): MergeOut {
        val limit = if (cap > 0) cap else BAG_CAP
        val localList = local ?: JSONArray()
        val remoteList = remote ?: JSONArray()
        val map = LinkedHashMap<String, JSONObject>()
        val localKeys = HashSet<String>()
        for (i in 0 until localList.length()) {
            val b = localList.optJSONObject(i) ?: continue
            val k = bagKey(b)
            if (k.isEmpty()) continue
            localKeys.add(k)
            val prev = map[k]
            if (prev == null || bagTime(b) > bagTime(prev)) map[k] = b
        }
        var pulled = 0
        for (i in 0 until remoteList.length()) {
            val b = remoteList.optJSONObject(i) ?: continue
            val k = bagKey(b)
            if (k.isEmpty()) continue
            val prev = map[k]
            if (!localKeys.contains(k)) pulled++
            if (prev == null || bagTime(b) > bagTime(prev)) map[k] = b
        }
        val list = map.values.sortedByDescending { bagTime(it) }
        val out = JSONArray()
        for (i in 0 until minOf(limit, list.size)) out.put(list[i])
        val changed = pulled > 0 || out.length() != localList.length()
        return MergeOut(out, pulled, changed)
    }

    /* ---------------- Lemon Pass 금고 ---------------- */

    fun parseVault(raw: Any?): JSONObject? {
        if (raw == null) return null
        val obj: JSONObject = when (raw) {
            is JSONObject -> raw
            is String -> {
                if (raw.isBlank()) return null
                try { JSONObject(raw) } catch (e: Exception) { return null }
            }
            else -> return null
        }
        if (obj.optString("salt", "").isEmpty() || obj.optString("ct", "").isEmpty()) return null
        return obj
    }

    fun vaultUpdatedAt(raw: Any?): Long {
        val v = parseVault(raw) ?: return 0L
        val u = num(v.opt("updated"))
        return if (u != 0L) u else num(v.opt("created"))
    }

    fun vaultCount(raw: Any?): Int = num(parseVault(raw)?.opt("count")).toInt()

    fun sameVault(a: Any?, b: Any?): Boolean {
        val x = parseVault(a)
        val y = parseVault(b)
        if (x == null || y == null) return x == null && y == null
        return x.optString("ct", "") == y.optString("ct", "") &&
            x.optString("iv", "") == y.optString("iv", "") &&
            x.optString("salt", "") == y.optString("salt", "")
    }

    fun decideVault(localRaw: Any?, remoteRaw: Any?): VaultDecision {
        val local = parseVault(localRaw)
        val remote = parseVault(remoteRaw)
        if (local == null && remote == null) return VaultDecision("empty", null)
        if (local != null && remote == null) return VaultDecision("push", local)
        if (local == null && remote != null) return VaultDecision("pull", remote)
        if (sameVault(local, remote)) return VaultDecision("same", local)
        val lu = vaultUpdatedAt(local)
        val ru = vaultUpdatedAt(remote)
        return if (lu >= ru) VaultDecision("push", local) else VaultDecision("pull", remote)
    }

    /** Snapshot 의 다른 키(설정·작업물 메타)는 그대로 두고 금고 키만 바꾼다. */
    fun withVault(snapshot: JSONObject?, vault: JSONObject?): JSONObject {
        val out = JSONObject()
        if (snapshot != null) {
            val it = snapshot.keys()
            while (it.hasNext()) {
                val k = it.next()
                out.put(k, snapshot.opt(k))
            }
        }
        if (out.optString("app", "").isEmpty()) out.put("app", "soft-hub")
        if (out.optLong("schema", 0L) == 0L) out.put("schema", 2)
        val keys = JSONObject()
        val prevKeys = snapshot?.optJSONObject("keys")
        if (prevKeys != null) {
            val it = prevKeys.keys()
            while (it.hasNext()) {
                val k = it.next()
                keys.put(k, prevKeys.opt(k))
            }
        }
        if (vault != null) keys.put("lemon_pass_vault", vault) else keys.remove("lemon_pass_vault")
        out.put("keys", keys)
        val now = System.currentTimeMillis()
        out.put("updatedAt", now)
        if (out.optLong("createdAt", 0L) == 0L) out.put("createdAt", now)
        return out
    }

    /* ---------------- 열린 탭 · 드롭박스 · 설정 ---------------- */

    fun mergeTabs(
        remote: JSONObject?,
        deviceId: String,
        deviceName: String,
        platform: String,
        app: String,
        tabs: JSONArray,
        updatedAt: Long
    ): JSONObject {
        val out = JSONObject()
        val devices = JSONObject()
        val prev = remote?.optJSONObject("devices")
        if (prev != null) {
            val it = prev.keys()
            while (it.hasNext()) {
                val k = it.next()
                devices.put(k, prev.opt(k))
            }
        }
        devices.put(deviceId, JSONObject().apply {
            put("deviceId", deviceId)
            put("name", deviceName)
            put("platform", platform)
            put("app", app)
            put("updatedAt", updatedAt)
            put("tabs", tabs)
        })
        out.put("devices", devices)
        out.put("updatedAt", updatedAt)
        return out
    }

    /** 다른 기기의 탭 목록 — 오래된(30일 넘은) 기기는 뺀다. */
    fun otherDeviceTabs(tabsObj: JSONObject?, ownDeviceId: String, now: Long = System.currentTimeMillis()): List<JSONObject> {
        val devices = tabsObj?.optJSONObject("devices") ?: return emptyList()
        val out = ArrayList<JSONObject>()
        val it = devices.keys()
        while (it.hasNext()) {
            val k = it.next()
            if (k == ownDeviceId) continue
            val d = devices.optJSONObject(k) ?: continue
            val ts = num(d.opt("updatedAt"))
            if (ts > 0 && now - ts > 30L * 24 * 3600 * 1000) continue
            out.add(d)
        }
        out.sortByDescending { num(it.opt("updatedAt")) }
        return out
    }

    fun appendInbox(remote: JSONObject?, item: JSONObject, cap: Int = INBOX_CAP): JSONObject {
        val out = JSONObject()
        val items = JSONArray()
        items.put(item)
        val prev = remote?.optJSONArray("items")
        if (prev != null) {
            for (i in 0 until prev.length()) {
                val o = prev.optJSONObject(i) ?: continue
                if (o.optString("id", "") == item.optString("id", "")) continue
                if (items.length() >= cap) break
                items.put(o)
            }
        }
        out.put("items", items)
        out.put("updatedAt", System.currentTimeMillis())
        return out
    }

    fun markInboxConsumed(inbox: JSONObject, itemId: String, deviceId: String): Boolean {
        val items = inbox.optJSONArray("items") ?: return false
        for (i in 0 until items.length()) {
            val o = items.optJSONObject(i) ?: continue
            if (o.optString("id", "") != itemId) continue
            val consumed = o.optJSONArray("consumed") ?: JSONArray()
            for (j in 0 until consumed.length()) {
                if (consumed.optString(j, "") == deviceId) return false
            }
            consumed.put(deviceId)
            o.put("consumed", consumed)
            return true
        }
        return false
    }

    fun consumedBy(item: JSONObject, deviceId: String): Boolean {
        val consumed = item.optJSONArray("consumed") ?: return false
        for (j in 0 until consumed.length()) {
            if (consumed.optString(j, "") == deviceId) return true
        }
        return false
    }

    fun pruneConsumedInbox(inbox: JSONObject, cap: Int = INBOX_CAP): JSONObject {
        val out = JSONObject()
        val items = JSONArray()
        val prev = inbox.optJSONArray("items")
        if (prev != null) {
            for (i in 0 until prev.length()) {
                if (items.length() >= cap) break
                prev.optJSONObject(i)?.let { items.put(it) }
            }
        }
        out.put("items", items)
        out.put("updatedAt", inbox.optLong("updatedAt", System.currentTimeMillis()))
        return out
    }
}
