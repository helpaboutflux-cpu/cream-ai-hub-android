package io.lk.relay.data

/**
 * Fixed Relay settings.
 *
 * The Supabase URL and publishable (anon) key are the same public values the LK
 * web services ship in `lemon-cloud-config.js`; access control lives in RLS /
 * Realtime policies on the server. No service-role or secret key is in the app.
 */
object RelayConfig {
    const val SUPABASE_URL = "https://dgqagaiaykmrmmyxqtol.supabase.co"
    const val SUPABASE_ANON = "sb_publishable_RJ0U_IQwByuK-3Sqa9j0uQ_l_7AmZEY"

    const val APP_NAME = "Relay"
    const val APP_VERSION = "1.0.0"

    /** Realtime broadcast event name carried inside the relay:v1 channel. */
    const val CHANNEL_USER_PREFIX = "realtime:relay:v1:"

    const val NOTIFICATION_CHANNEL_INCOMING = "relay_incoming"
    const val NOTIFICATION_CHANNEL_SERVICE = "relay_edge_service"
    const val NOTIFICATION_ID_SERVICE = 4101
    const val NOTIFICATION_ID_INCOMING = 4200

    /** Where same-Wi-Fi downloads are saved (app-specific external files dir). */
    const val DOWNLOAD_DIR = "Relay"
}
