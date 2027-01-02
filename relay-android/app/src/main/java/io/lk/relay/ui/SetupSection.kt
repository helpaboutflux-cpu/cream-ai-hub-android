package io.lk.relay.ui

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import io.lk.relay.core.EdgeHandleGeometry
import io.lk.relay.core.EdgeHandleGeometry.HandleSpec
import io.lk.relay.core.EdgeHandleGeometry.Side
import io.lk.relay.data.LkSession
import io.lk.relay.data.RelayController
import io.lk.relay.data.RelayController.Conn
import io.lk.relay.service.EdgeHandleService
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import java.util.Locale

/** Re-checks a permission every time the screen resumes (e.g. back from Settings). */
@Composable
fun rememberOverlayGranted(): Boolean {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var granted by remember { mutableStateOf(Settings.canDrawOverlays(context)) }
    DisposableEffect(lifecycleOwner) {
        val obs = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) granted = Settings.canDrawOverlays(context)
        }
        lifecycleOwner.lifecycle.addObserver(obs)
        onDispose { lifecycleOwner.lifecycle.removeObserver(obs) }
    }
    return granted
}

@Composable
fun rememberNotificationsGranted(): Boolean {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    fun check(): Boolean = Build.VERSION.SDK_INT < 33 ||
        ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
    var granted by remember { mutableStateOf(check()) }
    DisposableEffect(lifecycleOwner) {
        val obs = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_RESUME) granted = check() }
        lifecycleOwner.lifecycle.addObserver(obs)
        onDispose { lifecycleOwner.lifecycle.removeObserver(obs) }
    }
    return granted
}

private fun requestOverlay(context: Context) {
    try {
        val i = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + context.packageName))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(i)
    } catch (_: Exception) {
        try {
            context.startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: Exception) {
        }
    }
}

@Composable
fun SetupSection(
    session: LkSession?,
    conn: Conn,
    devices: List<io.lk.relay.core.DevicePresence.OnlineDevice>,
    scope: CoroutineScope,
    onPreviewQuickSend: () -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text(
            "빠른 전송 설정",
            color = RelayColors.TextPrimary,
            style = MaterialTheme.typography.headlineSmall,
            modifier = Modifier.padding(top = 6.dp, start = 2.dp)
        )
        RegiStarCard(onPreviewQuickSend)
        EdgeHandleCard(scope)
        AutoOpenCard()
        AccountCard(session, conn, devices, scope)
    }
}

@Composable
private fun Step(number: Int, text: String) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
        Box(
            Modifier.size(22.dp).clip(CircleShape).background(Color(0x2E38E1D6)).border(1.dp, Color(0x557FF0E4), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text(number.toString(), color = RelayColors.WaveIce, style = MaterialTheme.typography.labelMedium)
        }
        Spacer(Modifier.width(10.dp))
        Text(text, color = RelayColors.TextSecondary, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
    }
}

@Composable
private fun RegiStarCard(onPreviewQuickSend: () -> Unit) {
    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.Wave, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            SectionTitle("뒷면 툭툭 (RegiStar)")
        }
        Spacer(Modifier.height(8.dp))
        Caption("폰 뒷면을 두 번 톡톡 치면 Relay 빠른 전송이 바로 열리도록 Good Lock RegiStar와 연결합니다.")
        Spacer(Modifier.height(12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Step(1, "Galaxy Store에서 Good Lock을 설치하고, Good Lock 안에서 RegiStar 모듈을 받습니다.")
            Step(2, "RegiStar → 뒷면 두드리기에서 [뒷면 두드리기 사용]을 켭니다.")
            Step(3, "두 번 두드리기 동작에서 [앱 실행] → 목록의 Relay 빠른 전송을 고릅니다.")
            Step(4, "이제 폰 뒷면을 두 번 톡톡 치면 Relay 빠른 전송이 열립니다.")
        }
        Spacer(Modifier.height(12.dp))
        GlassButton("빠른 전송 미리보기", icon = RelayIcons.Wave, primary = true, modifier = Modifier.fillMaxWidth(), onClick = onPreviewQuickSend)
        Spacer(Modifier.height(8.dp))
        Caption("RegiStar 목록에 Relay 빠른 전송이 앱 이름으로만 보이면 [바로가기] 선택에서 Relay 빠른 전송을 고르세요. Relay는 홈 화면 아이콘을 하나만 만들고, 빠른 전송은 별도의 내보낸 화면(io.lk.relay.action.QUICK_SEND)과 바로가기로 제공합니다.")
    }
}

