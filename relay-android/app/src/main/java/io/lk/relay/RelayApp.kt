package io.lk.relay

import android.app.Application
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat
import io.lk.relay.data.RelayController
import io.lk.relay.ui.RelayIntents

class RelayApp : Application() {
    override fun onCreate() {
        super.onCreate()
        RelayController.init(this)
        publishShortcuts()
    }

    /**
     * Publishes the "Relay 빠른 전송" dynamic shortcut so One Hand Operation+ and
     * Good Lock RegiStar shortcut pickers can target quick send directly without a
     * second home-screen icon.
     */
    private fun publishShortcuts() {
        try {
            val shortcut = ShortcutInfoCompat.Builder(this, "relay_quick_send")
                .setShortLabel("Relay 빠른 전송")
                .setLongLabel("Relay 빠른 전송 열기")
                .setIcon(IconCompat.createWithResource(this, R.drawable.ic_stat_relay))
                .setIntent(RelayIntents.quickSendIntent(this, "shortcut"))
                .build()
            ShortcutManagerCompat.setDynamicShortcuts(this, listOf(shortcut))
        } catch (_: Exception) {
        }
    }
}
