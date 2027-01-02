package io.lk.relay.ui

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Build
import android.view.HapticFeedbackConstants
import android.view.View
import androidx.compose.ui.graphics.vector.ImageVector
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** One crisp haptic tick for wave launch / landing. */
fun View.relayHaptic(strong: Boolean) {
    val c = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        if (strong) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CLOCK_TICK
    } else {
        HapticFeedbackConstants.VIRTUAL_KEY
    }
    performHapticFeedback(c)
}

/** Reads the clipboard while the app is in the foreground (explicit user tap only). */
fun readClipboardText(context: Context): String? {
    return try {
        val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return null
        val clip = cm.primaryClip ?: return null
        if (clip.itemCount == 0) return null
        clip.getItemAt(0).text?.toString()?.takeIf { it.isNotBlank() }
    } catch (_: Exception) {
        null
    }
}

fun copyToClipboard(context: Context, label: String, text: String) {
    try {
        val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager ?: return
        cm.setPrimaryClip(ClipData.newPlainText(label, text))
    } catch (_: Exception) {
    }
}

fun kindIcon(kind: String): ImageVector = when (kind) {
    "url" -> RelayIcons.Link
    "file_meta" -> RelayIcons.File
    "context" -> RelayIcons.Wave
    else -> RelayIcons.TextLines
}

fun kindLabel(kind: String): String = when (kind) {
    "url" -> "링크"
    "file_meta" -> "파일"
    "context" -> "화면 정보"
    else -> "텍스트"
}

fun platformIcon(platform: String): ImageVector = when (platform.lowercase()) {
    "tablet" -> RelayIcons.Tablet
    "windows", "pc", "mac", "macos", "web" -> RelayIcons.Laptop
    "tv" -> RelayIcons.Tv
    else -> RelayIcons.Phone
}

/** "방금", "3분 전", or a short clock time for older items. */
fun relativeTime(ts: Long, now: Long = System.currentTimeMillis()): String {
    val diff = now - ts
    return when {
        diff < 0 -> ""
        diff < 60_000L -> "방금"
        diff < 3_600_000L -> (diff / 60_000L).toString() + "분 전"
        diff < 86_400_000L -> (diff / 3_600_000L).toString() + "시간 전"
        else -> SimpleDateFormat("M월 d일 HH:mm", Locale.KOREA).format(Date(ts))
    }
}

fun clockTime(ts: Long): String = SimpleDateFormat("HH:mm", Locale.KOREA).format(Date(ts))
