package io.lk.relay.ui

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.OpenableColumns
import android.view.ViewTreeObserver
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.content.IntentCompat
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import io.lk.relay.core.DevicePresence.OnlineDevice
import io.lk.relay.core.PayloadClassifier
import io.lk.relay.core.ShareExtractor
import io.lk.relay.core.ShareExtractor.ShareInput
import io.lk.relay.data.RelayController
import io.lk.relay.data.RelayController.Conn
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Door 2 & 3: translucent quick send.
 * Opens from RegiStar / One Hand Operation+ / the share sheet (Chrome, Gallery,
 * Samsung Notes, Files) or the in-app preview. The window uses real background
 * blur on Android 12+ (windowBackgroundBlurRadius in Theme.Relay.Translucent)
 * over a soft frosted scrim, blooms the glass wave, shows the payload preview and
 * the online LK devices, and finishes back to the app the user was using.
 */
class QuickSendActivity : ComponentActivity() {
    private val intentVersion = mutableIntStateOf(0)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        RelayController.init(this)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                window.setBackgroundBlurRadius(64)
            } catch (_: Exception) {
            }
        }
        setContent { RelayTheme { QuickSendScreen(this, intentVersion.intValue) } }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        intentVersion.intValue = intentVersion.intValue + 1
    }
}

data class QuickPayload(
    val kind: String,          // text | url | file_meta
    val title: String,
    val body: String,
    val url: String,
    val mime: String,
    val uri: Uri? = null,
    val fileName: String = "",
    val sizeBytes: Long = 0L,
    val fromShare: Boolean = true
)

private fun shareInputFromIntent(intent: Intent?): ShareInput? {
    if (intent == null) return null
    val action = intent.action ?: return null
    val types = ArrayList<String>()
    intent.type?.let { types += it }
    val text: String? = when (action) {
        Intent.ACTION_SEND -> intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString()
        Intent.ACTION_PROCESS_TEXT -> intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
        Intent.ACTION_VIEW -> intent.dataString
        else -> null
    }
    val subject = intent.getStringExtra(Intent.EXTRA_SUBJECT)
    val uris = ArrayList<String>()
    if (action == Intent.ACTION_SEND) {
        IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java)?.let { uris += it.toString() }
    } else if (action == Intent.ACTION_SEND_MULTIPLE) {
        IntentCompat.getParcelableArrayListExtra(intent, Intent.EXTRA_STREAM, Uri::class.java)?.forEach { uris += it.toString() }
    }
    intent.clipData?.let { cd ->
        for (i in 0 until cd.itemCount) cd.getItemAt(i).uri?.let { uris += it.toString() }
    }
    return ShareInput(action, types.filter { it.isNotBlank() }, text, subject, uris.distinct())
}

private fun resolveFileMeta(context: android.content.Context, uri: Uri, fallbackName: String, fallbackMime: String): Triple<String, String, Long> {
    var name = fallbackName.ifBlank { "공유한 파일" }
    var size = 0L
    var mime = context.contentResolver.getType(uri) ?: fallbackMime.ifBlank { "application/octet-stream" }
    try {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { c ->
            if (c.moveToFirst()) {
                val ni = c.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                val si = c.getColumnIndex(OpenableColumns.SIZE)
                if (ni >= 0 && !c.isNull(ni)) c.getString(ni)?.let { if (it.isNotBlank()) name = it }
                if (si >= 0 && !c.isNull(si)) size = c.getLong(si)
            }
        }
    } catch (_: Exception) {
    }
    if (mime == "*/*") mime = ShareExtractor.guessMime(name)
    return Triple(name, mime, size)
}

