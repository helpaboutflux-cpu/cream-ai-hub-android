package com.cream.aihub

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SyncMergeTest {
    private fun bm(url: String, title: String, folder: String = "기본", ts: Long = 0L): JSONObject =
        JSONObject().apply {
            put("url", url); put("title", title); put("folder", folder); put("ts", ts)
        }

    private fun hs(url: String, title: String, time: Long): JSONObject =
        JSONObject().apply { put("url", url); put("title", title); put("time", time) }

    @Test fun mergeBookmarks_unionsAndKeepsNewerTitle() {
        val local = JSONArray().put(bm("https://a.com/", "A-old", "기본", 100)).put(bm("https://b.com", "B", "기본", 50))
        val remote = JSONArray().put(bm("https://a.com", "A-new", "업무", 200)).put(bm("https://c.com", "C", "기본", 300))
        val out = SyncMerge.mergeBookmarks(local, remote)
        assertEquals(3, out.list.length())
        assertEquals(2, out.pulled)
        assertEquals("A-new", out.list.getJSONObject(0).getString("title"))
        assertEquals("업무", out.list.getJSONObject(0).getString("folder"))
        assertEquals("https://c.com", out.list.getJSONObject(2).getString("url"))
    }

    @Test fun mergeBookmarks_emptyLocalNeverOverwritesRemote() {
        val remote = JSONArray().put(bm("https://a.com", "A", "기본", 1))
        val out = SyncMerge.mergeBookmarks(JSONArray(), remote)
        assertEquals(1, out.list.length())
        assertEquals(1, out.pulled)
    }

    @Test fun mergeHistory_dedupesAndCaps() {
        val local = JSONArray().put(hs("https://a.com", "A", 100))
        val remote = JSONArray().put(hs("https://a.com/", "A2", 300)).put(hs("https://b.com", "B", 200))
        val out = SyncMerge.mergeHistory(local, remote, 1)
        assertEquals(1, out.list.length())
        assertEquals("https://a.com", out.list.getJSONObject(0).getString("url"))
        assertEquals(300L, out.list.getJSONObject(0).getLong("time"))
        val out2 = SyncMerge.mergeHistory(local, remote)
        assertEquals(2, out2.list.length())
        assertEquals("A2", out2.list.getJSONObject(0).getString("title"))
    }

    @Test fun mergeBag_unionsById() {
        val l = JSONArray().put(JSONObject().put("id", "1").put("type", "text").put("content", "hello").put("timestamp", 10))
        val r = JSONArray().put(JSONObject().put("id", "1").put("type", "text").put("content", "hello").put("timestamp", 20))
            .put(JSONObject().put("id", "2").put("type", "link").put("content", "https://x.com").put("timestamp", 30))
        val out = SyncMerge.mergeBag(l, r)
        assertEquals(2, out.list.length())
        assertEquals(1, out.pulled)
        assertEquals("2", out.list.getJSONObject(0).getString("id"))
    }

    @Test fun vaultDecision_prefersNewerUpdated() {
        val a = JSONObject().put("salt", "s1").put("ct", "c1").put("iv", "i1").put("updated", 10).put("count", 1)
        val b = JSONObject().put("salt", "s2").put("ct", "c2").put("iv", "i2").put("updated", 20).put("count", 2)
        assertEquals("push", SyncMerge.decideVault(a.toString(), null).action)
        assertEquals("same", SyncMerge.decideVault(a.toString(), a.toString()).action)
        assertEquals("same", SyncMerge.decideVault(a.toString(), JSONObject(a.toString()).toString()).action)
        assertEquals("pull", SyncMerge.decideVault(a.toString(), b.toString()).action)
        assertEquals("empty", SyncMerge.decideVault("", null).action)
    }

    @Test fun withVault_preservesOtherSnapshotKeys() {
        val snap = JSONObject().put("app", "soft-hub").put("schema", 2).put("keys", JSONObject().put("other", "keep").put("lemon_pass_vault", "old"))
        val vault = JSONObject().put("salt", "s").put("ct", "c")
        val next = SyncMerge.withVault(snap, vault)
        assertEquals("keep", next.getJSONObject("keys").getString("other"))
        assertEquals("c", next.getJSONObject("keys").getJSONObject("lemon_pass_vault").getString("ct"))
    }

    @Test fun tabsAndInbox_mergeFunctions() {
        val tabs = SyncMerge.mergeTabs(null, "me", "내 폰", "android", "creamy-browser-android",
            JSONArray().put(JSONObject().put("url", "https://a.com")), 1000)
        val tabs2 = SyncMerge.mergeTabs(tabs, "pc", "PC", "windows", "creamy-browser-pc",
            JSONArray().put(JSONObject().put("url", "https://b.com")), 2000)
        assertEquals(2, tabs2.getJSONObject("devices").length())
        val others = SyncMerge.otherDeviceTabs(tabs2, "me", 2100)
        assertEquals(1, others.size)
        assertEquals("PC", others[0].getString("name"))

        var inbox = SyncMerge.appendInbox(null, JSONObject().put("id", "x1").put("content", "https://c.com"))
        assertTrue(SyncMerge.markInboxConsumed(inbox, "x1", "me"))
        assertFalse(SyncMerge.markInboxConsumed(inbox, "x1", "me"))
        assertTrue(SyncMerge.consumedBy(inbox.getJSONArray("items").getJSONObject(0), "me"))
    }

    @Test fun parseVault_acceptsObjectAndString() {
        val v = JSONObject().put("salt", "s").put("ct", "c").put("iv", "i")
        assertNotNull(SyncMerge.parseVault(v))
        assertNotNull(SyncMerge.parseVault(v.toString()))
        assertEquals(null, SyncMerge.parseVault("not-json"))
        assertNotNull(SyncMerge.vaultUpdatedAt(v.put("updated", 55)))
        assertEquals(55L, SyncMerge.vaultUpdatedAt(v))
    }
}
