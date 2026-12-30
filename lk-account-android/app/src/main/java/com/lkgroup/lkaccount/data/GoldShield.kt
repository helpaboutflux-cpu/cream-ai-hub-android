package com.lkgroup.lkaccount.data

data class ScoreItem(
    val key: String,
    val label: String,
    val note: String,
    val pts: Int,
    val max: Int
) {
    val ok: Boolean get() = pts >= max
}

data class ScoreResult(
    val total: Int,
    val label: String,
    val tone: String,
    val items: List<ScoreItem>,
    val tips: List<String>
)

/**
 * GOLD SHIELD 보안 점수 — 웹 `lk-account.js` 의 scoreModel() 과 같은 100점 배분을 쓴다.
 * 점수와 배지는 실제로 켜져 있는 기능만 반영하고, 서버 설정이 필요한 기능은 0점 처리한 채
 * 그대로 "추가 설정 필요" 로 안내한다.
 *
 * 항목은 7개이며 배점 합은 100점이다(이메일 20 · 로그인 15 · 6자리 코드 15 · TOTP 10 ·
 * 패스키 20 · 기기 세션 10 · 외부 앱 권한 10). 총점은 항상 items.sumOf { it.pts } 로 계산한다.
 * (스크린샷에서 6개 항목 합 60이 70점과 달라 보인 것은 화면 아래로 잘린 7번째
 *  "외부 앱 권한 10/10" 이 빠져서다.)
 */
object GoldShield {
    fun compute(
        emailConfirmed: Boolean,
        provider: String,
        hasVerifiedTotp: Boolean,
        otherDevices: Int,
        activeGrants: Int,
        passkeysEnabled: Boolean
    ): ScoreResult {
        val loginOk = provider == "google" || provider == "email"
        val others = otherDevices.coerceAtLeast(0)
        val grants = activeGrants.coerceAtLeast(0)
        val items = listOf(
            ScoreItem(
                key = "email",
                label = "이메일 인증",
                note = if (emailConfirmed) "이메일 인증을 마쳤습니다." else "이메일 인증이 아직 남아 있습니다.",
                pts = if (emailConfirmed) 20 else 0,
                max = 20
            ),
            ScoreItem(
                key = "login",
                label = "로그인 보호",
                note = if (provider == "google") "Google 계정 보안으로 로그인합니다." else "비밀번호(6자 이상)로 로그인합니다.",
                pts = if (loginOk) 15 else 0,
                max = 15
            ),
            ScoreItem(
                key = "emailcode",
                label = "이메일 6자리 코드",
                note = "가입 확인과 코드 로그인에 실제로 쓰입니다.",
                pts = 15,
                max = 15
            ),
            ScoreItem(
                key = "totp",
                label = "인증 앱 (TOTP) 2단계 인증",
                note = if (hasVerifiedTotp) "인증 앱이 등록되어 있습니다." else "계정 서버 MFA 설정 후 등록할 수 있습니다.",
                pts = if (hasVerifiedTotp) 10 else 0,
                max = 10
            ),
            ScoreItem(
                key = "passkey",
                label = "패스키 (지문 · 얼굴)",
                note = if (passkeysEnabled) "계정 서버 패스키가 켜져 있습니다." else "계정 서버 WebAuthn(RP) 설정 전이라 점수에 아직 넣지 않습니다.",
                pts = if (passkeysEnabled) 20 else 0,
                max = 20
            ),
            ScoreItem(
                key = "devices",
                label = "기기 세션 관리",
                note = if (others == 0) "다른 기기에서 로그인된 세션이 없습니다." else "다른 기기 세션 ${others}대가 로그인되어 있습니다.",
                pts = when {
                    others == 0 -> 10
                    others == 1 -> 6
                    else -> 3
                },
                max = 10
            ),
            ScoreItem(
                key = "grants",
                label = "외부 앱 권한",
                note = if (grants == 0) "내 계정을 쓰는 외부 앱이 없습니다." else "연결된 외부 앱 ${grants}개 — 쓰지 않는 앱은 해제하세요.",
                pts = when {
                    grants == 0 -> 10
                    grants <= 2 -> 7
                    else -> 4
                },
                max = 10
            )
        )
        val total = items.sumOf { it.pts }
        val label = when {
            total >= 80 -> "안전"
            total >= 55 -> "주의"
            else -> "위험"
        }
        val tone = when {
            total >= 80 -> "ok"
            total >= 55 -> "warn"
            else -> "err"
        }
        val tips = items.filter { !it.ok }.map {
            when (it.key) {
                "passkey" -> "패스키는 계정 서버 WebAuthn(RP) 설정 후 등록할 수 있습니다."
                "totp" -> "인증 앱(TOTP)은 계정 서버 MFA를 켜면 등록할 수 있습니다."
                "devices" -> "쓰지 않는 기기는 보안 센터의 연결된 기기에서 원격 로그아웃하세요."
                "grants" -> "쓰지 않는 외부 앱은 권한을 해제하세요."
                else -> it.note
            }
        }
        return ScoreResult(total, label, tone, items, tips)
    }
}