private fun buildPayloadFromShare(context: android.content.Context, input: ShareInput?): QuickPayload? {
    val ext = ShareExtractor.extract(input ?: return null) ?: return null
    if (ext.kind == "file_meta" && ext.uri.isNotBlank()) {
        val uri = Uri.parse(ext.uri)
        val (name, mime, size) = resolveFileMeta(context, uri, ext.title, ext.mimeType)
        return QuickPayload(
            kind = "file_meta",
            title = name,
            body = ext.body,
            url = "",
            mime = mime,
            uri = uri,
            fileName = name,
            sizeBytes = size
        )
    }
    return QuickPayload(kind = ext.kind, title = ext.title, body = ext.body, url = ext.url, mime = ext.mimeType)
}

@Composable
fun QuickSendScreen(activity: QuickSendActivity, intentVersion: Int) {
    val context = LocalContext.current
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    val wave = rememberRelayWave()

    val devices by RelayController.devices.collectAsStateWithLifecycle()
    val conn by RelayController.conn.collectAsStateWithLifecycle()
    val session by RelayController.session.collectAsStateWithLifecycle()

    var payload by remember(intentVersion) {
        mutableStateOf(buildPayloadFromShare(context, shareInputFromIntent(activity.intent)))
    }
    var clipboardText by remember(intentVersion) { mutableStateOf<String?>(null) }
    var clipboardChecked by remember(intentVersion) { mutableStateOf(false) }
    var clipboardKind by remember(intentVersion) { mutableStateOf(0) } // 0 none, 1 auto, 2 user tap
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf("") }
    var sentTo by remember { mutableStateOf("") }

    fun loadClipboard(auto: Boolean) {
        clipboardChecked = true
        val t = readClipboardText(context)
        if (t != null) {
            clipboardText = t
            clipboardKind = if (auto) 1 else 2
            if (!auto) error = ""
        } else if (!auto) {
            error = "클립보드에 텍스트가 없습니다."
        }
    }

    // Read the clipboard once the translucent window has focus and no share payload came in.
    DisposableEffect(view, intentVersion) {
        val listener = ViewTreeObserver.OnWindowFocusChangeListener { hasFocus ->
            if (hasFocus && payload == null && !clipboardChecked) loadClipboard(auto = true)
        }
        view.viewTreeObserver.addOnWindowFocusChangeListener(listener)
        onDispose { view.viewTreeObserver.removeOnWindowFocusChangeListener(listener) }
    }

    fun sendTo(device: OnlineDevice, origin: Offset) {
        if (busy) return
        scope.launch {
            busy = true
            error = ""
            val p = payload
            if (p != null && p.kind == "file_meta") {
                val uri = p.uri
                if (uri == null) {
                    error = "공유한 파일 주소를 읽지 못했습니다."
                    busy = false
                    return@launch
                }
                when (val r = RelayController.sendFile(uri, p.fileName, p.mime, p.sizeBytes, device.deviceId, device.name)) {
                    is RelayController.FileSend.Sent -> {
                        sentTo = device.name
                        wave.send(scope, origin) { view.relayHaptic(true) }
                        delay(640)
                        activity.finish()
                    }
                    is RelayController.FileSend.Failed -> error = r.reason
                }
            } else {
                val text = p?.let { if (it.kind == "url" && it.url.isNotBlank()) it.url else it.body } ?: clipboardText.orEmpty()
                if (text.isBlank()) {
                    error = "보낼 내용이 없습니다."
                } else {
                    val ok = RelayController.sendText(text, device.deviceId, "", device.name)
                    if (ok) {
                        sentTo = device.name
                        wave.send(scope, origin) { view.relayHaptic(true) }
                        delay(640)
                        activity.finish()
                    } else {
                        error = RelayController.notice.value.ifBlank { "보내지 못했습니다. 연결 상태를 확인해 주세요." }
                    }
                }
            }
            busy = false
        }
    }

    Box(Modifier.fillMaxSize()) {
        // Soft frosted scrim over the blurred window (blur radius comes from the theme on API 31+).
        Box(
            Modifier.fillMaxSize().background(
                Brush.verticalGradient(listOf(Color(0xB8070B14), Color(0x9C0A1424), Color(0xD1070B14)))
            )
        )

        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp)
                .padding(top = 14.dp, bottom = 22.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Top bar
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(38.dp).clip(CircleShape).background(Color(0x2938E1D6)).border(1.dp, Color(0x4D7FF0E4), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(RelayIcons.Wave, contentDescription = null, tint = RelayColors.WaveIce, modifier = Modifier.size(19.dp))
                }
                Spacer(Modifier.width(11.dp))
                Column(Modifier.weight(1f)) {
                    Text("Relay 빠른 전송", color = RelayColors.TextPrimary, style = MaterialTheme.typography.headlineSmall)
                    Text(
                        when {
                            session == null -> "LK 계정 로그인이 필요합니다"
                            conn == Conn.ONLINE -> "온라인 기기를 누르면 바로 보냅니다"
                            conn == Conn.CONNECTING -> "LK 계정에 연결하는 중…"
                            else -> "연결이 끊겨 다시 연결하는 중…"
                        },
                        color = RelayColors.TextSecondary,
                        style = MaterialTheme.typography.bodySmall
                    )
                }
                Box(
                    Modifier.size(38.dp).clip(CircleShape).background(Color(0x24FFFFFF)).border(1.dp, Color(0x33FFFFFF), CircleShape)
                        .clickable { activity.finish() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(RelayIcons.Close, contentDescription = "닫기", tint = RelayColors.TextSecondary, modifier = Modifier.size(17.dp))
                }
            }

            // Payload preview
            PayloadPreview(
                payload = payload,
                clipboardText = clipboardText,
                clipboardAuto = clipboardKind == 1,
                onLoadClipboard = { loadClipboard(auto = false) }
            )

            // Devices
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("어느 기기로 보낼까요", color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                    if (devices.isNotEmpty()) Caption(devices.size.toString() + "대 온라인")
                }
                if (session == null) {
                    NoticeLine("LK 계정에 로그인되어 있지 않습니다. Relay를 열어 로그인해 주세요.", color = RelayColors.Warn)
                    GlassButton("Relay 열기", icon = RelayIcons.OpenExternal, modifier = Modifier.fillMaxWidth(), onClick = {
                        try {
                            context.startActivity(RelayIntents.mainIntent(context))
                        } catch (_: Exception) {
                        }
                        activity.finish()
                    })
                } else if (devices.isEmpty()) {
                    Caption(
                        if (conn == Conn.ONLINE) "지금 온라인인 다른 기기가 없습니다. 같은 LK 계정으로 다른 기기에서 Relay를 열어 두세요."
                        else "기기 목록을 불러오는 중입니다."
                    )
                    GlassButton("Relay 열기", icon = RelayIcons.OpenExternal, modifier = Modifier.fillMaxWidth(), onClick = {
                        try {
                            context.startActivity(RelayIntents.mainIntent(context))
                        } catch (_: Exception) {
                        }
                        activity.finish()
                    })
                } else {
                    val rows = devices.chunked(2)
                    rows.forEach { row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                            row.forEach { d ->
                                DevicePill(
                                    device = d,
                                    busy = busy,
                                    enabled = conn == Conn.ONLINE && !busy,
                                    modifier = Modifier.weight(1f),
                                    onClick = { origin -> sendTo(d, origin) }
                                )
                            }
                            if (row.size == 1) Spacer(Modifier.weight(1f))
                        }
                    }
                }
            }

            if (sentTo.isNotBlank()) {
                NoticeLine("보냄 · " + sentTo + " — 유리 파동이 위로 퍼져 나갑니다.", color = RelayColors.Good)
            }
            if (error.isNotBlank()) {
                NoticeLine(error, color = RelayColors.Danger)
            }

            Caption("텍스트·링크는 LK 계정 채널로 바로, 사진·파일은 같은 Wi-Fi에서 1회용 링크로 전송됩니다 (최대 512 MB · 10분).")
        }

        RelayWaveCanvas(wave, Modifier.fillMaxSize())
    }
}

