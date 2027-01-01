package com.lkgroup.lkaccount.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Computer
import androidx.compose.material.icons.outlined.Extension
import androidx.compose.material.icons.outlined.Fingerprint
import androidx.compose.material.icons.outlined.Key
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Logout
import androidx.compose.material.icons.outlined.MailOutline
import androidx.compose.material.icons.outlined.PhoneAndroid
import androidx.compose.material.icons.outlined.Pin
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.AccountViewModel
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.data.DeviceSession
import com.lkgroup.lkaccount.data.AuthRules
import com.lkgroup.lkaccount.data.ErrorText
import com.lkgroup.lkaccount.data.LkConfig
import com.lkgroup.lkaccount.data.SecurityDestination
import com.lkgroup.lkaccount.data.SecurityRouteMap
import com.lkgroup.lkaccount.data.SessionViewBuilder
import com.lkgroup.lkaccount.data.TimeText
import com.lkgroup.lkaccount.data.TotpEnroll
import com.lkgroup.lkaccount.ui.theme.LkColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** 웹 LK 계정의 보안 설정 화면 주소(설정 모드 · 보안 탭). */
fun webSecurityUrl(): String = LkConfig.URL_LK_INTRO + "?settings=1#security"

@Composable
fun SecurityDetailScreen(
    state: LkUiState,
    vm: AccountViewModel,
    destination: SecurityDestination,
    onBack: () -> Unit,
    onOpenSub: (String) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
    ) {
        Spacer(Modifier.height(4.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack, modifier = Modifier.size(38.dp)) {
                Icon(
                    imageVector = Icons.AutoMirrored.Outlined.ArrowBack,
                    contentDescription = "보안 센터로 뒤로",
                    tint = LkColors.Ink,
                    modifier = Modifier.size(22.dp)
                )
            }
            Spacer(Modifier.width(4.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    destination.title,
                    color = LkColors.Ink,
                    fontSize = 21.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.5).sp,
                    lineHeight = 26.sp
                )
                Spacer(Modifier.height(2.dp))
                Text(destination.subtitle, color = LkColors.Muted, fontSize = 12.5.sp, lineHeight = 17.sp)
            }
        }
        Spacer(Modifier.height(14.dp))
        when (destination) {
            SecurityDestination.EMAIL -> EmailVerifyDetail(state, vm, onOpenSub)
            SecurityDestination.PASSWORD -> PasswordDetail(state, vm)
            SecurityDestination.EMAIL_CODE -> EmailCodeDetail(state, vm)
            SecurityDestination.TOTP -> TotpDetail(state, vm)
            SecurityDestination.PASSKEY -> PasskeyDetail(state, vm)
            SecurityDestination.DEVICES -> DevicesDetail(state, vm)
            SecurityDestination.GRANTS -> GrantsDetail(state, vm)
        }
        Spacer(Modifier.height(28.dp))
    }
}

// ---------------- 이메일 인증 ----------------

@Composable
private fun EmailVerifyDetail(state: LkUiState, vm: AccountViewModel, onOpenSub: (String) -> Unit) {
    val session = state.session ?: return
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    var msg by remember { mutableStateOf("") }
    var tone by remember { mutableStateOf("") }
    var countdown by rememberSaveable { mutableIntStateOf(0) }

    LaunchedEffect(countdown) {
        if (countdown > 0) {
            delay(1000)
            countdown -= 1
        }
    }

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconBox(icon = Icons.Outlined.MailOutline, size = 38.dp, iconSize = 19.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text("이메일 인증", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text(session.email, color = LkColors.Muted, fontSize = 12.sp)
            }
            LkPill(
                text = if (session.emailConfirmed) "인증 완료 · 20 / 20" else "인증 대기 · 0 / 20",
                tone = if (session.emailConfirmed) PillTone.Ok else PillTone.Warn
            )
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = if (session.emailConfirmed) {
                "이 이메일은 인증을 마쳤습니다. 가입 확인과 코드 로그인 모두 같은 이메일 주소를 사용합니다."
            } else {
                "아직 이메일 인증이 남아 있습니다. 가입 확인 메일로 받은 8자리 코드를 입력하거나, 인증 메일을 다시 보내 확인할 수 있습니다."
            },
            color = LkColors.Ink3,
            fontSize = 12.5.sp,
            lineHeight = 18.sp
        )
        Spacer(Modifier.height(12.dp))

        if (session.emailConfirmed) {
            InlineNotice(
                text = "이메일 인증이 완료되어 인증 메일을 다시 보낼 필요가 없습니다. 상태가 바뀌었으면 [상태 새로 고침]을 눌러 주세요.",
                tone = PillTone.Ok,
                icon = Icons.Outlined.CheckCircle
            )
        } else {
            PrimaryButton(
                text = when {
                    busy -> "인증 메일을 보내는 중…"
                    countdown > 0 -> "인증 메일 다시 보내기 (${countdown}초)"
                    else -> "인증 메일 다시 보내기"
                },
                onClick = {
                    if (busy || countdown > 0) return@PrimaryButton
                    busy = true
                    msg = ""
                    scope.launch {
                        val r = vm.resendVerificationEmail()
                        busy = false
                        if (r.ok) {
                            countdown = 60
                            tone = "ok"
                            msg = "인증 메일을 다시 보냈습니다. 메일함(또는 스팸함)에서 8자리 코드를 확인해 주세요."
                        } else {
                            tone = "err"
                            msg = ErrorText.auth(r.error, "인증 메일을 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.")
                        }
                    }
                },
                loading = busy,
                enabled = countdown == 0,
                icon = Icons.Outlined.MailOutline
            )
            Spacer(Modifier.height(6.dp))
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                TextAction("8자리 코드 입력하러 가기", onClick = { onOpenSub("emailcode") })
            }
            Spacer(Modifier.height(4.dp))
            Text(
                text = "메일함(또는 스팸함)에서 8자리 코드를 확인해 주세요. 코드는 한 번 쓰면 만료됩니다.",
                color = LkColors.Muted,
                fontSize = 11.5.sp,
                lineHeight = 16.sp
            )
        }

        if (msg.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = msg,
                tone = if (tone == "ok") PillTone.Ok else PillTone.Err,
                icon = if (tone == "ok") Icons.Outlined.CheckCircle else Icons.Outlined.WarningAmber
            )
        }

        Spacer(Modifier.height(12.dp))
        SecondaryButton(
            text = "상태 새로 고침",
            onClick = {
                vm.reloadSecurity()
                msg = ""
            },
            icon = Icons.Outlined.Refresh
        )
    }
}