@Composable
private fun EdgeHandleCard(scope: CoroutineScope) {
    val context = LocalContext.current
    val overlay = rememberOverlayGranted()
    val notifyGranted = rememberNotificationsGranted()
    val notifLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { }

    var enabled by remember { mutableStateOf(RelayController.prefs.edgeEnabled()) }
    var spec by remember { mutableStateOf(RelayController.prefs.handleSpec()) }

    fun applyAndRestart(e: Boolean, s: HandleSpec) {
        RelayController.prefs.setHandleSpec(s)
        if (e && overlay) EdgeHandleService.start(context) else EdgeHandleService.stop(context)
    }

    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.Tablet, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            Column(Modifier.weight(1f)) {
                SectionTitle("하단 모서리 쓸어올리기")
                Caption("화면 아래 모서리의 유리 손잡이를 위로 쓸어올리면 빠른 전송이 열립니다.")
            }
            Spacer(Modifier.width(10.dp))
            GlassSwitch(checked = enabled, onCheckedChange = { want ->
                if (want) {
                    if (!overlay) {
                        RelayController.postNotice("오버레이 권한을 허용한 뒤 손잡이를 켤 수 있습니다.")
                        requestOverlay(context)
                    } else {
                        enabled = true
                        RelayController.prefs.setEdgeEnabled(true)
                        if (Build.VERSION.SDK_INT >= 33 && !notifyGranted) {
                            try {
                                notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                            } catch (_: Exception) {
                            }
                        }
                        EdgeHandleService.start(context)
                        RelayController.postNotice("하단 모서리 손잡이를 켰습니다.")
                    }
                } else {
                    enabled = false
                    RelayController.prefs.setEdgeEnabled(false)
                    EdgeHandleService.stop(context)
                    RelayController.postNotice("하단 모서리 손잡이를 껐습니다.")
                }
            })
        }
        Spacer(Modifier.height(10.dp))

        // Permission status rows (inline, no dialogs)
        if (!overlay) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Caption("[화면 위에 표시] 권한이 필요합니다.", Modifier.weight(1f), color = RelayColors.Warn)
                GlassButton("권한 허용", compact = true, onClick = { requestOverlay(context) })
            }
            Spacer(Modifier.height(8.dp))
        } else {
            Caption("오버레이 권한이 허용되어 있습니다.", color = RelayColors.Good)
            Spacer(Modifier.height(8.dp))
        }
        if (enabled && !overlay) {
            Caption("권한이 허용되지 않아 손잡이가 표시되지 않습니다. 권한 설정에서 Relay의 [다른 앱 위에 표시]를 켜 주세요.", color = RelayColors.Warn)
            Spacer(Modifier.height(8.dp))
        }
        if (enabled && Build.VERSION.SDK_INT >= 33 && !notifyGranted) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Caption("알림 권한이 없어 서비스 안내가 표시되지 않을 수 있습니다.", Modifier.weight(1f), color = RelayColors.Warn)
                GlassButton("알림 허용", compact = true, onClick = {
                    try {
                        notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                    } catch (_: Exception) {
                    }
                })
            }
            Spacer(Modifier.height(8.dp))
        }

        GlassDivider()
        Spacer(Modifier.height(12.dp))
        Caption("표시할 위치")
        Spacer(Modifier.height(7.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Side.entries.forEach { side ->
                GlassChip(
                    text = side.label,
                    selected = spec.side == side,
                    modifier = Modifier.weight(1f),
                    onClick = {
                        spec = spec.copy(side = side)
                        applyAndRestart(enabled, spec)
                    }
                )
            }
        }
        Spacer(Modifier.height(12.dp))
        Caption("길이  " + spec.heightDp.toInt() + " dp")
        Slider(
            value = spec.heightDp,
            onValueChange = { v ->
                spec = spec.copy(heightDp = v)
                RelayController.prefs.setHandleSpec(spec)
            },
            onValueChangeFinished = { applyAndRestart(enabled, spec) },
            valueRange = EdgeHandleGeometry.MIN_HEIGHT_DP..EdgeHandleGeometry.MAX_HEIGHT_DP,
            colors = relaySliderColors()
        )
        Caption("불투명도  " + String.format(Locale.US, "%.0f", spec.opacity * 100f) + "%")
        Slider(
            value = spec.opacity,
            onValueChange = { v ->
                spec = spec.copy(opacity = v)
                RelayController.prefs.setHandleSpec(spec)
            },
            onValueChangeFinished = { applyAndRestart(enabled, spec) },
            valueRange = EdgeHandleGeometry.MIN_OPACITY..EdgeHandleGeometry.MAX_OPACITY,
            colors = relaySliderColors()
        )
        Caption("손잡이는 아래 가운데(서클 투 서치) 영역과 겹치지 않게 모서리 위쪽에 놓입니다. 서비스가 켜져 있는 동안에만 보이며, 재부팅 후에도 자동으로 돌아옵니다.")
    }
}

