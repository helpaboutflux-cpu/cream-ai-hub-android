package io.lk.relay.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import io.lk.relay.R
import io.lk.relay.core.RelayProtocol.RelayPayload
import io.lk.relay.data.RelayConfig
import io.lk.relay.ui.RelayIntents

/** Notification channels and the incoming-relay heads-up notification. */
object RelayNotifications {
    fun ensureChannels(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = context.getSystemService(NotificationManager::class.java) ?: return

        val incoming = NotificationChannel(
            RelayConfig.NOTIFICATION_CHANNEL_INCOMING,
            "받은 Relay",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "다른 기기에서 보낸 링크·텍스트·파일이 도착하면 알립니다."
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 25, 40, 25)
            setShowBadge(true)
        }
        val service = NotificationChannel(
            RelayConfig.NOTIFICATION_CHANNEL_SERVICE,
            "Relay 하단 모서리 손잡이",
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = "화면 아래 모서리에 유리 손잡이를 띄우는 동안 조용히 표시됩니다."
            setShowBadge(false)
        }
        nm.createNotificationChannel(incoming)
        nm.createNotificationChannel(service)
    }

    fun notifyIncoming(context: Context, payload: RelayPayload) {
        ensureChannels(context)
        val nm = NotificationManagerCompat.from(context)
        if (!nm.areNotificationsEnabled()) return
        val intent = RelayIntents.incomingIntent(context, payload)
        val pi = PendingIntent.getActivity(
            context,
            payload.id.hashCode(),
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val preview = when {
            payload.kind == "url" -> payload.url.ifBlank { payload.body }
            payload.kind == "file_meta" -> "파일 · " + payload.title
            else -> payload.body
        }.replace('\n', ' ').take(120)

        val n = NotificationCompat.Builder(context, RelayConfig.NOTIFICATION_CHANNEL_INCOMING)
            .setSmallIcon(R.drawable.ic_stat_relay)
            .setContentTitle(payload.title.ifBlank { payload.fromName + "에서 보냄" })
            .setContentText(preview)
            .setSubText(payload.fromName + " · Relay")
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setOnlyAlertOnce(false)
            .setContentIntent(pi)
            .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
            .build()
        try {
            nm.notify(RelayConfig.NOTIFICATION_ID_INCOMING + (payload.id.hashCode() and 0xFF), n)
        } catch (_: SecurityException) {
        }
    }

    fun buildServiceNotification(context: Context): android.app.Notification {
        ensureChannels(context)
        val open = RelayIntents.mainIntent(context)
        val pi = PendingIntent.getActivity(context, 1, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        return NotificationCompat.Builder(context, RelayConfig.NOTIFICATION_CHANNEL_SERVICE)
            .setSmallIcon(R.drawable.ic_stat_relay)
            .setContentTitle("Relay 하단 모서리 손잡이")
            .setContentText("모서리 손잡이를 위로 쓸어올리면 빠른 전송이 열립니다.")
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(true)
            .setSilent(true)
            .setContentIntent(pi)
            .build()
    }
}
