package com.lkgroup.lkaccount.data

import java.net.URLDecoder

/**
 * QR 기기 페어링 문구 해석.
 *
 * Creamy Browser PC(v1.3.2) 가 만드는 문구(Supabase 모바일 v2.5.0 과 같은 형식):
 *   creamy-pair:#access_token=...&refresh_token=...&expires_in=...&email=...
 *
 * lk-account.html 웹의 QR 기기 간편 로그인 링크:
 *   lkid://login?approve=XXXXXXXX
 */
sealed interface PairParse {
    data class CreamyPair(
        val accessToken: String,
        val refreshToken: String?,
        val expiresInSec: Long?,
        val email: String?
    ) : PairParse

    data class LkidApprove(val code: String) : PairParse

    data class Invalid(val reason: String) : PairParse
}

object PairParser {
    private val CODE_RE = Regex("^[A-HJ-NP-Z2-9]{8}$")

    fun parse(rawIn: String): PairParse {
        val raw = rawIn.trim()
        if (raw.isEmpty()) return PairParse.Invalid("붙여넣은 문구가 비어 있습니다.")

        if (raw.startsWith("lkid://", ignoreCase = true)) {
            val code = extractApprove(raw)
            return if (code != null && CODE_RE.matches(code)) PairParse.LkidApprove(code)
            else PairParse.Invalid("lkid:// 링크에서 8자리 승인 코드를 찾지 못했습니다.")
        }

        val body: String = when {
            raw.contains("creamy-pair:") -> raw.substringAfter("creamy-pair:").trim().removePrefix("#")
            raw.startsWith("#") && raw.contains("access_token=") -> raw.removePrefix("#")
            raw.contains("access_token=") -> raw.trimStart('?')
            else -> ""
        }
        if (body.isEmpty()) {
            return PairParse.Invalid("Creamy Browser 페어링 형식(creamy-pair:#access_token=…)이 아닙니다.")
        }

        val q = parseQuery(body)
        val at = q["access_token"].orEmpty()
        // Supabase access token 은 JWT(header.payload.signature) 형식이다.
        if (at.length < 20 || at.count { it == '.' } != 2) {
            return PairParse.Invalid("페어링 문구에 올바른 access_token 이 없습니다.")
        }
        val rt = q["refresh_token"]?.takeIf { it.isNotBlank() }
        val exp = q["expires_in"]?.toLongOrNull()?.takeIf { it > 0 }
        val email = q["email"]?.takeIf { it.contains('@') }
        return PairParse.CreamyPair(at, rt, exp, email)
    }

    private fun extractApprove(url: String): String? {
        val query = url.substringAfter('?', "").substringBefore('#')
        return parseQuery(query)["approve"]?.uppercase()?.filter { it.isLetterOrDigit() }
    }

    internal fun parseQuery(query: String): Map<String, String> {
        val out = LinkedHashMap<String, String>()
        for (part in query.split('&')) {
            if (part.isEmpty()) continue
            val k = part.substringBefore('=').trim()
            if (k.isEmpty()) continue
            val v = part.substringAfter('=', "")
            out[k] = decode(v)
        }
        return out
    }

    private fun decode(s: String): String = try {
        // '+' 를 공백으로 바꾸지 않도록 먼저 이스케이프한다.
        URLDecoder.decode(s.replace("+", "%2B"), "UTF-8")
    } catch (e: Exception) {
        s
    }

    /** 화면 표시용 코드 형식: XXXX-XXXX */
    fun formatCode(code: String): String {
        val c = code.uppercase()
        return if (c.length == 8) c.substring(0, 4) + "-" + c.substring(4) else c
    }
}
