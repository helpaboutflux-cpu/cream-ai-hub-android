package io.lk.relay.data

import android.content.Context
import android.content.SharedPreferences
import io.lk.relay.core.DeviceNames
import io.lk.relay.core.EdgeHandleGeometry
import io.lk.relay.core.EdgeHandleGeometry.HandleSpec
import io.lk.relay.core.EdgeHandleGeometry.Side
import java.security.SecureRandom

/**
 * Non-secret local preferences: this device's id / friendly name, edge handle
 * tuning and the auto-open switch. Tokens live only in [SessionStore].
 */
class RelayPrefs(context: Context) {
    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences("relay_prefs_v1", Context.MODE_PRIVATE)

    fun deviceId(): String {
        val cur = prefs.getString(K_DEVICE_ID, null)
        if (cur != null && cur.length >= 8) return cur
        val id = generateDeviceId()
        prefs.edit().putString(K_DEVICE_ID, id).apply()
        return id
    }

    fun deviceName(defaultModel: String): String {
        val cur = prefs.getString(K_DEVICE_NAME, null)
        if (!cur.isNullOrBlank()) return cur
        return DeviceNames.friendly(defaultModel)
    }

    fun setDeviceName(name: String) {
        prefs.edit().putString(K_DEVICE_NAME, DeviceNames.sanitize(name)).apply()
    }

    fun platform(defaultModel: String): String {
        val cur = prefs.getString(K_PLATFORM, null)
        if (!cur.isNullOrBlank()) return cur
        return DeviceNames.platformFor(defaultModel)
    }

    fun setPlatform(p: String) {
        prefs.edit().putString(K_PLATFORM, p).apply()
    }

    fun edgeEnabled(): Boolean = prefs.getBoolean(K_EDGE_ENABLED, false)
    fun setEdgeEnabled(v: Boolean) = prefs.edit().putBoolean(K_EDGE_ENABLED, v).apply()

    fun handleSpec(): HandleSpec = HandleSpec(
        side = Side.fromWire(prefs.getString(K_EDGE_SIDE, Side.BOTH.wire)),
        heightDp = prefs.getFloat(K_EDGE_HEIGHT, 96f),
        opacity = prefs.getFloat(K_EDGE_OPACITY, EdgeHandleGeometry.DEFAULT_OPACITY)
    )

    fun setHandleSpec(spec: HandleSpec) {
        val c = EdgeHandleGeometry.clamp(spec)
        prefs.edit()
            .putString(K_EDGE_SIDE, c.side.wire)
            .putFloat(K_EDGE_HEIGHT, c.heightDp)
            .putFloat(K_EDGE_OPACITY, c.opacity)
            .apply()
    }

    fun autoOpen(): Boolean = prefs.getBoolean(K_AUTO_OPEN, false)
    fun setAutoOpen(v: Boolean) = prefs.edit().putBoolean(K_AUTO_OPEN, v).apply()

    fun hasSeenEdgeGuide(): Boolean = prefs.getBoolean(K_SEEN_EDGE, false)
    fun markSeenEdgeGuide() = prefs.edit().putBoolean(K_SEEN_EDGE, true).apply()

    companion object {
        private const val K_DEVICE_ID = "device_id"
        private const val K_DEVICE_NAME = "device_name"
        private const val K_PLATFORM = "platform"
        private const val K_EDGE_ENABLED = "edge_enabled"
        private const val K_EDGE_SIDE = "edge_side"
        private const val K_EDGE_HEIGHT = "edge_height"
        private const val K_EDGE_OPACITY = "edge_opacity"
        private const val K_AUTO_OPEN = "auto_open"
        private const val K_SEEN_EDGE = "seen_edge"

        private const val ID_ALPHABET = "abcdefghijkmnopqrstuvwxyz23456789"

        /** Stable random device id: 16 chars of [a-z2-9], same style as the web LK device id. */
        fun generateDeviceId(random: SecureRandom = SecureRandom()): String {
            val sb = StringBuilder(16)
            repeat(16) { sb.append(ID_ALPHABET[random.nextInt(ID_ALPHABET.length)]) }
            return sb.toString()
        }
    }
}
