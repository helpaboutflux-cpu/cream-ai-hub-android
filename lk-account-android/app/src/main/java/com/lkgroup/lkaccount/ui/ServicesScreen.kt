package com.lkgroup.lkaccount.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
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
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.OpenInNew
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.AccountViewModel
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.data.LkService
import com.lkgroup.lkaccount.data.ServiceCatalog
import com.lkgroup.lkaccount.data.ServiceStatus
import com.lkgroup.lkaccount.data.TimeText
import com.lkgroup.lkaccount.ui.theme.LkColors

@Composable
fun ServicesScreen(state: LkUiState, vm: AccountViewModel) {
    val context = LocalContext.current
    var openFailed by remember { mutableStateOf(false) }
    val now = remember(state.syncAt, state.syncLoading) { System.currentTimeMillis() }

    val loggedIn = state.session != null
    val statuses = remember(state.syncRows, state.syncError, state.syncLoading, loggedIn, now) {
        ServiceCatalog.services.associate { svc ->
            svc.id to ServiceCatalog.status(svc, loggedIn, state.syncRows, state.syncError, now)
        }
    }
    val rows = state.syncRows
    val synced = statuses.values.count { it.tone == "ok" || it.tone == "warn" }
    val latest = rows?.maxOfOrNull { it.updatedAtMs } ?: 0L

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
    ) {
        Spacer(Modifier.height(6.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            ScreenTitle(
                title = "연결된 서비스",
                sub = "LK 계정 하나로 이어지는 서비스와 최근 동기화 상태입니다.",
                modifier = Modifier.weight(1f)
            )
            IconButton(onClick = {
                openFailed = false
                vm.loadSync()
                vm.loadSettings()
            }) {
                Icon(Icons.Outlined.Refresh, contentDescription = "새로 고침", tint = LkColors.Ink, modifier = Modifier.size(22.dp))
            }
        }

        Spacer(Modifier.height(12.dp))

        when {
            state.syncRows == null && state.syncError == null -> InlineNotice(
                text = "계정 서버에서 동기화 기록을 읽는 중입니다…",
                tone = PillTone.Neutral,
                icon = Icons.Outlined.Sync,
                title = "확인 중"
            )

            state.syncError != null -> InlineNotice(
                text = "동기화 기록을 불러오지 못했습니다. (오류 코드: ${state.syncError}) 잠시 뒤 새로 고침을 눌러 주세요.",
                tone = PillTone.Err,
                icon = Icons.Outlined.WarningAmber,
                title = "오류"
            )

            synced > 0 -> InlineNotice(
                text = "저장된 항목 ${rows?.size ?: 0}개 · 마지막 동기화 ${TimeText.whenShort(latest)} · 정상 작동 중",
                tone = PillTone.Ok,
                icon = Icons.Outlined.Sync,
                title = "정상 · $synced / ${ServiceCatalog.services.size}개 서비스"
            )

            else -> InlineNotice(
                text = "아직 이 계정에 저장된 동기화 데이터가 없습니다. 앱에서 로그인해 동기화하면 여기에 표시됩니다.",
                tone = PillTone.Neutral,
                icon = Icons.Outlined.Sync,
                title = "동기화 기록 없음"
            )
        }

        Spacer(Modifier.height(12.dp))

        LkCard(padding = 0.dp) {
            ServiceCatalog.services.forEachIndexed { index, svc ->
                if (index > 0) DividerLine(Modifier.padding(horizontal = 14.dp))
                val st = statuses[svc.id] ?: return@forEachIndexed
                ServiceRow(
                    svc = svc,
                    status = st,
                    onOpen = {
                        if (!openUrl(context, svc.link)) openFailed = true
                    }
                )
            }
        }

        if (openFailed) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = "브라우저를 열 수 없습니다. 기본 브라우저가 설치되어 있는지 확인해 주세요.",
                tone = PillTone.Warn,
                icon = Icons.Outlined.WarningAmber
            )
        }

        Spacer(Modifier.height(12.dp))
        Text(
            text = "동기화 상태는 계정 서버(user_sync_data)의 최근 기록을 그대로 보여 줍니다. [열기]를 누르면 해당 서비스의 화면이 브라우저에서 열립니다.",
            color = LkColors.Muted,
            fontSize = 11.5.sp,
            lineHeight = 17.sp
        )
        Spacer(Modifier.height(28.dp))
    }
}

@Composable
private fun ServiceRow(svc: LkService, status: ServiceStatus, onOpen: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onOpen
            )
            .padding(horizontal = 14.dp, vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconBox(icon = serviceIcon(svc.icon))
        Spacer(Modifier.width(11.dp))
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(svc.name, color = LkColors.Ink, fontSize = 14.5.sp, fontWeight = FontWeight.Bold)
                if (status.tone == "ok" || status.tone == "warn" || status.tone == "err") {
                    Spacer(Modifier.width(7.dp))
                    StatusDot(status.tone)
                }
            }
            Spacer(Modifier.height(2.dp))
            Text(status.label, color = LkColors.Ink3, fontSize = 12.sp, lineHeight = 16.sp)
            Spacer(Modifier.height(2.dp))
            Text(svc.desc, color = LkColors.Muted, fontSize = 11.5.sp, lineHeight = 16.sp)
        }
        Spacer(Modifier.width(8.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("열기", color = LkColors.Ink, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.width(2.dp))
            Icon(Icons.Outlined.OpenInNew, contentDescription = null, tint = LkColors.Gold2, modifier = Modifier.size(15.dp))
        }
    }
}
