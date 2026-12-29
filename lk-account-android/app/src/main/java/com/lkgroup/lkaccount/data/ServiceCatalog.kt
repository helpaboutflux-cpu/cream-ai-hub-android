package com.lkgroup.lkaccount.data

/** LK 계정으로 이어지는 실제 서비스와 user_sync_data 키 접두사. */
data class LkService(
    val id: String,
    val name: String,
    val prefix: String,
    val icon: String,
    val desc: String,
    val link: String
)

data class ServiceStatus(
    val tone: String,
    val label: String,
    val badge: String,
    val ts: Long,
    val count: Int
)

object ServiceCatalog {
    private const val W = LkConfig.WEB_BASE

    val services: List<LkService> = listOf(
        LkService(
            id = "velomusic",
            name = "VeloMusic",
            prefix = "velomusic:",
            icon = "music",
            desc = "좋아요·재생목록·감상 기록을 velomusic:v1 로 동기화합니다.",
            link = W + "velomusic-web/index.html"
        ),
        LkService(
            id = "creamy-browser",
            name = "Creamy Browser",
            prefix = "creamy:",
            icon = "browser",
            desc = "탭·설정·페어링을 creamy:* 로 동기화합니다. PC·모바일 브라우저.",
            link = W + "creamy-browser.html"
        ),
        LkService(
            id = "velostore",
            name = "Velo Store",
            prefix = "velostore:",
            icon = "store",
            desc = "기기 목록과 포털 설정을 LK 계정에 저장합니다.",
            link = W + "velo-store/"
        ),
        LkService(
            id = "haze",
            name = "Haze",
            prefix = "haze:",
            icon = "cloud",
            desc = "리퀴드 글라스 디자인의 YouTube 미디어 앱.",
            link = W + "velo-store/"
        ),
        LkService(
            id = "kite",
            name = "Kite",
            prefix = "kite:",
            icon = "kite",
            desc = "드래그로 조립하는 독자 노코드 웹 빌더.",
            link = LkConfig.URL_KITE
        ),
        LkService(
            id = "rainbowclass",
            name = "Rainbow Class",
            prefix = "rainbowclass:",
            icon = "book",
            desc = "학습 진도와 기록을 rainbowclass:v1 로 동기화합니다.",
            link = W + "rainbow-class/index.html"
        ),
        LkService(
            id = "stonearena",
            name = "스톤 아레나",
            prefix = "stonearena:",
            icon = "arena",
            desc = "재화·진행·스톤 레벨을 stonearena:v1 로 동기화합니다.",
            link = W + "stone-arena-next/index.html"
        ),
        LkService(
            id = "velomaps",
            name = "Velo Maps",
            prefix = "velomaps:",
            icon = "map",
            desc = "저장한 장소와 지도 설정을 이어서 씁니다.",
            link = W + "velomaps-web/index.html"
        ),
        LkService(
            id = "lk",
            name = "LK 계정",
            prefix = "lk:",
            icon = "shield",
            desc = "계정 설정과 보안 상태. 지금 보고 있는 계정입니다.",
            link = LkConfig.URL_LK_INTRO
        )
    )

    /** 홈에 간추려 보여 줄 서비스. */
    val homeIds: List<String> = listOf("velomusic", "creamy-browser", "velostore", "rainbowclass")

    fun byId(id: String): LkService? = services.firstOrNull { it.id == id }

    fun status(
        svc: LkService,
        loggedIn: Boolean,
        rows: List<SyncRow>?,
        error: String?,
        nowMs: Long
    ): ServiceStatus {
        if (!loggedIn) return ServiceStatus("", "로그인하면 동기화", "로그인 전", 0, 0)
        if (error != null) return ServiceStatus("err", "오류 코드 $error", "오류", 0, 0)
        if (rows == null) return ServiceStatus("", "확인 중…", "확인 중", 0, 0)
        val mine = rows.filter { it.key.startsWith(svc.prefix) }
        if (mine.isEmpty()) return ServiceStatus("", "동기화 기록 없음", "기록 없음", 0, 0)
        val latest = mine.maxOf { it.updatedAtMs }
        val fresh = latest > 0 && (nowMs - latest) < 24 * 3600_000L
        val label = buildString {
            append("동기화 완료 · ")
            append(TimeText.ago(latest, nowMs))
            if (mine.size > 1) append(" · ${mine.size}개 항목")
        }
        return ServiceStatus(
            tone = if (fresh) "ok" else "warn",
            label = label,
            badge = if (fresh) "동기화 완료" else "지연",
            ts = latest,
            count = mine.size
        )
    }
}