@Composable
private fun relaySliderColors() = SliderDefaults.colors(
    thumbColor = RelayColors.WaveIce,
    activeTrackColor = RelayColors.WaveAqua,
    inactiveTrackColor = Color(0x33FFFFFF),
    activeTickColor = Color.Transparent,
    inactiveTickColor = Color.Transparent
)

@Composable
private fun AutoOpenCard() {
    val context = LocalContext.current
    val overlay = rememberOverlayGranted()
    var auto by remember { mutableStateOf(RelayController.prefs.autoOpen()) }

    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.OpenExternal, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            Column(Modifier.weight(1f)) {
                SectionTitle("받는 즉시 자동 열기")
                Caption("받은 항목을 지금 보던 화면 위에 유리 파동과 함께 바로 띄웁니다.")
            }
            Spacer(Modifier.width(10.dp))
            GlassSwitch(checked = auto, onCheckedChange = { want ->
                if (want && !overlay) {
                    RelayController.postNotice("자동으로 열려면 오버레이 권한이 필요합니다.")
                    requestOverlay(context)
                } else {
                    auto = want
                    RelayController.prefs.setAutoOpen(want)
                    RelayController.postNotice(if (want) "받는 즉시 자동 열기를 켰습니다." else "받는 즉시 자동 열기를 껐습니다. 이제 알림으로 도착합니다.")
                }
            })
        }
        Spacer(Modifier.height(10.dp))
        Caption(
            if (auto && overlay) "지금 설정: 받으면 화면 위에 바로 카드가 열립니다."
            else if (auto) "오버레이 권한이 없어 실제로는 알림으로 도착합니다."
            else "지금 설정: 알림으로 도착하고, 알림을 한 번 누르면 유리 카드로 열립니다."
        )
        if (!overlay) {
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Caption("자동 열기에는 [화면 위에 표시] 권한이 필요합니다.", Modifier.weight(1f), color = RelayColors.Warn)
                GlassButton("권한 허용", compact = true, onClick = { requestOverlay(context) })
            }
        }
    }
}

@Composable
private fun AccountCard(session: LkSession?, conn: Conn, devices: List<io.lk.relay.core.DevicePresence.OnlineDevice>, scope: CoroutineScope) {
    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.User, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            SectionTitle("LK 계정", Modifier.weight(1f))
            if (session != null) {
                val (dot, label) = when (conn) {
                    Conn.ONLINE -> RelayColors.Good to "연결됨"
                    Conn.CONNECTING -> RelayColors.WaveCyan to "연결 중"
                    else -> RelayColors.Warn to "오프라인"
                }
                StatusDot(dot)
                Spacer(Modifier.width(7.dp))
                Caption(label)
            }
        }
        Spacer(Modifier.height(10.dp))

        if (session == null) {
            LoginForm(scope)
        } else {
            Text(session.email, color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(4.dp))
            Caption("이 기기: " + RelayController.deviceName() + " · " + io.lk.relay.core.DevicePresence.platformLabel(RelayController.platform()))
            if (devices.isNotEmpty()) {
                Caption("온라인 기기 " + devices.size + "대와 연결되어 있습니다.")
            }
            Spacer(Modifier.height(12.dp))
            GlassButton(
                text = "로그아웃",
                icon = RelayIcons.Logout,
                modifier = Modifier.fillMaxWidth(),
                onClick = {
                    scope.launch {
                        RelayController.signOut()
                    }
                }
            )
        }
    }
}