@Composable
private fun PayloadPreview(payload: QuickPayload?, clipboardText: String?, clipboardAuto: Boolean, onLoadClipboard: () -> Unit) {
    val kind: String
    val title: String
    val detail: String
    val glyph: ImageVector
    when {
        payload != null -> {
            kind = payload.kind
            title = payload.title
            detail = when (payload.kind) {
                "file_meta" -> listOf(
                    ShareExtractor.formatSize(payload.sizeBytes).takeIf { payload.sizeBytes > 0 } ?: "크기 확인 중",
                    payload.mime,
                    "같은 Wi-Fi에서 바로 전송"
                ).filter { it.isNotBlank() }.joinToString(" · ")
                "url" -> payload.url.ifBlank { payload.body }
                else -> payload.body
            }
            glyph = kindIcon(kind)
        }
        clipboardText != null -> {
            val c = PayloadClassifier.classify(clipboardText)
            kind = c?.kind ?: "text"
            title = c?.title ?: "클립보드"
            detail = clipboardText
            glyph = RelayIcons.Clipboard
        }
        else -> {
            kind = "text"
            title = "보낼 내용을 고르세요"
            detail = "공유한 내용이 없습니다. 클립보드의 텍스트를 가져와 보낼 수 있습니다."
            glyph = RelayIcons.Clipboard
        }
    }
    GlassCard(Modifier.fillMaxWidth(), padding = PaddingValues(16.dp), blurRadius = 16.dp) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(34.dp).clip(CircleShape).background(Color(0x2938E1D6)).border(1.dp, Color(0x4D7FF0E4), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(glyph, contentDescription = null, tint = RelayColors.WaveIce, modifier = Modifier.size(17.dp))
            }
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text(
                    when {
                        payload != null -> kindLabel(kind) + " · " + title
                        clipboardText != null -> "클립보드 · " + kindLabel(kind) + (if (clipboardAuto) " (자동으로 읽음)" else "") + " · " + title
                        else -> title
                    },
                    color = RelayColors.TextPrimary,
                    style = MaterialTheme.typography.titleSmall,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(Modifier.height(2.dp))
                Text(detail, color = RelayColors.TextSecondary, style = MaterialTheme.typography.bodySmall, maxLines = 4, overflow = TextOverflow.Ellipsis)
            }
        }
        if (payload == null) {
            Spacer(Modifier.height(10.dp))
            GlassButton("클립보드에서 가져오기", icon = RelayIcons.Clipboard, compact = true, modifier = Modifier.fillMaxWidth(), onClick = onLoadClipboard)
        }
    }
}

