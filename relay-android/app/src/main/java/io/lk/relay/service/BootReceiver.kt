package io.lk.relay.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Settings
import io.lk.relay.data.RelayController

/** Restores the edge handle service after reboot or app update when it was switched on. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        if (action != Intent.ACTION_BOOT_COMPLETED && action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        RelayController.init(context)
        if (RelayController.prefs.edgeEnabled() && Settings.canDrawOverlays(context)) {
            EdgeHandleService.start(context)
        }
    }
}
