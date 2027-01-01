package com.lkgroup.lkaccount.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ErrorOutline
import androidx.compose.material.icons.outlined.Fingerprint
import androidx.compose.material.icons.outlined.MailOutline
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material3.Icon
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
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.AccountViewModel
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.R
import com.lkgroup.lkaccount.data.AuthRules
import com.lkgroup.lkaccount.data.ErrorText
import com.lkgroup.lkaccount.data.LkConfig
import com.lkgroup.lkaccount.ui.theme.LkColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private val EMAIL_RE = Regex("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")

@Composable
fun LoginScreen(
    state: LkUiState,
    vm: AccountViewModel,
    onOpenPair: () -> Unit,
    onOpenInfo: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var step by rememberSaveable { mutableStateOf("email") }       // email | code
    var codeKind by rememberSaveable { mutableStateOf("login") }   // login | signup
    var email by rememberSaveable { mutableStateOf(state.login.lastEmail) }
    var code by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var pwExpanded by rememberSaveable { mutableStateOf(false) }
    var pwSignup by rememberSaveable { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var busyLabel by remember { mutableStateOf("") }
    var error by remember { mutableStateOf("") }
    var info by remember { mutableStateOf("") }
    var resendIn by rememberSaveable { mutableIntStateOf(0) }

    LaunchedEffect(resendIn) {
        if (resendIn > 0) {
            delay(1000)
            resendIn -= 1
        }
    }

    fun validMail(): Boolean {
        val mail = email.trim()
        if (!EMAIL_RE.matches(mail)) {
            error = "이메일 주소를 확인해 주세요."
            return false
        }
        return true
    }

    fun sendCode(signupFlow: Boolean) {
        if (busy) return
        if (!validMail()) return
        if (signupFlow && !AuthRules.newPasswordOk(password)) {
            error = "비밀번호는 8자 이상이어야 합니다."
            return
        }
        val mail = email.trim().lowercase()
        busy = true
        busyLabel = "코드를 보내는 중…"
        error = ""
        info = ""
        scope.launch {
            if (signupFlow) {
                val r = vm.signUp(mail, password)
                busy = false
                busyLabel = ""
                if (r.ok && r.value == "done") return@launch
                if (r.ok) {
                    codeKind = "signup"
                    step = "code"
                    code = ""
                    resendIn = 60
                    info = "인증 메일을 보냈습니다. 메일함(또는 스팸함)에서 8자리 코드를 확인해 주세요."
                    return@launch
                }
                val msg = r.error?.message.orEmpty()
                error = if (msg.contains("already", true) || msg.contains("registered", true) || msg.contains("exists", true)) {
                    "이미 가입된 이메일입니다. 코드 로그인이나 비밀번호 로그인을 이용해 주세요."
                } else {
                    ErrorText.auth(r.error)
                }
            } else {
                val r = vm.sendLoginOtp(mail)
                busy = false
                busyLabel = ""
                if (r.ok) {
                    codeKind = "login"
                    step = "code"
                    code = ""
                    resendIn = 60
                    info = "코드를 보냈습니다. 메일함(또는 스팸함)에서 8자리 코드를 확인해 주세요."
                } else {
                    error = ErrorText.auth(r.error)
                }
            }
        }
    }

    fun verifyCode() {
        if (busy) return
        val c = code.filter { it.isDigit() }
        if (!AuthRules.emailOtpComplete(c)) {
            error = "8자리 코드를 모두 넣어 주세요."
            return
        }
        busy = true
        busyLabel = "코드를 확인하는 중…"
        error = ""
        scope.launch {
            val r = if (codeKind == "signup") vm.verifySignupOtp(email, c) else vm.verifyLoginOtp(email, c)
            busy = false
            busyLabel = ""
            if (!r.ok) {
                error = ErrorText.auth(r.error)
            }
        }
    }

    fun resendCode() {
        if (busy || resendIn > 0) return
        val mail = email.trim().lowercase()
        busy = true
        busyLabel = "코드를 다시 보내는 중…"
        error = ""
        scope.launch {
            val r = if (codeKind == "signup") vm.resendSignup(mail) else vm.sendLoginOtp(mail)
            busy = false
            busyLabel = ""
            if (r.ok) {
                resendIn = 60
                info = "코드를 다시 보냈습니다. 메일함(또는 스팸함)을 확인해 주세요."
            } else {
                error = ErrorText.auth(r.error)
            }
        }
    }

    fun passwordLogin() {
        if (busy) return
        if (!validMail()) return
        /* 기존 6~7자 비밀번호 계정도 로그인할 수 있도록 길이로 막지 않는다(서버가 판정). */
        if (!AuthRules.loginPasswordUsable(password)) {
            error = "비밀번호를 입력해 주세요."
            return
        }
        busy = true
        busyLabel = "로그인하는 중…"
        error = ""
        scope.launch {
            val r = vm.signInPassword(email, password)
            busy = false
            busyLabel = ""
            if (!r.ok) error = ErrorText.auth(r.error)
        }
    }

    fun recover() {
        if (busy) return
        if (!validMail()) return
        busy = true
        busyLabel = "메일을 보내는 중…"
        error = ""
        scope.launch {
            val r = vm.recoverPassword(email)
            busy = false
            busyLabel = ""
            if (r.ok) info = "비밀번호 재설정 메일을 보냈습니다. 메일함을 확인하세요."
            else error = ErrorText.auth(r.error, "재설정 메일을 보내지 못했습니다.")
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LkColors.Bg)
            .systemBarsPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 22.dp)
    ) {
        Spacer(Modifier.height(18.dp))
        LkWordmark(27.sp)
        Spacer(Modifier.height(8.dp))
        Text(
            text = "하나의 LK 계정으로,\n모든 서비스와 기기를 하나로",
            color = LkColors.Ink2,
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold,
            lineHeight = 23.sp
        )
        Spacer(Modifier.height(14.dp))
        LkPill("GOLD SHIELD 인증 보안", PillTone.Gold, Icons.Outlined.Shield)

        // 매트 3D 클레이 히어로 일러스트
        Spacer(Modifier.height(12.dp))
        val heroShape = RoundedCornerShape(18.dp)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(heroShape)
                .background(LkColors.Surface)
                .border(1.dp, LkColors.Line, heroShape)
                .padding(vertical = 6.dp),
            contentAlignment = Alignment.Center
        ) {
            Image(
                painter = painterResource(R.drawable.lk_clay_hero),
                contentDescription = "LK 계정 클레이 일러스트",
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxWidth().height(138.dp)
            )
        }

        if (state.login.notice.isNotBlank()) {
            Spacer(Modifier.height(14.dp))
            InlineNotice(
                text = state.login.notice,
                tone = pillToneOf(state.login.noticeTone),
                icon = Icons.Outlined.Shield,
                title = "알림"
            )
        }

        Spacer(Modifier.height(18.dp))

        LkCard(padding = 20.dp) {
            if (step == "email") {
                SectionLabel("로그인")
                Spacer(Modifier.height(6.dp))
                Text("LK 계정으로 로그인", color = LkColors.Ink, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.5).sp)
                Spacer(Modifier.height(4.dp))
                Text("이메일 주소를 입력하면 8자리 코드를 보내 드립니다.", color = LkColors.Muted, fontSize = 12.5.sp, lineHeight = 18.sp)
                Spacer(Modifier.height(14.dp))
                FieldLabel("이메일 주소")
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it.trim() },
                    placeholder = { Text("name@example.com", color = LkColors.Muted, fontSize = 14.sp) },
                    singleLine = true,
                    enabled = !busy,
                    shape = RoundedCornerShape(12.dp),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Done),
                    keyboardActions = KeyboardActions(onDone = { sendCode(false) }),
                    colors = lkFieldColors(),
                    modifier = Modifier.fillMaxWidth()
                )
                if (error.isNotBlank()) {
                    Spacer(Modifier.height(10.dp))
                    ErrorLine(error)
                }
                Spacer(Modifier.height(14.dp))
                PrimaryButton(
                    text = if (busy) busyLabel else "계속하기 (8자리 코드 발송)",
                    onClick = { sendCode(false) },
                    loading = busy,
                    enabled = email.isNotBlank()
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "이메일 8자리 코드는 가입 확인과 코드 로그인에 실제로 쓰입니다.",
                    color = LkColors.Muted,
                    fontSize = 11.5.sp,
                    lineHeight = 16.sp
                )
            } else {
                Image(
                    painter = painterResource(R.drawable.lk_clay_otp),
                    contentDescription = "이메일 인증 코드 클레이 일러스트",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier.fillMaxWidth().height(112.dp)
                )
                Spacer(Modifier.height(4.dp))
                SectionLabel("이메일 인증")
                Spacer(Modifier.height(6.dp))
                Text(
                    text = if (codeKind == "signup") "이메일 주소를 확인해 주세요" else "8자리 코드를 넣어 주세요",
                    color = LkColors.Ink,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-0.5).sp
                )
                Spacer(Modifier.height(4.dp))
                Text(email, color = LkColors.Ink2, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(10.dp))
                InlineNotice(
                    text = "메일함(또는 스팸함)에서 8자리 코드를 확인해 아래에 넣어 주세요. 코드를 넣으면 바로 로그인됩니다.",
                    icon = Icons.Outlined.MailOutline
                )
                if (info.isNotBlank()) {
                    Spacer(Modifier.height(8.dp))
                    InlineNotice(text = info, tone = PillTone.Ok, icon = Icons.Outlined.MailOutline)
                }
                Spacer(Modifier.height(14.dp))
                OtpField(value = code, onChange = { code = it }, enabled = !busy, onDone = { verifyCode() })
                if (error.isNotBlank()) {
                    Spacer(Modifier.height(10.dp))
                    ErrorLine(error)
                }
                Spacer(Modifier.height(14.dp))
                PrimaryButton(
                    text = if (busy) busyLabel else if (codeKind == "signup") "인증 완료" else "로그인",
                    onClick = { verifyCode() },
                    loading = busy,
                    enabled = AuthRules.emailOtpComplete(code)
                )
                Spacer(Modifier.height(4.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
                    TextAction(
                        text = if (resendIn > 0) "코드 다시 보내기 (${resendIn}초)" else "코드 다시 보내기",
                        onClick = { resendCode() },
                        enabled = resendIn == 0 && !busy
                    )
                    TextAction(
                        text = "이메일 바꾸기",
                        onClick = {
                            step = "email"
                            code = ""
                            error = ""
                            info = ""
                        },
                        enabled = !busy
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        if (info.isNotBlank() && step == "email") {
            InlineNotice(text = info, tone = PillTone.Ok, icon = Icons.Outlined.MailOutline)
            Spacer(Modifier.height(10.dp))
        }

        TextAction(
            text = if (pwExpanded) "비밀번호 로그인 접기" else "비밀번호로 로그인 · 회원가입",
            onClick = {
                pwExpanded = !pwExpanded
                error = ""
            },
            modifier = Modifier.fillMaxWidth()
        )
        AnimatedVisibility(
            visible = pwExpanded,
            enter = expandVertically(tween(220)) + fadeIn(tween(180)),
            exit = shrinkVertically(tween(180)) + fadeOut(tween(120))
        ) {
            LkCard(padding = 18.dp) {
                Text(
                    text = if (pwSignup) "새 LK 계정 만들기" else "비밀번호로 로그인",
                    color = LkColors.Ink,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = if (pwSignup) "이메일과 8자 이상의 비밀번호로 계정을 만든 뒤, 메일로 받은 8자리 코드로 확인합니다."
                    else "이메일과 비밀번호를 이미 쓰고 있다면 바로 로그인할 수 있습니다.",
                    color = LkColors.Muted,
                    fontSize = 12.5.sp,
                    lineHeight = 18.sp
                )
                Spacer(Modifier.height(12.dp))
                FieldLabel("이메일 주소")
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it.trim() },
                    placeholder = { Text("name@example.com", color = LkColors.Muted, fontSize = 14.sp) },
                    singleLine = true,
                    enabled = !busy,
                    shape = RoundedCornerShape(12.dp),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
                    colors = lkFieldColors(),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(10.dp))
                FieldLabel(if (pwSignup) "비밀번호 (8자 이상)" else "비밀번호")
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    placeholder = { Text("비밀번호", color = LkColors.Muted, fontSize = 14.sp) },
                    singleLine = true,
                    enabled = !busy,
                    visualTransformation = PasswordVisualTransformation(),
                    shape = RoundedCornerShape(12.dp),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                    keyboardActions = KeyboardActions(onDone = { if (pwSignup) sendCode(true) else passwordLogin() }),
                    colors = lkFieldColors(),
                    modifier = Modifier.fillMaxWidth()
                )
                if (error.isNotBlank()) {
                    Spacer(Modifier.height(10.dp))
                    ErrorLine(error)
                }
                Spacer(Modifier.height(12.dp))
                PrimaryButton(
                    text = if (busy) busyLabel else if (pwSignup) "계정 만들기 (인증 코드 발송)" else "비밀번호로 로그인",
                    onClick = { if (pwSignup) sendCode(true) else passwordLogin() },
                    loading = busy,
                    enabled = email.isNotBlank() && (if (pwSignup) AuthRules.newPasswordOk(password) else AuthRules.loginPasswordUsable(password))
                )
                Spacer(Modifier.height(4.dp))
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    TextAction(
                        text = if (pwSignup) "이미 계정이 있어요 · 로그인" else "처음이신가요? 계정 만들기",
                        onClick = {
                            pwSignup = !pwSignup
                            error = ""
                            info = ""
                        },
                        enabled = !busy
                    )
                    Spacer(Modifier.weight(1f))
                    TextAction(
                        text = "비밀번호 재설정 메일",
                        onClick = { recover() },
                        enabled = !busy && email.isNotBlank()
                    )
                }
            }
        }

        Spacer(Modifier.height(10.dp))

        SecondaryButton(
            text = "QR 코드로 다른 기기 세션 가져오기",
            onClick = onOpenPair,
            icon = Icons.Outlined.QrCodeScanner
        )
        Spacer(Modifier.height(6.dp))
        Text(
            text = "Creamy Browser PC 설정의 [다른 기기로 로그인] QR을 스캔하면 같은 LK 계정으로 로그인됩니다.",
            color = LkColors.Muted,
            fontSize = 11.5.sp,
            lineHeight = 16.sp
        )

        Spacer(Modifier.height(12.dp))

        val pkOn = state.authSettings?.passkeysEnabled == true
        LkCard(padding = 14.dp, color = LkColors.Surface2) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconBox(icon = Icons.Outlined.Fingerprint, tint = LkColors.Muted, bg = LkColors.Surface, size = 40.dp, iconSize = 20.dp)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Text("패스키 1초 로그인", color = LkColors.Ink, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = when {
                            state.authSettings == null -> "계정 서버 상태를 확인하는 중…"
                            !pkOn -> "계정 서버 패스키 기능이 꺼져 있어(passkeys_enabled=false) 지금은 쓸 수 없습니다."
                            else -> "계정 서버 패스키가 켜져 있습니다. 보안 탭의 패스키 설정·안내에서 상태를 확인하세요."
                        },
                        color = LkColors.Muted,
                        fontSize = 11.5.sp,
                        lineHeight = 16.sp
                    )
                }
                Spacer(Modifier.width(8.dp))
                LkPill(
                    text = if (pkOn) "서버 켜짐" else "추가 설정 필요",
                    tone = if (pkOn) PillTone.Ok else PillTone.Warn
                )
            }
        }

        Spacer(Modifier.height(14.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center, verticalAlignment = Alignment.CenterVertically) {
            TextAction("LK 계정 소개 · FAQ", onOpenInfo)
            Text("·", color = LkColors.Muted, fontSize = 12.sp)
            TextAction("웹에서 열기", { openUrl(context, LkConfig.URL_LK_INTRO) })
        }
        Text(
            text = "로그인 정보는 이 기기의 Android Keystore로 암호화해 저장합니다. Google 계정 로그인은 웹 auth.html에서 할 수 있습니다.",
            color = LkColors.Muted,
            fontSize = 11.sp,
            lineHeight = 16.sp,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(26.dp))
    }
}