// ---------------- 로그인 보호 · 비밀번호 ----------------

@Composable
private fun PasswordDetail(state: LkUiState, vm: AccountViewModel) {
    val session = state.session ?: return
    val scope = rememberCoroutineScope()
    var cur by remember { mutableStateOf("") }
    var pw1 by remember { mutableStateOf("") }
    var pw2 by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var msg by remember { mutableStateOf("") }
    var tone by remember { mutableStateOf("") }
    var recoverBusy by remember { mutableStateOf(false) }

    fun submitPassword() {
        if (busy) return
        if (cur.isBlank()) {
            tone = "err"
            msg = "현재 비밀번호를 입력해 주세요."
            return
        }
        if (!AuthRules.newPasswordOk(pw1)) {
            tone = "err"
            msg = "비밀번호는 8자 이상이어야 합니다."
            return
        }
        if (pw1 != pw2) {
            tone = "err"
            msg = "새 비밀번호와 확인이 서로 다릅니다."
            return
        }
        busy = true
        msg = ""
        scope.launch {
            val r = vm.updatePassword(cur, pw1)
            busy = false
            if (r.ok) {
                tone = "ok"
                msg = "비밀번호를 바꿨습니다. 다음 로그인부터 새 비밀번호를 사용하세요. 이 기기의 로그인은 그대로 유지됩니다."
                cur = ""
                pw1 = ""
                pw2 = ""
            } else {
                tone = "err"
                val e = r.error
                msg = ErrorText.auth(
                    e,
                    if (e != null && e.message.isNotBlank()) "비밀번호를 바꾸지 못했습니다. (${e.message.take(80)})"
                    else "비밀번호를 바꾸지 못했습니다. 잠시 뒤 다시 시도해 주세요."
                )
            }
        }
    }

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconBox(icon = Icons.Outlined.Lock, size = 38.dp, iconSize = 19.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text("로그인 보호", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text(
                    if (session.provider == "google") "Google 계정 보안으로 로그인합니다." else "비밀번호(8자 이상)로 로그인합니다.",
                    color = LkColors.Muted,
                    fontSize = 11.5.sp
                )
            }
            LkPill(
                text = if (session.provider == "google" || session.provider == "email") "15 / 15" else "0 / 15",
                tone = if (session.provider == "google" || session.provider == "email") PillTone.Ok else PillTone.Warn
            )
        }
        Spacer(Modifier.height(10.dp))
        KvRow("로그인 방식", if (session.provider == "google") "Google 계정" else "이메일 + 비밀번호")
        KvRow("계정 이메일", session.email)
        Spacer(Modifier.height(8.dp))
        Text(
            text = "비밀번호를 바꾸려면 현재 비밀번호가 필요합니다. 비밀번호를 바꾸면 이 기기의 로그인은 유지되고 다음 로그인부터 새 비밀번호를 사용합니다. 새 비밀번호는 8자 이상이어야 합니다.",
            color = LkColors.Ink3,
            fontSize = 12.sp,
            lineHeight = 17.sp
        )
        Spacer(Modifier.height(12.dp))
        FieldLabel("현재 비밀번호")
        OutlinedTextField(
            value = cur,
            onValueChange = { cur = it },
            placeholder = { Text("현재 비밀번호", color = LkColors.Muted, fontSize = 14.sp) },
            singleLine = true,
            enabled = !busy,
            visualTransformation = PasswordVisualTransformation(),
            shape = RoundedCornerShape(12.dp),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Next),
            colors = lkFieldColors(),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(10.dp))
        FieldLabel("새 비밀번호 (8자 이상)")
        OutlinedTextField(
            value = pw1,
            onValueChange = { pw1 = it },
            placeholder = { Text("새 비밀번호", color = LkColors.Muted, fontSize = 14.sp) },
            singleLine = true,
            enabled = !busy,
            visualTransformation = PasswordVisualTransformation(),
            shape = RoundedCornerShape(12.dp),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Next),
            colors = lkFieldColors(),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(10.dp))
        FieldLabel("새 비밀번호 확인")
        OutlinedTextField(
            value = pw2,
            onValueChange = { pw2 = it },
            placeholder = { Text("새 비밀번호 다시 입력", color = LkColors.Muted, fontSize = 14.sp) },
            singleLine = true,
            enabled = !busy,
            visualTransformation = PasswordVisualTransformation(),
            shape = RoundedCornerShape(12.dp),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { submitPassword() }),
            colors = lkFieldColors(),
            modifier = Modifier.fillMaxWidth()
        )
        if (msg.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = msg,
                tone = if (tone == "ok") PillTone.Ok else PillTone.Err,
                icon = if (tone == "ok") Icons.Outlined.CheckCircle else Icons.Outlined.WarningAmber
            )
        }
        Spacer(Modifier.height(12.dp))
        PrimaryButton(
            text = if (busy) "비밀번호를 바꾸는 중…" else "비밀번호 변경",
            onClick = { submitPassword() },
            loading = busy,
            enabled = cur.isNotBlank() && AuthRules.newPasswordOk(pw1) && pw2.isNotEmpty()
        )
        Spacer(Modifier.height(8.dp))
        SecondaryButton(
            text = if (recoverBusy) "메일을 보내는 중…" else "비밀번호를 잊었다면 재설정 메일 보내기",
            onClick = {
                if (recoverBusy) return@SecondaryButton
                recoverBusy = true
                msg = ""
                scope.launch {
                    val r = vm.recoverPassword(session.email)
                    recoverBusy = false
                    if (r.ok) {
                        tone = "ok"
                        msg = "비밀번호 재설정 메일을 보냈습니다. 메일함의 링크에서 새 비밀번호를 정할 수 있습니다."
                    } else {
                        tone = "err"
                        msg = ErrorText.auth(r.error, "재설정 메일을 보내지 못했습니다.")
                    }
                }
            },
            loading = recoverBusy,
            enabled = session.email.isNotBlank()
        )
    }
}

