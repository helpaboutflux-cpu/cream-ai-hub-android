package com.cream.aihub

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

class LemonVaultTest {
    // Node webcrypto(crypto.pbkdf2Sync + aes-256-gcm)로 만든 PC/웹 호환 금고
    private val nodeFixture = """{"v":1,"salt":"W0f2bUu3gnS06mBGUZKkyA==","iter":250000,"hint":"내 힌트","iv":"FsStxSFs70h/wMpn","ct":"MTyU1SoWAACrpG74LLJZOrnRUEfDRqJcLIQ/APxPaJNt2rhyu/9su2CxmWTu6YQk39GXnmL1iqnDbDS93jXL6MJ0e33KUlJ8B2nXXZAZZP/g1cBzeMyWBTcX/c8HUPqE3AWNtnCijcNP1IIhsmPlhR6QRepTFMurdxBGwhsIuPaCRpY+uRgRrwnrgv1l/7TQrKUA8GY0BLB6J3XPH3HDuNQK7OlYxBNJZMVtTwL+1wHxSNWCJC8GPwWmheTAlDZm3EncuDEU9TsWaGtlzi7MFg==","created":1700000000000,"updated":1700000000000,"count":1}"""

    @Test fun pbkdf2Sha256_matchesRfcVector() {
        // RFC 7914 / PBKDF2-HMAC-SHA256 test vector
        val out = LemonVault.pbkdf2Sha256("password", "salt".toByteArray(Charsets.UTF_8), 1, 32)
        assertEquals("120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b", out.joinToString("") { "%02x".format(it) })
        val out2 = LemonVault.pbkdf2Sha256("password", "salt".toByteArray(Charsets.UTF_8), 2, 32)
        assertEquals("ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43", out2.joinToString("") { "%02x".format(it) })
    }

    @Test fun base64_roundTrip() {
        val src = ByteArray(257) { (it * 7 + 3).toByte() }
        val enc = LemonVault.b64Encode(src)
        assertTrue(enc.endsWith("=") || enc.endsWith("==") || enc.length % 4 == 0)
        assertTrue(LemonVault.b64Decode(enc).contentEquals(src))
        assertTrue(LemonVault.b64Decode("").isEmpty())
    }

    @Test fun unlock_decryptsNodeWebCryptoVault() {
        val v = LemonVault.unlock("test-master-1234", nodeFixture)
        assertEquals(1, v.items.size)
        val item = v.items[0]
        assertEquals("네이버", item.site)
        assertEquals("tester", item.user)
        assertEquals("p@ssw0rd!", item.pass)
        assertEquals("https://www.naver.com", item.url)
        assertEquals(1700000000000L, item.upd)
    }

    @Test fun unlock_wrongPasswordFails() {
        try {
            LemonVault.unlock("wrong-password", nodeFixture)
            fail("wrong password must fail")
        } catch (e: LemonVault.InvalidPasswordException) {
            // expected
        }
    }

    @Test fun createAndUnlock_roundTrip_keepsFormat() {
        val now = 1800000000000L
        val created = LemonVault.create("new-master-9876", "힌트", now)
        created.items.add(LemonVault.VaultItem(id = "v1", site = "GitHub", url = "https://github.com", user = "me", pass = "secret!", ts = now, upd = now))
        val sealed = LemonVault.seal(created.key, created.meta, created.items, now + 10)
        assertEquals(250000, sealed.getInt("iter"))
        assertEquals(1, sealed.getInt("count"))
        assertFalse(sealed.getString("ct").isEmpty())
        val again = LemonVault.unlock("new-master-9876", sealed)
        assertEquals(1, again.items.size)
        assertEquals("secret!", again.items[0].pass)
        assertEquals(now + 10, again.meta.getLong("updated"))
    }

    @Test fun matchesHostAndFindsLogin() {
        val items = listOf(
            LemonVault.VaultItem(id = "1", site = "Naver", url = "https://www.naver.com", user = "u1", pass = "p1", upd = 10),
            LemonVault.VaultItem(id = "2", site = "Naver", url = "https://naver.com", user = "u2", pass = "p2", upd = 20),
            LemonVault.VaultItem(id = "3", site = "API", type = "apikey", pass = "key", upd = 30)
        )
        assertTrue(LemonVault.hostMatches("https://www.naver.com/login", "nid.naver.com"))
        assertFalse(LemonVault.hostMatches("https://naver.com", "google.com"))
        assertEquals("u2", LemonVault.findLoginForHost(items, "www.naver.com")?.user)
        assertEquals(0, LemonVault.findSameLogin(items, "naver.com", "U1"))
    }

    @Test fun parseChromeCsv_handlesQuotesBomAndNotes() {
        val csv = "\uFEFFname,url,username,password,note\r\n" +
            "\"Naver, 메인\",https://www.naver.com,user1,\"pa,ss\"\"1\"\"\",\"메모\n둘째 줄\"\r\n" +
            "GitHub,https://github.com,dev,gh-secret,\r\n" +
            ",https://example.org,anon,pass3,no name\r\n" +
            "EmptyPass,https://empty.com,u,,skip me\r\n"
        val items = LemonVault.parseChromeCsv(csv, 1700000000000L)
        assertEquals(3, items.size)
        assertEquals("Naver, 메인", items[0].site)
        assertEquals("pa,ss\"1\"", items[0].pass)
        assertEquals("메모\n둘째 줄", items[0].memo)
        assertEquals("user1", items[0].user)
        assertEquals("example.org", items[2].site)
        assertEquals("login", items[0].type)
        assertEquals(1700000000000L, items[2].ts)
    }

    @Test fun parseChromeCsv_withoutHeaderFallsBackToColumns() {
        val csv = "Site,https://site.com,u,p,n\n"
        val items = LemonVault.parseChromeCsv(csv, 1L)
        assertEquals(1, items.size)
        assertEquals("Site", items[0].site)
        assertEquals("p", items[0].pass)
        assertEquals("n", items[0].memo)
    }

    @Test fun dedupeKey_usesHostAndUser() {
        val a = LemonVault.VaultItem(site = "Naver", url = "https://www.naver.com", user = "Kim")
        val b = LemonVault.VaultItem(site = "naver", url = "https://naver.com", user = "kim")
        assertEquals(LemonVault.dedupeKey(a), LemonVault.dedupeKey(b))
    }

    @Test fun parseCsvRows_handlesCrlfAndTrailingNewline() {
        val rows = LemonVault.parseCsvRows("a,b\r\nc,d\r\n")
        assertEquals(2, rows.size)
        assertEquals(2, rows[1].size)
        assertEquals("c", rows[1][0])
    }
}
