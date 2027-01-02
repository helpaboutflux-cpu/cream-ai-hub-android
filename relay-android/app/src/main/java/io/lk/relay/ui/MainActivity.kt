package io.lk.relay.ui

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.OpenableColumns
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import io.lk.relay.BuildConfig
import io.lk.relay.core.HistoryCodec
import io.lk.relay.core.HistoryCodec.HistoryEntry
import io.lk.relay.core.PayloadClassifier
import io.lk.relay.data.RelayController
import io.lk.relay.data.RelayController.Conn
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        RelayController.init(this)
        setContent { RelayTheme { MainScreen() } }
    }

    override fun onResume() {
        super.onResume()
        RelayController.init(this)
    }
}

@Composable
fun MainScreen() {
    val context = LocalContext.current
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    val config = LocalConfiguration.current
    val density = LocalDensity.current
    val screenWpx = with(density) { config.screenWidthDp.dp.toPx() }

    val session by RelayController.session.collectAsStateWithLifecycle()
    val conn by RelayController.conn.collectAsStateWithLifecycle()
    val devices by RelayController.devices.collectAsStateWithLifecycle()
    val history by RelayController.history.collectAsStateWithLifecycle()
    val notice by RelayController.notice.collectAsStateWithLifecycle()

    var selectedTarget by remember { mutableStateOf<String?>(null) }
    var composeText by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var sendOrigin by remember { mutableStateOf(Offset(screenWpx / 2f, 400f)) }
    var pendingFileTarget by remember { mutableStateOf<String?>(null) }
    val wave = rememberRelayWave()

    // Keep the selected target valid as devices come and go.
    LaunchedEffect(devices.map { it.deviceId }) {
        val cur = selectedTarget
        if (cur != null && cur != "*" && devices.none { it.deviceId == cur }) {
            selectedTarget = devices.firstOrNull()?.deviceId
        }
    }

    // Incoming wave washes down when a new item lands.
    LaunchedEffect(Unit) {
        RelayController.incoming.collect {
            wave.receive(scope, Offset(screenWpx / 2f, 0f)) { view.relayHaptic(false) }
        }
    }

    val filePicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            val target = pendingFileTarget ?: selectedTarget
            if (target == null) {
                RelayController.postNotice("먼저 보낼 기기를 골라 주세요.")
            } else {
                val targetName = devices.firstOrNull { it.deviceId == target }?.name ?: "모든 기기"
                scope.launch {
                    busy = true
                    var name = "공유한 파일"
                    var size = 0L
                    var mime = context.contentResolver.getType(uri) ?: "application/octet-stream"
                    try {
                        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { c ->
                            if (c.moveToFirst()) {
                                val nameIdx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                                val sizeIdx = c.getColumnIndex(OpenableColumns.SIZE)
                                if (nameIdx >= 0) c.getString(nameIdx)?.let { name = it }
                                if (sizeIdx >= 0 && !c.isNull(sizeIdx)) size = c.getLong(sizeIdx)
                            }
                        }
                    } catch (_: Exception) {
                    }
                    when (val r = RelayController.sendFile(uri, name, mime, size, target, targetName)) {
                        is RelayController.FileSend.Sent -> {
                            wave.send(scope, sendOrigin) { view.relayHaptic(true) }
                            RelayController.postNotice("파일 링크를 보냈습니다. 같은 Wi-Fi에 있는 받는 기기에서 [받기]를 누르면 바로 내려받습니다. (최대 512 MB · 10분 유효 · 1회용)")
                        }
                        is RelayController.FileSend.Failed -> RelayController.postNotice(r.reason)
                    }
                    busy = false
                }
            }
        }
    }

    Box(Modifier.fillMaxSize()) {
        AtmosphericBackdrop(Modifier.matchParentSize())

        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .statusBarsPadding()
                .navigationBarsPadding()
                .imePadding()
                .padding(horizontal = 18.dp)
                .padding(top = 14.dp, bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Header(conn = conn, signedIn = session != null)

            if (notice.isNotBlank()) {
                NoticeLine(notice)
            }

            DeviceHubCard(
                conn = conn,
                signedIn = session != null,
                devices = devices,
                selfName = RelayController.deviceName(),
                selfPlatform = RelayController.platform()
            )

            SendCard(
                text = composeText,
                onTextChange = { composeText = it },
                conn = conn,
                signedIn = session != null,
                devices = devices,
                selectedTarget = selectedTarget,
                onSelectTarget = { selectedTarget = it },
                busy = busy,
                onClipboard = {
                    val t = readClipboardText(context)
                    if (t == null) RelayController.postNotice("클립보드에 텍스트가 없습니다.")
                    else {
                        composeText = t
                        RelayController.postNotice("클립보드 내용을 가져왔습니다.")
                    }
                },
                onPickFile = {
                    if (selectedTarget == null) RelayController.postNotice("먼저 보낼 기기를 골라 주세요.")
                    else {
                        pendingFileTarget = selectedTarget
                        try {
                            filePicker.launch(arrayOf("*/*"))
                        } catch (_: Exception) {
                            RelayController.postNotice("파일 선택 화면을 열지 못했습니다.")
                        }
                    }
                },
                onSendPositioned = { sendOrigin = it },
                onSend = {
                    val target = selectedTarget
                    if (target != null) {
                        val targetName = devices.firstOrNull { it.deviceId == target }?.name ?: "모든 기기"
                        val ok = RelayController.sendText(composeText, target, "", targetName)
                        if (ok) {
                            composeText = ""
                            wave.send(scope, sendOrigin) { view.relayHaptic(true) }
                        }
                    }
                }
            )

            HistoryCard(
                history = history,
                selectedTarget = selectedTarget,
                devices = devices,
                onOpenUrl = { url -> openUrl(context, url) },
                onCopy = { text -> copyToClipboard(context, "Relay", text); RelayController.postNotice("복사했습니다.") },
                onResend = { entry ->
                    val target = selectedTarget
                    if (target == null) RelayController.postNotice("다시 보낼 기기를 먼저 골라 주세요.")
                    else {
                        val targetName = devices.firstOrNull { it.deviceId == target }?.name ?: "모든 기기"
                        if (RelayController.resend(entry, target, targetName)) {
                            wave.send(scope, sendOrigin) { view.relayHaptic(true) }
                        }
                    }
                },
                onClear = { RelayController.clearHistory() }
            )

            SetupSection(
                session = session,
                conn = conn,
                devices = devices,
                scope = scope,
                onPreviewQuickSend = {
                    try {
                        context.startActivity(RelayIntents.quickSendIntent(context, "preview"))
                    } catch (_: Exception) {
                    }
                }
            )

            Text(
                "Relay " + BuildConfig.VERSION_NAME + " · io.lk.relay",
                color = RelayColors.TextTertiary,
                style = MaterialTheme.typography.bodySmall,
                modifier = Modifier.fillMaxWidth().padding(top = 4.dp)
            )
        }

        RelayWaveCanvas(wave, Modifier.matchParentSize())
    }
}