/** GOLD SHIELD 점수 항목을 누르면 이동하는 보안 설정 화면. */
enum class SecurityDestination(
    val key: String,
    val title: String,
    val subtitle: String
) {
    EMAIL("email", "이메일 인증", "이메일 인증 상태와 인증 메일 다시 보내기"),
    PASSWORD("login", "로그인 보호", "비밀번호 변경과 재설정"),
    EMAIL_CODE("emailcode", "이메일 6자리 코드", "6자리 코드 테스트와 다시 보내기"),
    TOTP("totp", "인증 앱 (TOTP) 2단계 인증", "인증 앱 등록과 해제"),
    PASSKEY("passkey", "패스키 (지문 · 얼굴)", "패스키 상태와 등록 안내"),
    DEVICES("devices", "기기 세션 관리", "연결된 기기 세션과 원격 로그아웃"),
    GRANTS("grants", "외부 앱 권한", "계정을 쓰는 외부 앱과 권한 해제")
}

/** 점수 항목 key → 보안 설정 화면 매핑. */
object SecurityRouteMap {
    fun destinationFor(itemKey: String): SecurityDestination? =
        SecurityDestination.entries.firstOrNull { it.key == itemKey }

    /** 점수 항목 순서대로 이동 가능한 모든 key. */
    val itemKeys: List<String> = ScoreKeys.ALL
}

/** score items 의 key 목록(테스트와 라우팅 검증에 함께 쓴다). */
object ScoreKeys {
    const val EMAIL = "email"
    const val LOGIN = "login"
    const val EMAIL_CODE = "emailcode"
    const val TOTP = "totp"
    const val PASSKEY = "passkey"
    const val DEVICES = "devices"
    const val GRANTS = "grants"
    val ALL = listOf(EMAIL, LOGIN, EMAIL_CODE, TOTP, PASSKEY, DEVICES, GRANTS)
}

/** 연결된 기기 목록 — 서버 목록에 이 기기가 없으면 '이 기기' 행을 앞에 붙여 보여 준다. */
object SessionViewBuilder {
    fun build(remote: List<DeviceSession>?, me: DeviceIdentity?, loggedIn: Boolean): List<DeviceSession> {
        if (!loggedIn) return emptyList()
        val list = (remote ?: emptyList()).filter { it.revokedAt == null }.toMutableList()
        if (me != null && list.none { it.deviceId == me.deviceId }) {
            val now = System.currentTimeMillis()
            list.add(
                0,
                DeviceSession(
                    deviceId = me.deviceId,
                    deviceType = me.type,
                    os = me.os,
                    browser = me.browser,
                    screen = me.screen,
                    tz = me.tz,
                    appName = me.appName,
                    firstSeenAt = now,
                    lastSeenAt = now,
                    revokedAt = null
                )
            )
        }
        return list.sortedWith(
            compareByDescending<DeviceSession> { it.deviceId == me?.deviceId }
                .thenByDescending { it.lastSeenAt }
        )
    }
}
