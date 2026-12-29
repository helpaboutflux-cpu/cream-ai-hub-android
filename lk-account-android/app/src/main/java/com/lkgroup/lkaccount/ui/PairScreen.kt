package com.lkgroup.lkaccount.ui

import android.content.ClipboardManager
import android.content.Context
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.ContentPaste
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.AccountViewModel
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.PairOutcome
import com.lkgroup.lkaccount.data.PairParser
import com.lkgroup.lkaccount.data.TimeText
import com.lkgroup.lkaccount.ui.theme.LkColors

@Composable
fun PairScreen(
    state: LkUiState,
    vm: AccountViewModel,
    onBack: () -> Unit,
    onDone: () -> Unit
) {
    val context = LocalContext.current
    var manual by rememberSaveable { mutableStateOf("") }
    var scanning by remember { mutableStateOf(false) }
    var pasteMsg by remember { mutableStateOf("") }

    BackHandler(enabled = scanning) { scanning = false }

    if (scanning) {
        QrScannerScreen(
            onResult = { text ->
                scanning = false
                manual = text
                vm.submitPairText(text)
            },
            onCancel = { scanning = false }
        )
        return
    }

    val outcome = state.pair.outcome
    val currentEmail = state.session?.email ?: ""

    Scaffold(
        containerColor = LkColors.Bg,
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        topBar = {
            Surface(color = LkColors.Bg) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .statusBarsPadding()
                        .padding(start = 8.dp, end = 16.dp, top = 8.dp, bottom = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "뒤로", tint = LkColors.Ink)
                    }
                    Spacer(Modifier.width(2.dp))
                    Text("QR 기기 페어링", color = LkColors.Ink, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.3).sp)
                }
            }
        }
    ) { inner ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(inner)
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
        ) {
            Spacer(Modifier.height(6.dp))

            LkCard(padding = 18.dp) {
                SectionLabel("기기 페어링 · 로그인 승인")
                Spacer(Modifier.height(6.dp))
                Text(
                    "다른 기기의 LK 로그인을 이 기기로 승인합니다",
                    color = LkColors.Ink,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.4).sp,
                    lineHeight = 24.sp
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    "Creamy Browser PC의 설정 > 다른 기기로 로그인(QR 페어링) 화면에서 QR 코드를 스캔하거나 연결 문구를 붙여넣으면, 같은 LK 계정으로 이 기기의 로그인이 승인됩니다.",
                    color = LkColors.Ink3,
                    fontSize = 13.sp,
                    lineHeight = 19.sp
                )
                Spacer(Modifier.height(12.dp))
                InlineNotice(
                    text = "QR과 연결 문구에는 로그인 세션이 담겨 있습니다. 타인에게 보여 주거나 공유하지 마세요.",
                    tone = PillTone.Warn,
                    icon = Icons.Outlined.Lock
                )
            }

            Spacer(Modifier.height(12.dp))

            PrimaryButton(
                text = "카메라로 QR 스캔",
                onClick = {
                    pasteMsg = ""
                    scanning = true
                },
                icon = Icons.Outlined.QrCodeScanner
            )
            Spacer(Modifier.height(8.dp))
            SecondaryButton(
                text = "클립보드에서 연결 문구 붙여넣기",
                onClick = {
                    val text = readClipboard(context)
                    if (text.isNullOrBlank()) {
                        pasteMsg = "클립보드에 문구가 없습니다. PC에서 [연결 문구 복사]를 누른 뒤 다시 시도해 주세요."
                    } else {
                        pasteMsg = ""
                        manual = text.trim()
                        vm.submitPairText(text)
                    }
                },
                icon = Icons.Outlined.ContentPaste
            )
            if (pasteMsg.isNotBlank()) {
                Spacer(Modifier.height(8.dp))
                InlineNotice(text = pasteMsg, tone = PillTone.Warn, icon = Icons.Outlined.WarningAmber)
            }

            Spacer(Modifier.height(12.dp))

            LkCard(padding = 16.dp) {
                FieldLabel("연결 문구 직접 입력")
                OutlinedTextField(
                    value = manual,
                    onValueChange = { manual = it },
                    placeholder = {
                        Text(
                            "creamy-pair:#access_token=…",
                            color = LkColors.Muted,
                            fontSize = 12.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    },
                    enabled = !state.pair.checking && !state.pair.approving,
                    shape = RoundedCornerShape(12.dp),
                    textStyle = androidx.compose.ui.text.TextStyle(
                        color = LkColors.Ink,
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Monospace,
                        lineHeight = 17.sp
                    ),
                    colors = lkFieldColors(),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                SecondaryButton(
                    text = "문구 검증",
                    onClick = { vm.submitPairText(manual) },
                    enabled = manual.isNotBlank(),
                    loading = state.pair.checking
                )
            }

            Spacer(Modifier.height(12.dp))

            when {
                state.pair.checking -> InlineNotice(
                    text = "페어링 문구를 계정 서버에서 확인하는 중입니다…",
                    tone = PillTone.Neutral,
                    icon = Icons.Outlined.Sync,
                    title = "검증 중"
                )

                outcome is PairOutcome.Invalid -> InlineNotice(
                    text = outcome.message,
                    tone = PillTone.Err,
                    icon = Icons.Outlined.ErrorOutline,
                    title = "승인할 수 없음"
                )

                outcome is PairOutcome.Lkid -> InlineNotice(
                    text = "LK 계정 웹의 기기 간편 로그인 코드(lkid://login?approve=${PairParser.formatCode(outcome.code)})입니다. 8자리 코드 형식은 확인했습니다. 다만 다른 기기의 실제 승인 채널은 아직 계정 서버에 연결되지 않아 이 앱에서는 승인할 수 없습니다. PC 브라우저의 auth.html#login QR 로그인 화면에서 코드를 확인해 주세요.",
                    tone = PillTone.Warn,
                    icon = Icons.Outlined.Info,
                    title = "웹 QR 코드 · 서버 승인 채널 없음"
                )

                outcome is PairOutcome.Ready -> {
                    val different = currentEmail.isNotBlank() && currentEmail != outcome.email
                    LkCard(padding = 18.dp, borderColor = LkColors.GoldLine) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            IconBox(icon = Icons.Outlined.VerifiedUser, tint = LkColors.Gold2, bg = LkColors.GoldSoft, border = LkColors.GoldLine)
                            Spacer(Modifier.width(10.dp))
                            Column(Modifier.weight(1f)) {
                                SectionLabel("승인할 기기 세션")
                                Spacer(Modifier.height(2.dp))
                                Text("Creamy Browser PC 페어링 코드", color = LkColors.Ink, fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold)
                            }
                            LkPill("검증됨", PillTone.Ok, Icons.Outlined.CheckCircle)
                        }
                        Spacer(Modifier.height(12.dp))
                        KvRow("LK 계정", outcome.email.ifBlank { "이메일 정보 없음" })
                        KvRow(
                            "토큰 상태",
                            if (outcome.refreshed) "만료되어 refresh_token으로 갱신됨" else "유효함 · 계정 서버에서 확인",
                            valueTone = if (outcome.refreshed) LkColors.Warn else LkColors.Ok
                        )
                        KvRow(
                            "남은 시간",
                            outcome.expiresInSec?.let { "약 ${maxOf(1, it / 60)}분 남음" } ?: "표시 없음 (기본 60분)"
                        )
                        if (different) {
                            Spacer(Modifier.height(8.dp))
                            InlineNotice(
                                text = "지금 ${currentEmail} 계정으로 로그인되어 있습니다. 승인하면 이 기기의 로그인 계정이 ${outcome.email} 계정으로 바뀝니다.",
                                tone = PillTone.Warn,
                                icon = Icons.Outlined.WarningAmber,
                                title = "다른 계정으로 전환"
                            )
                        }
                        Spacer(Modifier.height(12.dp))
                        PrimaryButton(
                            text = "이 기기에서 로그인 승인",
                            onClick = { vm.approvePair() },
                            loading = state.pair.approving,
                            icon = Icons.Outlined.VerifiedUser
                        )
                        Spacer(Modifier.height(2.dp))
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                            TextAction(
                                text = "취소",
                                onClick = { vm.resetPair() },
                                enabled = !state.pair.approving
                            )
                        }
                    }
                }

                outcome is PairOutcome.Approved -> {
                    LkCard(padding = 20.dp, borderColor = LkColors.GoldLine, color = LkColors.Surface) {
                        Icon(
                            Icons.Outlined.CheckCircle,
                            contentDescription = null,
                            tint = LkColors.Ok,
                            modifier = Modifier.size(34.dp)
                        )
                        Spacer(Modifier.height(8.dp))
                        Text("로그인 승인 완료", color = LkColors.Ink, fontSize = 19.sp, fontWeight = FontWeight.ExtraBold)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            "${outcome.email} 계정으로 이 기기가 연결되었습니다. 보안 센터의 연결된 기기 목록에 '이 기기'로 표시됩니다.",
                            color = LkColors.Ink3,
                            fontSize = 13.sp,
                            lineHeight = 19.sp
                        )
                        Spacer(Modifier.height(14.dp))
                        PrimaryButton(text = "홈으로 가기", onClick = onDone)
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
            Text(
                text = "이 기기의 세션은 Android Keystore로 암호화해 저장합니다. 승인 후 보안 센터의 연결된 기기에서 언제든 원격 로그아웃할 수 있습니다.",
                color = LkColors.Muted,
                fontSize = 11.5.sp,
                lineHeight = 17.sp,
                textAlign = TextAlign.Start,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(28.dp))
        }
    }
}

private fun readClipboard(context: Context): String? {
    return try {
        val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return null
        val clip = cm.primaryClip ?: return null
        if (clip.itemCount == 0) return null
        clip.getItemAt(0).coerceToText(context)?.toString()
    } catch (e: Exception) {
        null
    }
}