private fun openUrl(context: android.content.Context, url: String) {
    try {
        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (_: Exception) {
        RelayController.postNotice("열 수 있는 브라우저가 없습니다.")
    }
}

@Composable
private fun Header(conn: Conn, signedIn: Boolean) {
    val (dot, label) = when {
        !signedIn -> RelayColors.TextTertiary to "로그인 필요"
        conn == Conn.ONLINE -> RelayColors.Good to "온라인"
        conn == Conn.CONNECTING -> RelayColors.WaveCyan to "연결 중"
        else -> RelayColors.Warn to "오프라인 · 다시 연결 중"
    }
    Row(
        Modifier.fillMaxWidth().padding(top = 6.dp, bottom = 2.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(Modifier.weight(1f)) {
            Text("Relay", color = RelayColors.TextPrimary, style = MaterialTheme.typography.displaySmall)
            Text(
                "기기 사이를 잇는 유리 파동",
                color = RelayColors.TextSecondary,
                style = MaterialTheme.typography.bodyMedium
            )
        }
        Row(
            Modifier
                .clip(RoundedCornerShape(50))
                .background(Color(0x1AFFFFFF))
                .border(1.dp, Color(0x2EFFFFFF), RoundedCornerShape(50))
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            StatusDot(dot)
            Spacer(Modifier.width(7.dp))
            Text(label, color = RelayColors.TextSecondary, style = MaterialTheme.typography.labelMedium)
        }
    }
}

@Composable
private fun DeviceHubCard(conn: Conn, signedIn: Boolean, devices: List<io.lk.relay.core.DevicePresence.OnlineDevice>, selfName: String, selfPlatform: String) {
    var editing by remember { mutableStateOf(false) }
    var nameDraft by remember { mutableStateOf(selfName) }
    LaunchedEffect(selfName) { if (!editing) nameDraft = selfName }

    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.Devices, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            SectionTitle("온라인 기기", Modifier.weight(1f))
            Text(
                devices.size.toString() + "대",
                color = RelayColors.TextSecondary,
                style = MaterialTheme.typography.labelMedium
            )
        }
        Spacer(Modifier.height(6.dp))
        Caption(
            if (!signedIn) "LK 계정에 로그인하면 같은 계정의 다른 기기가 여기에 실시간으로 나타납니다."
            else if (conn != Conn.ONLINE) "실시간 채널에 다시 연결하는 중입니다."
            else "같은 LK 계정으로 Relay를 열어 둔 기기가 실시간으로 보입니다."
        )
        Spacer(Modifier.height(12.dp))

        // This device row
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color(0x14FFFFFF)).padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            DeviceGlyph(platformIcon(selfPlatform))
            Spacer(Modifier.width(11.dp))
            Column(Modifier.weight(1f)) {
                Text(selfName, color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleSmall)
                Text("이 기기 · " + io.lk.relay.core.DevicePresence.platformLabel(selfPlatform), color = RelayColors.TextTertiary, style = MaterialTheme.typography.bodySmall)
            }
            Icon(
                RelayIcons.Edit,
                contentDescription = "이 기기 이름 바꾸기",
                tint = RelayColors.TextSecondary,
                modifier = Modifier.size(18.dp).clip(CircleShape).clickable {
                    editing = !editing
                    nameDraft = selfName
                }.padding(4.dp)
            )
        }
        if (editing) {
            Spacer(Modifier.height(10.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                GlassTextField(
                    value = nameDraft,
                    onValueChange = { nameDraft = it.take(32) },
                    placeholder = "이 기기 이름",
                    modifier = Modifier.weight(1f)
                )
                Spacer(Modifier.width(8.dp))
                GlassButton("저장", compact = true, primary = true, enabled = nameDraft.isNotBlank()) {
                    RelayController.setDeviceName(nameDraft)
                    RelayController.postNotice("이 기기 이름을 저장했습니다.")
                    editing = false
                }
            }
            Spacer(Modifier.height(6.dp))
            Caption("처음 이름은 기기 모델에서 자동으로 정해집니다 (예: Galaxy S26, Tab S11 Ultra).")
        }

        if (devices.isNotEmpty()) {
            Spacer(Modifier.height(12.dp))
            GlassDivider()
            Spacer(Modifier.height(12.dp))
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                devices.forEach { d ->
                    Row(
                        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color(0x0FFFFFFF)).padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        DeviceGlyph(platformIcon(d.platform))
                        Spacer(Modifier.width(11.dp))
                        Column(Modifier.weight(1f)) {
                            Text(d.name, color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleSmall)
                            Text(
                                io.lk.relay.core.DevicePresence.platformLabel(d.platform) + " · " +
                                    if (d.lastSeen > 0) relativeTime(d.lastSeen) + " 활동" else "온라인",
                                color = RelayColors.TextTertiary,
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                        StatusDot(RelayColors.Good)
                    }
                }
            }
        }
    }
}