@Composable
private fun LoginForm(scope: CoroutineScope) {
    var mode by remember { mutableStateOf(0) } // 0 password, 1 email code
    var email by remember { mutableStateOf(RelayController.lastEmail()) }
    var password by remember { mutableStateOf("") }
    var otpSent by remember { mutableStateOf(false) }
    var otpCode by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        GlassChip("비밀번호", selected = mode == 0, modifier = Modifier.weight(1f), icon = RelayIcons.Lock, onClick = { mode = 0; error = "" })
        GlassChip("이메일 코드", selected = mode == 1, modifier = Modifier.weight(1f), icon = RelayIcons.Shield, onClick = { mode = 1; error = "" })
    }
    Spacer(Modifier.height(10.dp))
    GlassTextField(
        value = email,
        onValueChange = { email = it.trim() },
        placeholder = "LK 계정 이메일",
        modifier = Modifier.fillMaxWidth(),
        keyboardType = KeyboardType.Email
    )
    Spacer(Modifier.height(8.dp))

    if (mode == 0) {
        GlassTextField(
            value = password,
            onValueChange = { password = it },
            placeholder = "비밀번호",
            modifier = Modifier.fillMaxWidth(),
            password = true,
            keyboardType = KeyboardType.Password
        )
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            GlassButton("로그인", icon = RelayIcons.Lock, primary = true, enabled = !busy, modifier = Modifier.weight(1f)) {
                scope.launch {
                    busy = true
                    error = ""
                    val err = RelayController.signIn(email, password)
                    if (err != null) error = err else password = ""
                    busy = false
                }
            }
            GlassButton("가입하기", enabled = !busy, compact = true) {
                scope.launch {
                    busy = true
                    error = ""
                    val err = RelayController.signUp(email, password)
                    if (err != null) error = err else password = ""
                    busy = false
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        Caption("LK 계정(soft-hub)과 같은 계정입니다. 처음이면 같은 이메일·8자 이상 비밀번호로 [가입하기]를 누르세요. Google 로그인은 웹에서 한 번 설정한 뒤 이 비밀번호·이메일 코드를 쓸 수 있습니다.")
    } else {
        if (!otpSent) {
            GlassButton("8자리 코드 받기", icon = RelayIcons.Send, primary = true, enabled = !busy, modifier = Modifier.fillMaxWidth()) {
                scope.launch {
                    busy = true
                    error = ""
                    val err = RelayController.sendEmailOtp(email)
                    if (err != null) error = err else otpSent = true
                    busy = false
                }
            }
            Spacer(Modifier.height(8.dp))
            Caption("가입된 LK 계정 이메일로 8자리 로그인 코드를 보냅니다.")
        } else {
            GlassTextField(
                value = otpCode,
                onValueChange = { otpCode = it.filter { ch -> ch.isDigit() }.take(8) },
                placeholder = "이메일로 받은 8자리 코드",
                modifier = Modifier.fillMaxWidth(),
                keyboardType = KeyboardType.NumberPassword
            )
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                GlassButton("코드로 로그인", icon = RelayIcons.Check, primary = true, enabled = !busy && otpCode.length == 8, modifier = Modifier.weight(1f)) {
                    scope.launch {
                        busy = true
                        error = ""
                        val err = RelayController.verifyEmailOtp(email, otpCode)
                        if (err != null) error = err else otpCode = ""
                        busy = false
                    }
                }
                GlassButton("다시 받기", enabled = !busy, compact = true) {
                    scope.launch {
                        busy = true
                        error = ""
                        val err = RelayController.sendEmailOtp(email)
                        if (err != null) error = err
                        busy = false
                    }
                }
            }
        }
    }

    if (busy) {
        Spacer(Modifier.height(8.dp))
        Caption("확인 중…")
    }
    if (error.isNotBlank()) {
        Spacer(Modifier.height(10.dp))
        NoticeLine(error, color = RelayColors.Danger)
    }
}