@Composable
fun ErrorLine(text: String) {
    val shape = RoundedCornerShape(12.dp)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(LkColors.ErrSoft)
            .border(1.dp, LkColors.Err.copy(alpha = 0.22f), shape)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.Top
    ) {
        Icon(Icons.Outlined.ErrorOutline, contentDescription = null, tint = LkColors.Err, modifier = Modifier.size(17.dp))
        Spacer(Modifier.width(8.dp))
        Text(text, color = LkColors.Ink2, fontSize = 12.5.sp, lineHeight = 18.sp)
    }
}

@Composable
fun OtpField(
    value: String,
    onChange: (String) -> Unit,
    enabled: Boolean,
    onDone: () -> Unit,
    maxLen: Int = AuthRules.EMAIL_OTP_LEN
) {
    val focusRequester = remember { FocusRequester() }
    val focusManager = LocalFocusManager.current
    val digits = value.filter { it.isDigit() }.take(maxLen)
    val cellCount = maxLen
    val shape = RoundedCornerShape(12.dp)

    Box(Modifier.fillMaxWidth().clickable(enabled = enabled) { focusRequester.requestFocus() }) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            for (i in 0 until cellCount) {
                val active = enabled && i == digits.length
                val filled = i < digits.length
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp)
                        .clip(shape)
                        .background(if (active) LkColors.GoldSoft else LkColors.Surface2)
                        .border(
                            width = 1.dp,
                            color = if (active) LkColors.Gold else if (filled) LkColors.Line2 else LkColors.Line,
                            shape = shape
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = digits.getOrNull(i)?.toString() ?: "",
                        color = LkColors.Ink,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
        }
        BasicTextField(
            value = digits,
            onValueChange = { v -> onChange(v.filter { it.isDigit() }.take(maxLen)) },
            enabled = enabled,
            singleLine = true,
            textStyle = TextStyle(color = Color.Transparent, fontSize = 1.sp),
            cursorBrush = SolidColor(Color.Transparent),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = {
                focusManager.clearFocus()
                onDone()
            }),
            modifier = Modifier
                .matchParentSize()
                .alpha(0.01f)
                .focusRequester(focusRequester)
        )
    }
    LaunchedEffect(Unit) {
        runCatching { focusRequester.requestFocus() }
    }
}