@Composable
private fun DeviceGlyph(icon: ImageVector) {
    Box(
        Modifier.size(38.dp).clip(CircleShape).background(Color(0x2938E1D6)).border(1.dp, Color(0x4D7FF0E4), CircleShape),
        contentAlignment = Alignment.Center
    ) {
        Icon(icon, contentDescription = null, tint = RelayColors.WaveIce, modifier = Modifier.size(19.dp))
    }
}

@Composable
private fun SendCard(
    text: String,
    onTextChange: (String) -> Unit,
    conn: Conn,
    signedIn: Boolean,
    devices: List<io.lk.relay.core.DevicePresence.OnlineDevice>,
    selectedTarget: String?,
    onSelectTarget: (String?) -> Unit,
    busy: Boolean,
    onClipboard: () -> Unit,
    onPickFile: () -> Unit,
    onSendPositioned: (Offset) -> Unit,
    onSend: () -> Unit
) {
    val classified = remember(text) { if (text.isBlank()) null else PayloadClassifier.classify(text) }
    val canSend = text.isNotBlank() && selectedTarget != null && conn == Conn.ONLINE && !busy

    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.Send, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            SectionTitle("보내기")
        }
        Spacer(Modifier.height(12.dp))
        GlassTextField(
            value = text,
            onValueChange = onTextChange,
            placeholder = "텍스트나 링크를 입력하세요",
            modifier = Modifier.fillMaxWidth(),
            singleLine = false,
            minHeight = 76.dp
        )
        if (classified != null) {
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(kindIcon(classified.kind), contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(14.dp))
                Spacer(Modifier.width(6.dp))
                Caption(PayloadClassifier.describeKind(classified.kind, classified.url), color = RelayColors.WaveIce)
            }
        }
        Spacer(Modifier.height(10.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            GlassButton("클립보드", icon = RelayIcons.Clipboard, compact = true, modifier = Modifier.weight(1f), onClick = onClipboard)
            GlassButton("파일 선택", icon = RelayIcons.File, compact = true, modifier = Modifier.weight(1f), enabled = !busy, onClick = onPickFile)
        }
        Spacer(Modifier.height(12.dp))
        Caption("보낼 기기")
        Spacer(Modifier.height(7.dp))

        if (!signedIn) {
            Caption("LK 계정에 로그인하면 보낼 기기를 고를 수 있습니다.", color = RelayColors.Warn)
        } else if (devices.isEmpty()) {
            Caption("온라인 기기가 없습니다. 다른 기기에서 Relay를 열어 두세요.", color = RelayColors.Warn)
        } else {
            Row(
                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                devices.forEach { d ->
                    GlassChip(
                        text = d.name,
                        selected = selectedTarget == d.deviceId,
                        icon = platformIcon(d.platform),
                        onClick = { onSelectTarget(d.deviceId) }
                    )
                }
                if (devices.size > 1) {
                    GlassChip(
                        text = "모든 기기",
                        selected = selectedTarget == "*",
                        icon = RelayIcons.Wave,
                        onClick = { onSelectTarget("*") }
                    )
                }
            }
        }

        Spacer(Modifier.height(14.dp))
        GlassButton(
            text = if (busy) "보내는 중…" else "보내기",
            icon = RelayIcons.Send,
            primary = true,
            enabled = canSend,
            modifier = Modifier.fillMaxWidth().onGloballyPositioned { onSendPositioned(it.boundsInRoot().center) },
            onClick = onSend
        )
        Spacer(Modifier.height(8.dp))
        Caption("텍스트·링크는 LK 계정 채널로 바로 가고, 사진·파일은 같은 Wi-Fi에서만 1회용 링크로 전송됩니다 (최대 512 MB · 10분).")
    }
}