// ---------------- 이메일 8자리 코드 ----------------

@Composable
private fun EmailCodeDetail(state: LkUiState, vm: AccountViewModel) {
    val session = state.session ?: return
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    var verified by remember { mutableStateOf(false) }
    var msg by remember { mutableStateOf("") }
    var tone by remember { mutableStateOf("") }
    var sent by remember { mutableStateOf(false) }
    var countdown by rememberSaveable { mutableIntStateOf(0) }
    var code by rememberSaveable { mutableStateOf("") }

    LaunchedEffect(countdown) {
        if (countdown > 0) {
            delay(1000)
            countdown -= 1
        }
    }

    fun sendTest() {
        if (busy || countdown > 0) return
        busy = true
        msg = ""
        scope.launch {
            val r = vm.sendEmailCodeTest()
            busy = false
            if (r.ok) {
                sent = true
                verified = false
                code = ""
                countdown = 60
                tone = "ok"
                msg = "테스트용 8자리 코드를 ${session.email} 로 보냈습니다. 메일함(또는 스팸함)에서 확인해 주세요."
            } else {
                tone = "err"
                msg = ErrorText.auth(r.error, "테스트 코드를 보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.")
            }
        }
    }

    fun verifyTest() {
        if (busy) return
        val digits = code.filter { it.isDigit() }
        if (!AuthRules.emailOtpComplete(digits)) {
            tone = "err"
            msg = "8자리 코드를 모두 넣어 주세요."
            return
        }
        busy = true
        msg = ""
        scope.launch {
            val r = vm.verifyEmailCodeTest(digits)
            busy = false
            if (r.ok) {
                verified = true
                sent = false
                code = ""
                tone = "ok"
                msg = "코드 확인 완료 — 이메일 8자리 코드가 로그인과 가입 확인에 정상으로 동작합니다."
            } else {
                tone = "err"
                msg = ErrorText.auth(r.error, "코드가 맞지 않거나 만료되었습니다. 코드를 다시 받아 주세요.")
            }
        }
    }

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconBox(icon = Icons.Outlined.Pin, size = 38.dp, iconSize = 19.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text("이메일 8자리 코드", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text("가입 확인과 코드 로그인에 실제로 쓰입니다.", color = LkColors.Muted, fontSize = 11.5.sp)
            }
            LkPill("15 / 15", PillTone.Ok)
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = "이메일 8자리 코드는 LK 계정의 기본 인증 수단입니다. 아래에서 현재 계정 이메일로 테스트 코드를 보내 8자리 코드가 정상으로 동작하는지 바로 확인할 수 있습니다.",
            color = LkColors.Ink3,
            fontSize = 12.sp,
            lineHeight = 17.sp
        )
        Spacer(Modifier.height(12.dp))
        PrimaryButton(
            text = when {
                busy && !sent -> "코드를 보내는 중…"
                countdown > 0 -> "테스트 코드 다시 보내기 (${countdown}초)"
                else -> if (sent) "테스트 코드 다시 보내기" else "테스트 코드 보내기"
            },
            onClick = { sendTest() },
            loading = busy && !sent,
            enabled = countdown == 0,
            icon = Icons.Outlined.MailOutline
        )
        if (sent) {
            Spacer(Modifier.height(12.dp))
            FieldLabel("받은 8자리 코드")
            OtpField(value = code, onChange = { code = it }, enabled = !busy, onDone = { verifyTest() })
            Spacer(Modifier.height(10.dp))
            PrimaryButton(
                text = if (busy && sent) "코드를 확인하는 중…" else "테스트 코드 확인",
                onClick = { verifyTest() },
                loading = busy && sent,
                enabled = AuthRules.emailOtpComplete(code)
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = "코드를 확인하면 같은 계정으로 로그인 세션이 한 번 더 발급됩니다. 다른 기기의 로그인은 그대로 유지됩니다.",
                color = LkColors.Muted,
                fontSize = 11.sp,
                lineHeight = 15.sp
            )
        }
        if (msg.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = msg,
                tone = if (tone == "ok") PillTone.Ok else PillTone.Err,
                icon = when {
                    tone != "ok" -> Icons.Outlined.WarningAmber
                    verified -> Icons.Outlined.CheckCircle
                    else -> Icons.Outlined.MailOutline
                }
            )
        }
    }
}