@Composable
private fun DevicePill(device: OnlineDevice, busy: Boolean, enabled: Boolean, modifier: Modifier = Modifier, onClick: (Offset) -> Unit) {
    var origin by remember { mutableStateOf(Offset.Zero) }
    val shape = RoundedCornerShape(22.dp)
    Column(
        modifier
            .clip(shape)
            .background(Brush.verticalGradient(listOf(Color(0x2EFFFFFF), Color(0x0FFFFFFF))))
            .border(1.dp, Brush.verticalGradient(listOf(RelayColors.HairlineTop, RelayColors.HairlineBottom)), shape)
            .onGloballyPositioned { origin = it.boundsInRoot().center }
            .clickable(enabled = enabled) { onClick(origin) }
            .padding(horizontal = 14.dp, vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            Modifier.size(40.dp).clip(CircleShape).background(Color(0x2938E1D6)).border(1.dp, Color(0x4D7FF0E4), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(platformIcon(device.platform), contentDescription = null, tint = RelayColors.WaveIce, modifier = Modifier.size(20.dp))
        }
        Spacer(Modifier.height(9.dp))
        Text(device.name, color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
        Text(
            io.lk.relay.core.DevicePresence.platformLabel(device.platform) + (if (busy) " · 보내는 중" else ""),
            color = RelayColors.TextTertiary,
            style = MaterialTheme.typography.bodySmall
        )
    }
}
