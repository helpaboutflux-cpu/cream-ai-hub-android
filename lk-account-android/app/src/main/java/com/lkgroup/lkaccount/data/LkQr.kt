package com.lkgroup.lkaccount.data

/** lk_qr_peek · lk_qr_approve 가 알려 주는 승인 요청 상태. */
enum class QrReqState { PENDING, APPROVED, USED, EXPIRED, NOT_FOUND, ERROR }

/** POST /rest/v1/rpc/lk_qr_peek 응답. */
data class QrPeek(
    val statusRaw: String,
    val state: QrReqState,
    val expiresAtMs: Long,
    val requesterLabel: String
)

/** POST /rest/v1/rpc/lk_qr_approve 응답. */
data class QrApprove(
    val statusRaw: String,
    val email: String,
    val expiresAtMs: Long
)

/**
 * LK 계정 웹 QR 로그인 승인(lkid://login?approve=XXXXXXXX)의 순수 로직.
 *
 * 서버 RPC(soft-hub):
 *   lk_qr_peek(code)             — anon. 승인 전 코드 상태·요청 기기 라벨 확인
 *   lk_qr_approve(code)          — 로그인한 사용자의 JWT 필요. pending + 미만료 코드만 approved 로 바꾼다
 *   lk_qr_consume(code, secret)  — PC 브라우저가 자기 비밀 열쇠로 결과를 1회 소비
 */
object LkQr {
    private val CODE_RE = Regex("^[A-HJ-NP-Z2-9]{8}$")
    private val NET_RE = Regex("network|failed to fetch|load failed|timeout|unknown host|unable to resolve", RegexOption.IGNORE_CASE)

    /** 8자리 승인 코드 정규화(하이픈·공백 제거, 대문자). 형식이 아니면 null. */
    fun normalizeCode(raw: String): String? {
        val c = raw.trim().uppercase().filter { it.isLetterOrDigit() }
        return if (CODE_RE.matches(c)) c else null
    }

    /** lk_qr_approve 응답이 승인 성공인지. */
    fun approveSucceeded(statusRaw: String?): Boolean = (statusRaw ?: "").trim().equals("approved", ignoreCase = true)

    /** 서버가 준 status 문자열을 화면 상태로 바꾼다. */
    fun stateOf(status: String?): QrReqState = when ((status ?: "").trim().lowercase()) {
        "pending" -> QrReqState.PENDING
        "approved" -> QrReqState.APPROVED
        "consumed", "denied" -> QrReqState.USED
        "expired" -> QrReqState.EXPIRED
        "not_found", "invalid" -> QrReqState.NOT_FOUND
        else -> QrReqState.ERROR
    }

    /** lk_qr_approve 실패를 사용자 안내 문구로 바꾼다. 서버는 예외 메시지로 이유를 준다. */
    fun approveErrorText(error: ApiError?): String {
        val e = error ?: return "승인하지 못했습니다. 잠시 뒤 다시 시도해 주세요."
        val m = ((e.code ?: "") + " " + e.message).trim()
        if (e.status == 0 || NET_RE.containsMatchIn(m)) {
            return "네트워크에 연결하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요."
        }
        val low = m.lowercase()
        return when {
            low.contains("not_authenticated") || e.status == 401 || low.contains("no-session") || low.contains("jwt") ->
                "승인하려면 먼저 이 기기에서 LK 계정으로 로그인해 주세요."
            low.contains("rate_limited") -> "승인 요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요."
            low.contains("expired") -> "승인 코드가 만료되었어요. PC 화면에서 새 코드를 만들어 주세요."
            low.contains("not_pending") -> "이미 승인되었거나 취소된 코드예요. PC 화면을 확인해 주세요."
            low.contains("not_found") -> "승인 코드를 찾을 수 없어요. PC 화면의 코드를 다시 확인해 주세요."
            else -> "승인하지 못했습니다. 잠시 뒤 다시 시도해 주세요."
        }
    }

    /** 승인 요청 실패 뒤 카드에 남길 상태. 로그인 문제는 PENDING 을 유지해 로그인 후 다시 시도하게 한다. */
    fun failureState(error: ApiError?): QrReqState {
        if (error == null) return QrReqState.ERROR
        val low = ((error.code ?: "") + " " + error.message).lowercase()
        return when {
            error.status == 401 || low.contains("not_authenticated") || low.contains("no-session") -> QrReqState.PENDING
            low.contains("expired") -> QrReqState.EXPIRED
            low.contains("not_pending") -> QrReqState.USED
            low.contains("not_found") -> QrReqState.NOT_FOUND
            else -> QrReqState.ERROR
        }
    }

    /** peek 로 얻은 상태를 승인 카드에서 보여 줄 안내 문구로. PENDING 이면 빈 문구. */
    fun stateMessage(state: QrReqState): String = when (state) {
        QrReqState.PENDING -> ""
        QrReqState.APPROVED -> "이미 승인된 코드입니다. PC 화면에서 로그인이 완료되는지 확인해 주세요."
        QrReqState.USED -> "이미 사용되었거나 취소된 코드입니다. PC 화면에서 새 코드를 만들어 주세요."
        QrReqState.EXPIRED -> "승인 코드가 만료되었어요. PC 화면에서 새 코드를 만들어 주세요."
        QrReqState.NOT_FOUND -> "승인 코드를 찾을 수 없어요. PC 화면의 8자리 코드를 다시 확인해 주세요."
        QrReqState.ERROR -> "승인 코드 상태를 확인하지 못했습니다. 잠시 뒤 다시 시도해 주세요."
    }

    /** 만료까지 남은 분(올림, 최소 1). 0 이하면 0, 시각을 모르면 null. */
    fun minutesLeft(expiresAtMs: Long, nowMs: Long = System.currentTimeMillis()): Int? {
        if (expiresAtMs <= 0L) return null
        val ms = expiresAtMs - nowMs
        if (ms <= 0L) return 0
        return ((ms + 59_999L) / 60_000L).toInt().coerceAtLeast(1)
    }

    fun quotaText(minutesLeft: Int?): String = when {
        minutesLeft == null -> "만료 시각 정보 없음"
        minutesLeft <= 0 -> "만료됨"
        else -> "약 ${minutesLeft}분 남음"
    }
}