@Composable
private fun HistoryCard(
    history: List<HistoryEntry>,
    selectedTarget: String?,
    devices: List<io.lk.relay.core.DevicePresence.OnlineDevice>,
    onOpenUrl: (String) -> Unit,
    onCopy: (String) -> Unit,
    onResend: (HistoryEntry) -> Unit,
    onClear: () -> Unit
) {
    GlassCard(Modifier.fillMaxWidth()) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(RelayIcons.History, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(20.dp))
            Spacer(Modifier.width(9.dp))
            SectionTitle("최근 Relay", Modifier.weight(1f))
            if (history.isNotEmpty()) {
                Text(
                    "지우기",
                    color = RelayColors.TextSecondary,
                    style = MaterialTheme.typography.labelMedium,
                    modifier = Modifier.clip(RoundedCornerShape(10.dp)).clickable { onClear() }.padding(6.dp)
                )
            }
        }
        Spacer(Modifier.height(8.dp))
        if (history.isEmpty()) {
            Caption("아직 보내거나 받은 항목이 없습니다. 보낸 링크·텍스트·파일이 여기에 쌓입니다.")
            return@GlassCard
        }
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            history.take(30).forEach { entry ->
                val p = entry.payload
                val targetName = devices.firstOrNull { it.deviceId == p.toDeviceId }?.name
                    ?: if (p.toDeviceId == "*") "모든 기기" else "기기"
                Column(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color(0x12FFFFFF)).padding(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier.size(30.dp).clip(CircleShape).background(Color(0x2238E1D6)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(kindIcon(p.kind), contentDescription = null, tint = RelayColors.WaveIce, modifier = Modifier.size(15.dp))
                        }
                        Spacer(Modifier.width(10.dp))
                        Column(Modifier.weight(1f)) {
                            Text(p.title.ifBlank { kindLabel(p.kind) }, color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleSmall, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            Text(
                                (if (entry.direction == HistoryCodec.DIRECTION_OUT) "보냄 → " + targetName else "받음 · " + p.fromName) +
                                    " · " + relativeTime(entry.savedAt),
                                color = RelayColors.TextTertiary,
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                    val preview = when (p.kind) {
                        "url" -> p.url
                        "file_meta" -> p.body
                        else -> p.body
                    }
                    if (preview.isNotBlank() && preview != p.title) {
                        Spacer(Modifier.height(6.dp))
                        Text(preview, color = RelayColors.TextSecondary, style = MaterialTheme.typography.bodySmall, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    }
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.CenterVertically) {
                        if (p.kind == "url" && p.url.isNotBlank()) {
                            ActionLabel("열기", RelayIcons.OpenExternal) { onOpenUrl(p.url) }
                        }
                        ActionLabel("복사", RelayIcons.Copy) {
                            when {
                                p.kind == "file_meta" -> onCopy(p.url)
                                p.kind == "url" -> onCopy(p.url)
                                else -> onCopy(p.body)
                            }
                        }
                        if (p.kind != "file_meta" && selectedTarget != null) {
                            ActionLabel("다시 보내기", RelayIcons.Resend) { onResend(entry) }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ActionLabel(text: String, icon: ImageVector, onClick: () -> Unit) {
    Row(
        Modifier.clip(RoundedCornerShape(10.dp)).clickable(onClick = onClick).padding(horizontal = 4.dp, vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = RelayColors.WaveAqua, modifier = Modifier.size(14.dp))
        Spacer(Modifier.width(5.dp))
        Text(text, color = RelayColors.WaveAqua, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Medium)
    }
}
