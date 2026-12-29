package com.lkgroup.lkaccount.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.Devices
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.AccountViewModel
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.data.GoldShield
import com.lkgroup.lkaccount.data.ServiceCatalog
import com.lkgroup.lkaccount.data.SessionViewBuilder
import com.lkgroup.lkaccount.data.TimeText
import com.lkgroup.lkaccount.ui.theme.LkColors

@Composable
fun HomeScreen(
    state: LkUiState,
    vm: AccountViewModel,
    onTab: (String) -> Unit,
    onOpenPair: () -> Unit
) {
    val context = LocalContext.current
    val session = state.session ?: return
    val now = remember(state.syncAt, state.sessionsAt) { System.currentTimeMillis() }

    val sessionsView = SessionViewBuilder.build(state.sessions, state.identity, true)
    val others = sessionsView.count { it.deviceId != state.identity?.deviceId }
    val activeGrants = state.grants?.count { it.revokedAt == null } ?: 0
    val hasTotp = state.factors?.any { it.factorType.equals("totp", true) && it.status.equals("verified", true) } == true
    val passkeysOn = state.authSettings?.passkeysEnabled == true
    val score = remember(
        session.emailConfirmed, session.provider, hasTotp, others, activeGrants, passkeysOn
    ) {
        GoldShield.compute(
            emailConfirmed = session.emailConfirmed,
            provider = session.provider,
            hasVerifiedTotp = hasTotp,
            otherDevices = others,
            activeGrants = activeGrants,
            passkeysEnabled = passkeysOn
        )
    }

    val statuses = remember(state.syncRows, state.syncError, state.syncLoading, now) {
        ServiceCatalog.services.associate { svc ->
            svc.id to ServiceCatalog.status(svc, true, state.syncRows, state.syncError, now)
        }
    }
    val syncedCount = statuses.values.count { it.tone == "ok" || it.tone == "warn" }

    val displayName = session.displayName.ifBlank { session.email.substringBefore('@') }
    val initial = displayName.firstOrNull()?.uppercaseChar()?.toString() ?: "L"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
    ) {
        Spacer(Modifier.height(6.dp))

        // 계정 카드
        LkCard(padding = 16.dp) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier.size(46.dp).clip(CircleShape).background(LkColors.Ink),
                    contentAlignment = Alignment.Center
                ) {
                    Text(initial, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 18.sp)
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    Text(displayName, color = LkColors.Ink, fontSize = 16.sp, fontWeight = FontWeight.ExtraBold)
                    Spacer(Modifier.height(2.dp))
                    Text(session.email, color = LkColors.Muted, fontSize = 12.5.sp)
                }
                Spacer(Modifier.width(8.dp))
                LkPill(
                    text = if (session.emailConfirmed) "이메일 인증 완료" else "이메일 인증 대기",
                    tone = if (session.emailConfirmed) PillTone.Ok else PillTone.Warn
                )
            }
        }

        Spacer(Modifier.height(12.dp))

        // GOLD SHIELD 보안 점수 카드
        LkCard(borderColor = LkColors.GoldLine) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.Shield, contentDescription = null, tint = LkColors.Gold, modifier = Modifier.size(17.dp))
                Spacer(Modifier.width(6.dp))
                Text("GOLD SHIELD", color = LkColors.Gold2, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 0.8.sp)
                Spacer(Modifier.weight(1f))
                LkPill(score.label, tone = pillToneOf(score.tone))
            }
            Spacer(Modifier.height(8.dp))
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                ScoreRing(score = score.total, size = 178.dp, stroke = 12.dp)
            }
            Spacer(Modifier.height(4.dp))
            Text(
                text = "보안 점수 ${score.total} / 100 · ${score.label}",
                color = LkColors.Ink,
                fontSize = 15.sp,
                fontWeight = FontWeight.ExtraBold,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = if (score.tips.isNotEmpty()) "권장 조치: ${score.tips.first()}" else "권장 조치가 없습니다. 지금 상태를 유지하세요.",
                color = LkColors.Muted,
                fontSize = 12.sp,
                lineHeight = 17.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(12.dp))
            SecondaryButton(text = "보안 센터에서 자세히", onClick = { onTab("security") })
        }

        Spacer(Modifier.height(12.dp))

        // 빠른 작업
        LkCard(padding = 6.dp) {
            QuickRow(
                icon = Icons.Outlined.QrCodeScanner,
                title = "QR 기기 승인",
                sub = "다른 기기(PC Creamy Browser)의 QR을 스캔해 이 기기를 로그인 승인합니다.",
                onClick = onOpenPair
            )
            DividerLine(Modifier.padding(horizontal = 14.dp))
            QuickRow(
                icon = Icons.Outlined.Devices,
                title = "연결된 기기",
                sub = if (sessionsView.isEmpty()) "세션 정보를 확인하는 중…" else "${sessionsView.size}대 · 이 기기 포함 · 다른 기기 ${others}대",
                onClick = { onTab("security") }
            )
            DividerLine(Modifier.padding(horizontal = 14.dp))
            QuickRow(
                icon = Icons.Outlined.Sync,
                title = "연결된 서비스",
                sub = when {
                    state.syncError != null -> "동기화 기록을 불러오지 못했습니다. (오류 코드: ${state.syncError})"
                    state.syncRows == null -> "동기화 상태를 확인하는 중…"
                    else -> "$syncedCount / ${ServiceCatalog.services.size}개 서비스 동기화 중"
                },
                onClick = { onTab("services") }
            )
        }

        Spacer(Modifier.height(18.dp))

        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            SectionLabel("연결된 서비스")
            Spacer(Modifier.weight(1f))
            TextAction("모두 보기", onClick = { onTab("services") })
        }
        Spacer(Modifier.height(6.dp))
        LkCard(padding = 6.dp) {
            ServiceCatalog.homeIds.forEachIndexed { index, id ->
                val svc = ServiceCatalog.byId(id) ?: return@forEachIndexed
                val st = statuses[id] ?: return@forEachIndexed
                if (index > 0) DividerLine(Modifier.padding(horizontal = 14.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null
                        ) { openUrl(context, svc.link) }
                        .padding(horizontal = 12.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconBox(icon = serviceIcon(svc.icon))
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f)) {
                        Text(svc.name, color = LkColors.Ink, fontSize = 14.5.sp, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(2.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            StatusDot(st.tone)
                            Spacer(Modifier.width(5.dp))
                            Text(st.label, color = LkColors.Ink3, fontSize = 12.sp)
                        }
                    }
                    Spacer(Modifier.width(8.dp))
                    LkPill(st.badge, tone = when (st.tone) {
                        "ok" -> PillTone.Ok
                        "warn" -> PillTone.Warn
                        "err" -> PillTone.Err
                        else -> PillTone.Neutral
                    })
                }
            }
        }

        Spacer(Modifier.height(18.dp))

        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            SectionLabel("최근 업데이트 소식")
            Spacer(Modifier.weight(1f))
            TextAction("업데이트 · FAQ 보기", onClick = { onTab("info") })
        }
        Spacer(Modifier.height(6.dp))
        LkCard(padding = 16.dp) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                LkPill("2026-12-29", PillTone.Gold)
                Spacer(Modifier.width(8.dp))
                LkPill("Android v1.0.0", PillTone.Neutral)
            }
            Spacer(Modifier.height(10.dp))
            Text(
                "옵시디언 블랙 + GOLD SHIELD 디자인 전면 개편",
                color = LkColors.Ink,
                fontSize = 14.5.sp,
                fontWeight = FontWeight.ExtraBold,
                lineHeight = 20.sp
            )
            Spacer(Modifier.height(4.dp))
            Text(
                "로그인·OAuth 동의 화면을 다시 만들고 계정 설정을 5개 영역으로 정리했습니다. QR 로그인, 동기화 허브, 앱별 권한 스코프 토글과 LK 계정 소개 페이지를 추가했고, 이번에 안드로이드 앱 v1.0.0이 Velo Store에 공개되었습니다.",
                color = LkColors.Ink3,
                fontSize = 12.5.sp,
                lineHeight = 18.sp
            )
        }

        Spacer(Modifier.height(14.dp))
        Text(
            text = "마지막 동기화 확인 ${TimeText.whenShort(state.syncAt)} · 계정 세션 ${TimeText.remaining(session.expiresAt)}",
            color = LkColors.Muted,
            fontSize = 11.sp,
            modifier = Modifier.fillMaxWidth(),
            textAlign = TextAlign.Center
        )
        Spacer(Modifier.height(28.dp))
    }
}

@Composable
private fun QuickRow(
    icon: ImageVector,
    title: String,
    sub: String,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick
            )
            .padding(horizontal = 12.dp, vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconBox(icon = icon)
        Spacer(Modifier.width(11.dp))
        Column(Modifier.weight(1f)) {
            Text(title, color = LkColors.Ink, fontSize = 14.5.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(2.dp))
            Text(sub, color = LkColors.Muted, fontSize = 11.5.sp, lineHeight = 16.sp)
        }
        Spacer(Modifier.width(6.dp))
        Icon(Icons.Outlined.ChevronRight, contentDescription = null, tint = LkColors.Muted, modifier = Modifier.size(20.dp))
    }
}