// ---------------- 인증 앱 (TOTP) ----------------

@Composable
private fun TotpDetail(state: LkUiState, vm: AccountViewModel) {
    val session = state.session ?: return
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val verified = state.factors?.filter { it.factorType.equals("totp", true) && it.status.equals("verified", true) } ?: emptyList()

    var confirmFactor by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    var enroll by remember { mutableStateOf<TotpEnroll?>(null) }
    var code by rememberSaveable { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }
    var tone by remember { mutableStateOf("") }
    var serverMfaOff by remember { mutableStateOf(false) }

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconBox(icon = Icons.Outlined.Key, size = 38.dp, iconSize = 19.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text("2단계 인증 (인증 앱 · TOTP)", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text("이메일 8자리 코드에 더해 인증 앱 코드", color = LkColors.Muted, fontSize = 11.5.sp)
            }
            LkPill(
                text = when {
                    verified.isNotEmpty() -> "2단계 인증 켜짐 · 10 / 10"
                    state.factors != null -> "이메일 코드 사용 중 · 0 / 10"
                    state.factorsError != null -> "확인 불가 (${state.factorsError})"
                    else -> "확인 중"
                },
                tone = when {
                    verified.isNotEmpty() -> PillTone.Ok
                    state.factorsError != null -> PillTone.Warn
                    else -> PillTone.Neutral
                }
            )
        }
        Spacer(Modifier.height(10.dp))

        if (verified.isNotEmpty()) {
            verified.forEach { f ->
                Row(Modifier.fillMaxWidth().padding(vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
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
                        question = "인증 앱(TOTP) 2단계 인증을 해제할까요? 해제하면 이메일 8자리 코드만으로 로그인합니다.",
                        confirmLabel = "해제",
                        onConfirm = {
                            confirmFactor = null
                            vm.unenrollFactor(f.id)
                        },
                        onCancel = { confirmFactor = null }
                    )
                    Spacer(Modifier.height(6.dp))
                }
            }
            Spacer(Modifier.height(4.dp))
            Text(
                text = "인증 앱 2단계 인증이 켜져 있습니다. 다음 로그인부터 이메일 8자리 코드에 더해 인증 앱의 6자리 코드를 확인합니다.",
                color = LkColors.Ink3,
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
        } else {
            Text(
                text = "이메일 8자리 코드가 로그인과 가입 확인에 실제로 쓰입니다. 인증 앱(TOTP) 2단계 인증은 계정 서버의 MFA 설정이 켜져 있을 때 등록할 수 있습니다.",
                color = LkColors.Ink3,
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
            Spacer(Modifier.height(12.dp))
            PrimaryButton(
                text = if (busy && enroll == null) "인증 앱 등록을 시작하는 중…" else "인증 앱 등록 시작",
                onClick = {
                    if (busy) return@PrimaryButton
                    busy = true
                    msg = ""
                    serverMfaOff = false
                    scope.launch {
                        val r = vm.startTotpEnroll()
                        busy = false
                        val v = r.value
                        if (r.ok && v != null && v.id.isNotBlank() && v.secret.isNotBlank()) {
                            enroll = v
                            code = ""
                            tone = ""
                            msg = ""
                        } else {
                            val e = r.error
                            val m = ((e?.code ?: "") + " " + (e?.message ?: "")).lowercase()
                            val off = e != null && (
                                e.status == 403 || e.status == 404 || e.status == 422 ||
                                    m.contains("mfa") || m.contains("factor") || m.contains("disabled") ||
                                    m.contains("not enabled") || m.contains("forbidden") || m.contains("unprocessable")
                                )
                            serverMfaOff = off
                            tone = "err"
                            msg = if (off) {
                                "계정 서버의 MFA 설정이 아직 꺼져 있어 인증 앱을 등록할 수 없습니다. · 서버 MFA 활성화 필요"
                            } else {
                                ErrorText.auth(e, "인증 앱 등록을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요.")
                            }
                        }
                    }
                },
                loading = busy && enroll == null,
                enabled = state.session != null,
                icon = Icons.Outlined.Key
            )
        }

        if (serverMfaOff) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = "계정 서버(Supabase)의 MFA 설정이 켜지면 이 화면에서 바로 인증 앱을 등록할 수 있습니다. 지금은 웹 보안 설정에서 서버 상태를 확인할 수 있습니다.",
                tone = PillTone.Warn,
                icon = Icons.Outlined.WarningAmber,
                title = "서버 MFA 활성화 필요",
                action = {
                    SecondaryButton(
                        text = "웹 보안 설정 열기",
                        onClick = { openUrl(context, webSecurityUrl()) }
                    )
                }
            )
        }

        if (msg.isNotBlank() && !serverMfaOff) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = msg,
                tone = if (tone == "ok") PillTone.Ok else PillTone.Err,
                icon = if (tone == "ok") Icons.Outlined.CheckCircle else Icons.Outlined.WarningAmber
            )
        }

        val curEnroll = enroll
        if (curEnroll != null) {
            Spacer(Modifier.height(12.dp))
            val shape = RoundedCornerShape(14.dp)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(shape)
                    .background(LkColors.Surface2)
                    .border(1.dp, LkColors.Line, shape)
                    .padding(14.dp)
            ) {
                Text("인증 앱 등록", color = LkColors.Ink, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
                Spacer(Modifier.height(4.dp))
                Text(
                    text = "인증 앱(Google Authenticator, Aegis, 1Password 등)에서 아래 비밀 키를 직접 입력하거나, 계정 서버가 만든 등록 URI를 추가하세요. 계정: LK Group · ${session.email}",
                    color = LkColors.Ink3,
                    fontSize = 12.sp,
                    lineHeight = 17.sp
                )
                Spacer(Modifier.height(10.dp))
                FieldLabel("비밀 키 (직접 입력)")
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(LkColors.Surface)
                        .border(1.dp, LkColors.GoldLine, RoundedCornerShape(12.dp))
                        .padding(horizontal = 12.dp, vertical = 10.dp)
                ) {
                    SelectionContainer {
                        Text(
                            text = curEnroll.secret,
                            color = LkColors.Ink,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            letterSpacing = 1.2.sp
                        )
                    }
                }
                Spacer(Modifier.height(10.dp))
                FieldLabel("인증 앱에 표시된 6자리 코드")
                OtpField(value = code, onChange = { code = it }, enabled = !busy, onDone = { /* button */ }, maxLen = AuthRules.TOTP_LEN)
                Spacer(Modifier.height(10.dp))
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                    TextAction("취소", onClick = {
                        if (!busy) {
                            enroll = null
                            code = ""
                            msg = ""
                        }
                    }, enabled = !busy)
                    val codeOk = AuthRules.totpComplete(code) && !busy
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (codeOk) LkColors.Ink else LkColors.Line2)
                            .clickable(enabled = codeOk) {
                                val cur = enroll ?: return@clickable
                                busy = true
                                msg = ""
                                scope.launch {
                                    val r = vm.verifyTotpEnroll(cur.id, code.filter { it.isDigit() })
                                    busy = false
                                    if (r.ok) {
                                        enroll = null
                                        code = ""
                                        tone = "ok"
                                        msg = "인증 앱 2단계 인증을 켰습니다."
                                    } else {
                                        tone = "err"
                                        val e = r.error
                                        msg = if (e != null && e.status in 400..499) {
                                            "코드가 맞지 않거나 만료되었습니다. 다시 시도해 주세요. (HTTP ${e.status})"
                                        } else {
                                            ErrorText.auth(e, "인증 앱 확인에 실패했습니다. 잠시 뒤 다시 시도해 주세요.")
                                        }
                                    }
                                }
                            }
                            .padding(horizontal = 14.dp, vertical = 9.dp)
                    ) {
                        Text(
                            text = if (busy) "확인하는 중…" else "확인 및 등록",
                            color = if (codeOk) Color.White else LkColors.Muted,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}

// ---------------- 패스키 ----------------

@Composable
private fun PasskeyDetail(state: LkUiState, vm: AccountViewModel) {
    val context = LocalContext.current
    val passkeysOn = state.authSettings?.passkeysEnabled == true

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconBox(icon = Icons.Outlined.Fingerprint, size = 38.dp, iconSize = 19.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text("패스키 (지문 · 얼굴)", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text("WebAuthn 패스키 로그인", color = LkColors.Muted, fontSize = 11.5.sp)
            }
            LkPill(
                text = when {
                    state.authSettings == null -> "확인 중"
                    passkeysOn -> "사용 가능 · 20 / 20"
                    else -> "추가 설정 필요 · 0 / 20"
                },
                tone = when {
                    state.authSettings == null -> PillTone.Neutral
                    passkeysOn -> PillTone.Ok
                    else -> PillTone.Warn
                }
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
        Spacer(Modifier.height(10.dp))

        when {
            state.authSettings == null -> InlineNotice(
                text = "계정 서버의 패스키 설정 상태를 확인하는 중입니다.",
                tone = PillTone.Neutral,
                icon = Icons.Outlined.Fingerprint
            )

            !passkeysOn -> InlineNotice(
                text = "계정 서버의 WebAuthn(RP) 설정이 아직 꺼져 있어(passkeys_enabled=false) 지금은 패스키를 만들 수 없습니다. 서버 설정이 켜지면 등록할 수 있습니다.",
                tone = PillTone.Warn,
                icon = Icons.Outlined.WarningAmber,
                title = "서버 WebAuthn(RP) 설정 필요",
                action = {
                    SecondaryButton(
                        text = "웹 보안 설정 열기",
                        onClick = { openUrl(context, webSecurityUrl()) }
                    )
                }
            )

            else -> InlineNotice(
                text = "계정 서버 패스키가 켜져 있습니다. 다만 이 앱 버전에는 패스키 등록(WebAuthn · Asset Links) 연동이 아직 포함되지 않아 앱 안에서 등록을 끝낼 수 없습니다. 웹 보안 설정에서 현재 서버 상태와 안내를 확인할 수 있습니다.",
                tone = PillTone.Ok,
                icon = Icons.Outlined.Fingerprint,
                title = "계정 서버 패스키 활성화됨",
                action = {
                    SecondaryButton(
                        text = "웹 보안 설정 열기",
                        onClick = { openUrl(context, webSecurityUrl()) }
                    )
                }
            )
        }
        Spacer(Modifier.height(10.dp))
        SecondaryButton(
            text = "패스키 상태 새로 고침",
            onClick = { vm.reloadSecurity() },
            icon = Icons.Outlined.Refresh
        )
    }
}

// ---------------- 기기 세션 ----------------

@Composable
private fun DevicesDetail(state: LkUiState, vm: AccountViewModel) {
    DeviceSessionsSection(state = state, vm = vm)
    Spacer(Modifier.height(12.dp))
    LkCard(padding = 16.dp, color = LkColors.Surface2) {
        Text("기기를 잃어버렸을 때", color = LkColors.Ink, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
        Spacer(Modifier.height(4.dp))
        Text(
            text = "목록에서 잃어버린 기기의 [원격 로그아웃]을 누르면 그 기기는 다음 확인 때(최대 20초) 자동으로 로그아웃됩니다. [다른 기기 모두 로그아웃]으로 한 번에 정리할 수도 있으며, 이 기기의 로그인은 그대로 유지됩니다.",
            color = LkColors.Ink3,
            fontSize = 12.sp,
            lineHeight = 17.sp
        )
    }
}

/** 보안 센터 본문과 기기 세션 상세 화면에서 함께 쓰는 연결된 기기 세션 카드. */
@Composable
fun DeviceSessionsSection(state: LkUiState, vm: AccountViewModel) {
    val myDeviceId = state.identity?.deviceId ?: ""
    var confirmOne by remember { mutableStateOf<String?>(null) }
    var confirmOthers by remember { mutableStateOf(false) }

    val sessionsView = SessionViewBuilder.build(state.sessions, state.identity, true)
    val others = sessionsView.count { it.deviceId != myDeviceId }

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("연결된 기기 세션", color = LkColors.Ink, fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold)
            Spacer(Modifier.width(8.dp))
            LkPill("${sessionsView.size}대", PillTone.Gold)
            Spacer(Modifier.weight(1f))
            IconButton(onClick = { vm.loadSessions() }, modifier = Modifier.size(34.dp)) {
                Icon(Icons.Outlined.Refresh, contentDescription = "기기 목록 새로 고침", tint = LkColors.Muted, modifier = Modifier.size(18.dp))
            }
        }
        Spacer(Modifier.height(2.dp))
        Text(
            text = when {
                state.sessionsError != null -> "계정 서버의 기기 목록을 불러오지 못했습니다. (${state.sessionsError}) 이 기기의 기록만 보여 줍니다."
                state.sessions == null -> "계정 서버에서 기기 목록을 읽는 중입니다…"
                else -> "계정 서버와 동기화됨 · ${TimeText.whenShort(state.sessionsAt)}"
            },
            color = if (state.sessionsError != null) LkColors.Warn else LkColors.Muted,
            fontSize = 11.5.sp,
            lineHeight = 16.sp
        )
        Spacer(Modifier.height(8.dp))
        if (sessionsView.isEmpty()) {
            Text("로그인한 기기가 아직 기록되지 않았습니다.", color = LkColors.Muted, fontSize = 12.5.sp)
        } else {
            sessionsView.forEachIndexed { index, row ->
                if (index > 0) DividerLine()
                val isMe = row.deviceId == myDeviceId
                val pending = confirmOne == row.deviceId
                DeviceRow(
                    row = row,
                    isMe = isMe,
                    pending = pending,
                    onAsk = {
                        confirmOne = row.deviceId
                        confirmOthers = false
                    },
                    onCancel = { confirmOne = null },
                    onConfirm = {
                        confirmOne = null
                        vm.revokeDevice(row.deviceId)
                    }
                )
            }
        }

        Spacer(Modifier.height(8.dp))
        SecondaryButton(
            text = if (others > 0) "다른 기기 모두 로그아웃 (${others}대)" else "다른 기기 모두 로그아웃",
            onClick = {
                confirmOthers = true
                confirmOne = null
            },
            enabled = others > 0 && !confirmOthers,
            icon = Icons.Outlined.Logout
        )
        if (confirmOthers) {
            Spacer(Modifier.height(10.dp))
            InlineConfirm(
                question = "다른 기기의 LK 로그인 세션을 모두 만료시킬까요? 이 기기의 로그인은 그대로 유지되고, 다른 기기에서는 다시 로그인해야 합니다.",
                confirmLabel = "모두 로그아웃",
                onConfirm = {
                    confirmOthers = false
                    vm.revokeOtherDevices()
                },
                onCancel = { confirmOthers = false }
            )
        }
        if (state.securityMsg.isNotBlank()) {
            Spacer(Modifier.height(10.dp))
            InlineNotice(
                text = state.securityMsg,
                tone = when (state.securityMsgTone) {
                    "ok" -> PillTone.Ok
                    "err" -> PillTone.Err
                    else -> PillTone.Neutral
                },
                icon = if (state.securityMsgTone == "err") Icons.Outlined.WarningAmber else Icons.Outlined.Shield
            )
        }
    }
}

@Composable
private fun DeviceRow(
    row: DeviceSession,
    isMe: Boolean,
    pending: Boolean,
    onAsk: () -> Unit,
    onCancel: () -> Unit,
    onConfirm: () -> Unit
) {
    val head = listOf(row.os, row.deviceType, row.appName).filter { it.isNotBlank() }.joinToString(" · ").ifBlank { "기기" }
    val sub = buildList {
        if (row.browser.isNotBlank()) add(row.browser)
        if (row.screen.isNotBlank()) add(row.screen)
        add("마지막 확인 " + TimeText.whenFull(row.lastSeenAt))
    }.joinToString(" · ")

    Column {
        Row(
            modifier = Modifier.fillMaxWidth().padding(vertical = 11.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconBox(
                icon = if (row.os.contains("Android", true) || row.deviceType.contains("모바일", true) || row.deviceType.contains("태블릿", true))
                    Icons.Outlined.PhoneAndroid else Icons.Outlined.Computer,
                size = 38.dp,
                iconSize = 19.dp
            )
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text(head, color = LkColors.Ink, fontSize = 13.5.sp, fontWeight = FontWeight.Bold, lineHeight = 18.sp)
                Spacer(Modifier.height(2.dp))
                Text(sub, color = LkColors.Muted, fontSize = 11.5.sp, lineHeight = 16.sp)
            }
            Spacer(Modifier.width(8.dp))
            if (isMe) {
                LkPill("이 기기", PillTone.Ok)
            } else if (!pending) {
                SmallLineButton("원격 로그아웃", onClick = onAsk)
            }
        }
        if (pending) {
            InlineConfirm(
                question = "[$head]의 로그인 세션을 끝낼까요? 그 기기는 다음 확인 때 자동으로 로그아웃되고, 이 기기의 로그인은 그대로 유지됩니다.",
                confirmLabel = "로그아웃",
                onConfirm = onConfirm,
                onCancel = onCancel
            )
            Spacer(Modifier.height(10.dp))
        }
    }
}

// ---------------- 외부 앱 권한 ----------------

private fun scopeLabel(scope: String): String = when (scope) {
    "profile:basic" -> "기본 프로필"
    "drive:app" -> "클라우드 동기화"
    "share:create" -> "짧은 링크"
    "push:send" -> "알림"
    "theme:read" -> "테마"
    else -> scope
}

@Composable
private fun GrantsDetail(state: LkUiState, vm: AccountViewModel) {
    val scope = rememberCoroutineScope()
    val grants = state.grants
    val active = grants?.filter { it.revokedAt == null } ?: emptyList()
    var confirmClient by remember { mutableStateOf<String?>(null) }
    var busyClient by remember { mutableStateOf<String?>(null) }
    var msg by remember { mutableStateOf("") }
    var tone by remember { mutableStateOf("") }

    LkCard(padding = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconBox(icon = Icons.Outlined.Extension, size = 38.dp, iconSize = 19.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text("외부 앱 권한", color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Text("내 LK 계정으로 로그인한 외부 앱", color = LkColors.Muted, fontSize = 11.5.sp)
            }
            LkPill(
                text = when {
                    active.isEmpty() -> "0개 · 10 / 10"
                    active.size <= 2 -> "${active.size}개 · 7 / 10"
                    else -> "${active.size}개 · 4 / 10"
                },
                tone = if (active.isEmpty()) PillTone.Ok else PillTone.Warn
            )
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = when {
                state.grantsError != null -> "외부 앱 권한을 불러오지 못했습니다. (${state.grantsError}) 잠시 뒤 [목록 새로 고침]을 눌러 주세요."
                grants == null -> "연결된 외부 앱을 불러오는 중입니다…"
                active.isEmpty() -> "내 계정을 쓰는 외부 앱이 없습니다. 쓰지 않는 외부 앱은 권한을 해제해 점수를 지킬 수 있습니다."
                else -> "연결된 외부 앱 ${active.size}개 — 쓰지 않는 앱은 권한을 해제하세요."
            },
            color = if (state.grantsError != null) LkColors.Warn else LkColors.Ink3,
            fontSize = 12.sp,
            lineHeight = 17.sp
        )
        if (active.isNotEmpty()) {
            Spacer(Modifier.height(6.dp))
            active.forEach { g ->
                DividerLine()
                val scopes = g.scopes.split(" ").filter { it.isNotBlank() }
                Column(Modifier.fillMaxWidth().padding(vertical = 10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(g.clientId, color = LkColors.Ink, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
                            Spacer(Modifier.height(2.dp))
                            Text(
                                text = "연결 " + TimeText.whenFull(g.grantedAt) + " · " + (if (scopes.isEmpty()) "기본 프로필" else scopes.joinToString(" · ") { scopeLabel(it) }),
                                color = LkColors.Muted,
                                fontSize = 11.5.sp,
                                lineHeight = 16.sp
                            )
                        }
                        Spacer(Modifier.width(8.dp))
                        if (confirmClient != g.clientId) {
                            SmallLineButton("권한 해제", onClick = { confirmClient = g.clientId }, enabled = busyClient == null, contentColor = LkColors.Err)
                        }
                    }
                    if (confirmClient == g.clientId) {
                        Spacer(Modifier.height(8.dp))
                        InlineConfirm(
                            question = "[${g.clientId}]의 LK 계정 접근 권한을 해제할까요? 이 앱은 다시 동의하기 전까지 내 정보를 받을 수 없습니다.",
                            confirmLabel = "권한 해제",
                            busy = busyClient == g.clientId,
                            onConfirm = {
                                busyClient = g.clientId
                                msg = ""
                                scope.launch {
                                    val r = vm.revokeGrant(g.clientId)
                                    busyClient = null
                                    confirmClient = null
                                    if (r.ok) {
                                        tone = "ok"
                                        msg = "외부 앱 [${g.clientId}]의 권한을 해제했습니다. 이 앱은 다시 동의하기 전까지 내 정보를 받을 수 없습니다."
                                    } else {
                                        tone = "err"
                                        msg = "권한을 해제하지 못했습니다. 잠시 뒤 다시 시도해 주세요. (HTTP ${r.error?.status ?: "?"})"
                                    }
                                }
                            },
                            onCancel = { confirmClient = null }
                        )
                    }
                }
            }
        }
        if (msg.isNotBlank()) {
            Spacer(Modifier.height(6.dp))
            InlineNotice(
                text = msg,
                tone = if (tone == "ok") PillTone.Ok else PillTone.Err,
                icon = if (tone == "ok") Icons.Outlined.CheckCircle else Icons.Outlined.WarningAmber
            )
        }
        Spacer(Modifier.height(10.dp))
        SecondaryButton(
            text = "목록 새로 고침",
            onClick = {
                msg = ""
                vm.reloadSecurity()
            },
            icon = Icons.Outlined.Refresh
        )
    }
}
