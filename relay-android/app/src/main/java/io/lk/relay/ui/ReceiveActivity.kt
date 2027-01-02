package io.lk.relay.ui

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import io.lk.relay.core.RelayProtocol.RelayPayload
import io.lk.relay.data.RelayController
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File

/**
 * Incoming card shown over the current screen (when 받는 즉시 자동 열기 is on) or
 * from the heads-up notification. A matching luminous wave washes softly downward
 * as the card lands. Actions: open link, copy, receive a LAN file honestly.
 */
class ReceiveActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                window.setBackgroundBlurRadius(56)
            } catch (_: Exception) {
            }
        }
        val payload = RelayIntents.payloadFrom(intent)
        if (payload == null) {
            finish()
            return
        }
        setContent { RelayTheme { ReceiveScreen(this, payload) } }
    }
}

@Composable
private fun ReceiveScreen(activity: ReceiveActivity, payload: RelayPayload) {
    val context = LocalContext.current
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    val wave = rememberRelayWave()
    val config = LocalConfiguration.current
    val density = LocalDensity.current
    val screenWpx = with(density) { config.screenWidthDp.dp.toPx() }

    var notice by remember { mutableStateOf("") }
    var noticeColor by remember { mutableStateOf(RelayColors.WaveIce) }
    var savedFile by remember { mutableStateOf<File?>(null) }
    var busy by remember { mutableStateOf(false) }

    LaunchedEffect(payload.id) {
        wave.receive(scope, Offset(screenWpx / 2f, 0f)) { view.relayHaptic(false) }
    }

    Box(Modifier.fillMaxSize()) {
        Box(
            Modifier.fillMaxSize().background(
                Brush.verticalGradient(listOf(Color(0xC2070B14), Color(0xB30A1424), Color(0xDB070B14)))
            )
        )

        Column(
            Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 22.dp)
                .padding(top = 26.dp, bottom = 26.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            GlassCard(Modifier.fillMaxWidth(), padding = PaddingValues(20.dp), blurRadius = 20.dp) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        Modifier.size(42.dp).clip(CircleShape).background(Color(0x2938E1D6)).border(1.dp, Color(0x4D7FF0E4), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(kindIcon(payload.kind), contentDescription = null, tint = RelayColors.WaveIce, modifier = Modifier.size(21.dp))
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(
                            payload.fromName + " 님이 보냄",
                            color = RelayColors.TextSecondary,
                            style = MaterialTheme.typography.bodySmall
                        )
                        Text(
                            kindLabel(payload.kind) + " · " + clockTime(payload.ts),
                            color = RelayColors.TextTertiary,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
                Spacer(Modifier.height(14.dp))
                Text(
                    payload.title.ifBlank { kindLabel(payload.kind) },
                    color = RelayColors.TextPrimary,
                    style = MaterialTheme.typography.headlineSmall
                )
                Spacer(Modifier.height(8.dp))

                when (payload.kind) {
                    "url" -> {
                        if (payload.url.isNotBlank()) {
                            Text(payload.url, color = RelayColors.WaveCyan, style = MaterialTheme.typography.bodyLarge)
                            Spacer(Modifier.height(6.dp))
                        }
                        if (payload.body.isNotBlank() && payload.body != payload.url) {
                            Text(payload.body, color = RelayColors.TextSecondary, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                    "file_meta" -> {
                        Text(payload.title, color = RelayColors.TextPrimary, style = MaterialTheme.typography.titleMedium)
                        Spacer(Modifier.height(4.dp))
                        Text(payload.body, color = RelayColors.TextSecondary, style = MaterialTheme.typography.bodyMedium)
                        Spacer(Modifier.height(6.dp))
                        Caption("보낸 기기와 같은 Wi-Fi에 있을 때만 받을 수 있습니다. 링크는 10분 뒤 만료되고 한 번만 받을 수 있습니다.")
                    }
                    else -> {
                        Text(payload.body, color = RelayColors.TextPrimary, style = MaterialTheme.typography.bodyLarge)
                    }
                }

                if (notice.isNotBlank()) {
                    Spacer(Modifier.height(12.dp))
                    NoticeLine(notice, color = noticeColor)
                }

                Spacer(Modifier.height(16.dp))
                when (payload.kind) {
                    "url" -> {
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            GlassButton("열기", icon = RelayIcons.OpenExternal, primary = true, modifier = Modifier.weight(1f)) {
                                try {
                                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(payload.url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                                } catch (_: Exception) {
                                    notice = "열 수 있는 브라우저가 없습니다."
                                    noticeColor = RelayColors.Warn
                                }
                            }
                            GlassButton("복사", icon = RelayIcons.Copy, modifier = Modifier.weight(1f)) {
                                copyToClipboard(context, "Relay", payload.url)
                                notice = "링크를 복사했습니다."
                                noticeColor = RelayColors.Good
                            }
                        }
                    }
                    "file_meta" -> {
                        if (savedFile == null) {
                            GlassButton(
                                text = if (busy) "받는 중…" else "받기",
                                icon = RelayIcons.Download,
                                primary = true,
                                enabled = !busy,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                scope.launch {
                                    busy = true
                                    when (val r = RelayController.downloadIncoming(payload)) {
                                        is RelayController.DownloadResult.Ok -> {
                                            savedFile = r.file
                                            notice = "저장했습니다. " + r.file.absolutePath
                                            noticeColor = RelayColors.Good
                                        }
                                        is RelayController.DownloadResult.Err -> {
                                            notice = r.reason
                                            noticeColor = RelayColors.Danger
                                        }
                                    }
                                    busy = false
                                }
                            }
                        } else {
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                GlassButton("열기", icon = RelayIcons.OpenExternal, primary = true, modifier = Modifier.weight(1f)) {
                                    savedFile?.let { RelayController.openFile(context, it) }
                                }
                                GlassButton("복사", icon = RelayIcons.Copy, modifier = Modifier.weight(1f)) {
                                    copyToClipboard(context, "Relay", payload.url)
                                    notice = "파일 링크를 복사했습니다."
                                    noticeColor = RelayColors.Good
                                }
                            }
                        }
                    }
                    else -> {
                        GlassButton("복사", icon = RelayIcons.Copy, primary = true, modifier = Modifier.fillMaxWidth()) {
                            copyToClipboard(context, "Relay", payload.body)
                            notice = "복사했습니다."
                            noticeColor = RelayColors.Good
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
                GlassButton("닫기", modifier = Modifier.fillMaxWidth()) {
                    scope.launch {
                        delay(60)
                        activity.finish()
                    }
                }
            }
        }

        RelayWaveCanvas(wave, Modifier.fillMaxSize())
    }
}
