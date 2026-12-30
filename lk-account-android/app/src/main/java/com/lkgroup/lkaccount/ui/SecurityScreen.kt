package com.lkgroup.lkaccount.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.Fingerprint
import androidx.compose.material.icons.outlined.Key
import androidx.compose.material.icons.outlined.Logout
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.AccountViewModel
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.R
import com.lkgroup.lkaccount.data.AccountDeletion
import com.lkgroup.lkaccount.data.ErrorText
import com.lkgroup.lkaccount.data.GoldShield
import com.lkgroup.lkaccount.data.ScoreItem
import com.lkgroup.lkaccount.data.SecurityRouteMap
import com.lkgroup.lkaccount.data.SessionViewBuilder
import com.lkgroup.lkaccount.ui.theme.LkColors
import kotlinx.coroutines.launch

@Composable
fun SecurityScreen(
    state: LkUiState,
    vm: AccountViewModel,
    subKey: String?,
    onOpenSub: (String) -> Unit,
    onCloseSub: () -> Unit
) {
    if (state.session == null) return

    val destination = subKey?.let { SecurityRouteMap.destinationFor(it) }
    if (destination != null) {
        SecurityDetailScreen(
            state = state,
            vm = vm,
            destination = destination,
            onBack = onCloseSub,
            onOpenSub = onOpenSub
        )
        return
    }

    val scope = rememberCoroutineScope()
    val session = state.session ?: return
    val myDeviceId = state.identity?.deviceId ?: ""

    var confirmFactor by remember { mutableStateOf<String?>(null) }
    var confirmLogout by remember { mutableStateOf(false) }
    var recoverBusy by remember { mutableStateOf(false) }
    var recoverMsg by remember { mutableStateOf("") }
    var recoverTone by remember { mutableStateOf("") }

    val sessionsView = SessionViewBuilder.build(state.sessions, state.identity, true)
    val others = sessionsView.count { it.deviceId != myDeviceId }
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

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
    ) {
        Spacer(Modifier.height(6.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            ScreenTitle(
                title = "보안 센터",
                sub = "GOLD SHIELD — 실제 계정 상태만 점수와 배지에 반영합니다.",
                modifier = Modifier.weight(1f)
            )
            IconButton(onClick = { vm.reloadSecurity() }) {
                Icon(Icons.Outlined.Refresh, contentDescription = "새로 고침", tint = LkColors.Ink, modifier = Modifier.size(22.dp))
            }
        }

        Spacer(Modifier.height(12.dp))

        // 점수 카드
        LkCard(borderColor = LkColors.GoldLine) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.Shield, contentDescription = null, tint = LkColors.Gold, modifier = Modifier.size(17.dp))
                Spacer(Modifier.width(6.dp))
                Text("GOLD SHIELD 보안 점수", color = LkColors.Gold2, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 0.6.sp)
                Spacer(Modifier.weight(1f))
                LkPill(score.label, tone = pillToneOf(score.tone))
            }
            // 매트 3D 클레이 보안 일러스트 (흰 배경 → 카드와 자연스럽게 이어짐)
            Image(
                painter = painterResource(R.drawable.lk_clay_shield),
                contentDescription = null,
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxWidth().height(126.dp)
            )
            Spacer(Modifier.height(2.dp))
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                ScoreRing(score = score.total, size = 170.dp, stroke = 12.dp)
            }
            Spacer(Modifier.height(8.dp))
            val barColor = when (score.tone) {
                "ok" -> LkColors.Ok
                "warn" -> LkColors.Warn
                else -> LkColors.Err
            }
            Box(
                Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(LkColors.Line)
            ) {
                Box(
                    Modifier
                        .fillMaxWidth((score.total.coerceIn(0, 100)) / 100f)
                        .height(8.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(barColor)
                )
            }
            Spacer(Modifier.height(10.dp))
            Text(
                text = if (score.tips.isNotEmpty()) "권장 조치 ${score.tips.size}건 · ${score.tips.first()}" else "실제 설정 기준입니다. 권장 조치가 없습니다.",
                color = LkColors.Ink3,
                fontSize = 12.5.sp,
                lineHeight = 18.sp
            )
            Spacer(Modifier.height(10.dp))
            DividerLine()
            Spacer(Modifier.height(6.dp))
            Row(
                modifier = Modifier.fillMaxWidth().padding(top = 2.dp, bottom = 2.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "항목 ${score.items.size}개 합계 = ${score.items.sumOf { it.pts }} / 100",
                    color = LkColors.Muted,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(Modifier.weight(1f))
                Text(
                    text = "항목을 누르면 설정으로 이동",
                    color = LkColors.Muted,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
            score.items.forEach { item ->
                ScoreRow(item = item, onClick = { onOpenSub(item.key) })
            }
        }

        Spacer(Modifier.height(14.dp))

        // 기기 세션 (점수 항목 '기기 세션 관리' 상세와 같은 섹션)
        DeviceSessionsSection(state = state, vm = vm)

        Spacer(Modifier.height(14.dp))

        // 패스키
        LkCard(padding = 16.dp) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconBox(icon = Icons.Outlined.Fingerprint, size = 38.dp, iconSize = 19.dp)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Text("패스키 (지문 · 얼굴)", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                    Text("WebAuthn 패스키 로그인", color = LkColors.Muted, fontSize = 11.5.sp)
                }
                LkPill(
                    text = if (passkeysOn) "사용 가능" else "추가 설정 필요",
                    tone = if (passkeysOn) PillTone.Ok else PillTone.Warn
                )
            }
            Spacer(Modifier.height(10.dp))
            KvRow(
                label = "이 기기 생체 인증",
                value = if (state.passkeyDevice) "지원함" + if (state.fingerprintDevice) " (지문 · 얼굴)" else " (얼굴)" else "지원 안 함"
            )
            KvRow(
                label = "계정 서버 (passkeys_enabled)",
                value = when {
                    state.authSettings == null -> "확인 중"
                    passkeysOn -> "활성화됨"
                    else -> "꺼짐 · 추가 설정 필요"
                },
                valueTone = if (passkeysOn) LkColors.Ok else LkColors.Warn
            )
            KvRow(label = "등록된 패스키", value = "0개")
            Spacer(Modifier.height(8.dp))
            Text(
                text = when {
                    state.authSettings == null -> "계정 서버의 패스키 설정 상태를 확인하는 중입니다."
                    !passkeysOn -> "계정 서버의 WebAuthn(RP) 설정이 아직 꺼져 있어(passkeys_enabled=false) 지금은 패스키를 만들 수 없습니다. 서버 설정이 켜지면 등록할 수 있습니다."
                    else -> "계정 서버 패스키가 켜져 있습니다. 앱 안의 패스키 등록 화면은 서버 WebAuthn(RP)·앱 Asset Links 연결 후 제공됩니다."
                },
                color = LkColors.Ink3,
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
            Spacer(Modifier.height(8.dp))
            TextAction("패스키 설정 · 안내 열기", onClick = { onOpenSub("passkey") })
        }

        Spacer(Modifier.height(14.dp))

        // 2단계 인증 (TOTP)
        LkCard(padding = 16.dp) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconBox(icon = Icons.Outlined.Key, size = 38.dp, iconSize = 19.dp)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Text("2단계 인증 (인증 앱 · TOTP)", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                    Text("이메일 6자리 코드에 더해 인증 앱 코드", color = LkColors.Muted, fontSize = 11.5.sp)
                }
                LkPill(
                    text = when {
                        hasTotp -> "2단계 인증 켜짐"
                        state.factors != null -> "이메일 코드 사용 중"
                        state.factorsError != null -> "확인 불가 (${state.factorsError})"
                        else -> "확인 중"
                    },
                    tone = when {
                        hasTotp -> PillTone.Ok
                        state.factorsError != null -> PillTone.Warn
                        else -> PillTone.Neutral
                    }
                )
            }
            Spacer(Modifier.height(10.dp))
            val verified = state.factors?.filter { it.factorType.equals("totp", true) && it.status.equals("verified", true) } ?: emptyList()
            if (verified.isNotEmpty()) {
                verified.forEach { f ->
                    Row(
                        Modifier.fillMaxWidth().padding(vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        StatusDot("ok")
                        Spacer(Modifier.width(7.dp))
                        Column(Modifier.weight(1f)) {
                            Text(f.friendlyName.ifBlank { "인증 앱" }, color = LkColors.Ink, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            Text("등록됨 · ${f.factorType.uppercase()}", color = LkColors.Muted, fontSize = 11.5.sp)
                        }
                        SmallLineButton("해제", onClick = { confirmFactor = f.id })
                    }
                    if (confirmFactor == f.id) {
                        Spacer(Modifier.height(6.dp))
                        InlineConfirm(
                            question = "인증 앱(TOTP) 2단계 인증을 해제할까요? 해제하면 이메일 6자리 코드만으로 로그인합니다.",
                            confirmLabel = "해제",
                            onConfirm = {
                                confirmFactor = null
                                vm.unenrollFactor(f.id)
                            },
                            onCancel = { confirmFactor = null }
                        )
                    }
                }
                Spacer(Modifier.height(6.dp))
            }
            Text(
                text = "이메일 6자리 코드가 로그인과 가입 확인에 실제로 쓰입니다. 인증 앱(TOTP) 2단계 인증은 계정 서버의 MFA 설정을 켜면 등록할 수 있으며, 지금은 서버 상태를 그대로 보여 줍니다.",
                color = LkColors.Ink3,
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
            Spacer(Modifier.height(8.dp))
            TextAction("인증 앱 (TOTP) 설정 · 안내 열기", onClick = { onOpenSub("totp") })
        }

        Spacer(Modifier.height(14.dp))

        // 복구 안내
        LkCard(padding = 16.dp) {
            Text("복구 안내", color = LkColors.Ink, fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.height(10.dp))
            RecoveryItem(
                number = "01",
                title = "기기를 잃어버렸을 때",
                body = "위의 연결된 기기 세션에서 잃어버린 기기의 [원격 로그아웃]을 누르면 그 기기는 다음 확인 때 자동으로 로그아웃됩니다. 잃어버린 기기가 없다면 [다른 기기 모두 로그아웃]으로 한 번에 정리할 수 있습니다."
            )
            RecoveryItem(
                number = "02",
                title = "코드가 오지 않을 때",
                body = "스팸함을 먼저 확인하고, 이메일 6자리 코드 설정 화면의 [테스트 코드 다시 보내기]를 눌러 주세요. 너무 자주 요청하면 1분 정도 기다려야 합니다. 계속 안 오면 비밀번호 로그인을 쓸 수 있습니다."
            )
            RecoveryItem(
                number = "03",
                title = "비밀번호를 잊었을 때",
                body = "로그인 보호 화면에서 가입된 이메일로 재설정 메일을 보내 드립니다. 메일함의 링크에서 새 비밀번호를 정할 수 있습니다.",
                last = true
            )
            Spacer(Modifier.height(4.dp))
            SecondaryButton(
                text = if (recoverBusy) "메일을 보내는 중…" else "비밀번호 재설정 메일 보내기",
                onClick = {
                    if (!recoverBusy) {
                        recoverBusy = true
                        recoverMsg = ""
                        scope.launch {
                            val r = vm.recoverPassword(session.email)
                            recoverBusy = false
                            if (r.ok) {
                                recoverMsg = "비밀번호 재설정 메일을 보냈습니다. 메일함을 확인하세요."
                                recoverTone = "ok"
                            } else {
                                recoverMsg = ErrorText.auth(r.error, "재설정 메일을 보내지 못했습니다.")
                                recoverTone = "err"
                            }
                        }
                    }
                },
                enabled = session.email.isNotBlank()
            )
            if (recoverMsg.isNotBlank()) {
                Spacer(Modifier.height(10.dp))
                InlineNotice(
                    text = recoverMsg,
                    tone = if (recoverTone == "ok") PillTone.Ok else PillTone.Err,
                    icon = if (recoverTone == "ok") Icons.Outlined.CheckCircle else Icons.Outlined.WarningAmber
                )
            }
        }

        Spacer(Modifier.height(14.dp))

        // 로그아웃
        LkCard(padding = 16.dp) {
            Text("로그아웃", color = LkColors.Ink, fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.height(4.dp))
            Text(
                text = "이 기기에 저장된 LK 로그인 토큰(Android Keystore 암호화)을 삭제하고 로그인 화면으로 돌아갑니다. 다른 기기의 세션은 [다른 기기 모두 로그아웃]으로 따로 정리할 수 있습니다.",
                color = LkColors.Ink3,
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
            Spacer(Modifier.height(10.dp))
            if (!confirmLogout) {
                SecondaryButton(
                    text = "이 기기에서 로그아웃",
                    onClick = { confirmLogout = true },
                    icon = Icons.Outlined.Logout,
                    contentColor = LkColors.Err
                )
            } else {
                InlineConfirm(
                    question = "이 기기의 LK 로그인을 끝낼까요? 저장된 토큰을 삭제하고 로그인 화면으로 돌아갑니다.",
                    confirmLabel = "로그아웃",
                    onConfirm = {
                        confirmLogout = false
                        vm.signOut()
                    },
                    onCancel = { confirmLogout = false }
                )
            }
        }

        Spacer(Modifier.height(14.dp))

        // 위험 구역 — 인라인 계정 탈퇴 (팝업 없음 · 이메일 확인 + 2차 확인)
        DangerZoneCard(email = session.email, vm = vm)

        Spacer(Modifier.height(28.dp))
    }
}

@Composable
private fun ScoreRow(item: ScoreItem, onClick: () -> Unit) {
    val tint = when {
        item.ok -> LkColors.Ok
        item.pts > 0 -> LkColors.Warn
        else -> LkColors.Muted
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .clickable(onClickLabel = "${item.label} 설정으로 이동", onClick = onClick)
            .padding(vertical = 8.dp, horizontal = 2.dp),
        verticalAlignment = Alignment.Top
    ) {
        Icon(
            imageVector = if (item.ok) Icons.Outlined.CheckCircle else Icons.Outlined.ErrorOutline,
            contentDescription = null,
            tint = tint,
            modifier = Modifier.padding(top = 1.dp).size(17.dp)
        )
        Spacer(Modifier.width(8.dp))
        Column(Modifier.weight(1f)) {
            Text(item.label, color = LkColors.Ink, fontSize = 13.sp, fontWeight = FontWeight.Bold)
            Text(item.note, color = LkColors.Muted, fontSize = 11.5.sp, lineHeight = 16.sp)
        }
        Spacer(Modifier.width(6.dp))
        Text(
            "${item.pts} / ${item.max}",
            color = tint,
            fontSize = 12.sp,
            fontWeight = FontWeight.ExtraBold
        )
        Spacer(Modifier.width(2.dp))
        Icon(
            imageVector = Icons.Outlined.ChevronRight,
            contentDescription = null,
            tint = LkColors.Muted,
            modifier = Modifier.padding(top = 1.dp).size(18.dp)
        )
    }
}

@Composable
private fun DangerZoneCard(email: String, vm: AccountViewModel) {
    val scope = rememberCoroutineScope()
    var emailInput by rememberSaveable { mutableStateOf("") }
    var step by rememberSaveable { mutableStateOf(0) } // 0: 이메일 입력, 1: 영구 삭제 확인
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }

    val shape = RoundedCornerShape(18.dp)

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(LkColors.ErrSoft.copy(alpha = 0.55f))
            .border(1.dp, LkColors.Err.copy(alpha = 0.35f), shape)
            .padding(18.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Outlined.WarningAmber, contentDescription = null, tint = LkColors.Err, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(7.dp))
            Text("위험 구역 · 계정 탈퇴", color = LkColors.Err, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 0.4.sp)
        }
        Spacer(Modifier.height(6.dp))
        Text("계정 탈퇴", color = LkColors.Ink, fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold)
        Spacer(Modifier.height(4.dp))
        Text(
            text = AccountDeletion.WARNING,
            color = LkColors.Ink2,
            fontSize = 12.5.sp,
            lineHeight = 18.sp
        )
        Spacer(Modifier.height(4.dp))
        Text(
            text = "탈퇴하려면 본인 이메일을 정확히 입력한 뒤, 이어서 표시되는 빨간 [영구 삭제 확인] 버튼을 한 번 더 눌러야 합니다.",
            color = LkColors.Ink3,
            fontSize = 12.sp,
            lineHeight = 17.sp
        )
        Spacer(Modifier.height(12.dp))

        if (step == 0) {
            FieldLabel("본인 이메일 주소 (${email})")
            OutlinedTextField(
                value = emailInput,
                onValueChange = { emailInput = it.trim() },
                placeholder = { Text("계정 이메일을 정확히 입력", color = LkColors.Muted, fontSize = 14.sp) },
                singleLine = true,
                enabled = !busy,
                shape = RoundedCornerShape(12.dp),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = {
                    if (AccountDeletion.confirmMatches(email, emailInput)) {
                        error = ""
                        step = 1
                    } else {
                        error = "입력한 이메일이 현재 계정($email)과 다릅니다. 정확히 입력해 주세요."
                    }
                }),
                colors = lkFieldColors(),
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(10.dp))
            SecondaryButton(
                text = "탈퇴 진행",
                onClick = {
                    if (AccountDeletion.confirmMatches(email, emailInput)) {
                        error = ""
                        step = 1
                    } else {
                        error = "입력한 이메일이 현재 계정($email)과 다릅니다. 정확히 입력해 주세요."
                    }
                },
                enabled = emailInput.isNotBlank() && !busy,
                contentColor = LkColors.Err
            )
        } else {
            InlineConfirm(
                question = "정말 LK 계정을 영구 삭제할까요? 계정과 연동된 서비스 데이터(user_sync_data 등), 기기 세션, 외부 앱 권한 기록이 모두 삭제되며 되돌릴 수 없습니다.",
                confirmLabel = "영구 삭제 확인",
                busy = busy,
                onConfirm = {
                    if (busy) return@InlineConfirm
                    busy = true
                    error = ""
                    scope.launch {
                        val r = vm.deleteAccount(email)
                        if (!r.ok) {
                            busy = false
                            error = AccountDeletion.failureMessage(r.error)
                        }
                        // 200 이면 ViewModel 이 로컬 세션·토큰을 비우고 로그인 화면으로 전환한다.
                    }
                },
                onCancel = {
                    if (!busy) {
                        step = 0
                        error = ""
                    }
                }
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "삭제 요청은 계정 서버의 delete-account 함수로 전송됩니다. 200 응답을 받은 경우에만 이 기기의 로그인 정보를 모두 비웁니다.",
                color = LkColors.Ink3,
                fontSize = 11.5.sp,
                lineHeight = 16.sp
            )
        }

        if (error.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = error,
                tone = PillTone.Err,
                icon = Icons.Outlined.WarningAmber,
                title = "계정을 삭제하지 않았습니다"
            )
        }
    }
}

@Composable
private fun RecoveryItem(number: String, title: String, body: String, last: Boolean = false) {
    val shape = RoundedCornerShape(14.dp)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = if (last) 8.dp else 8.dp)
            .clip(shape)
            .background(LkColors.Surface2)
            .border(1.dp, LkColors.Line, shape)
            .padding(horizontal = 13.dp, vertical = 12.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(number, color = LkColors.Gold2, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 0.6.sp)
            Spacer(Modifier.width(8.dp))
            Text(title, color = LkColors.Ink, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
        }
        Spacer(Modifier.height(4.dp))
        Text(body, color = LkColors.Ink3, fontSize = 12.sp, lineHeight = 17.sp)
    }
}
