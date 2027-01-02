package io.lk.relay.ui

import android.content.Context
import android.content.Intent
import io.lk.relay.core.RelayProtocol
import io.lk.relay.core.RelayProtocol.RelayPayload

/** Intent builders shared by notifications, the edge handle service and the activities. */
object RelayIntents {
    const val ACTION_QUICK_SEND = "io.lk.relay.action.QUICK_SEND"
    const val EXTRA_PAYLOAD_JSON = "relay_payload_json"
    const val EXTRA_SOURCE = "relay_source"

    fun mainIntent(context: Context): Intent =
        Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)

    fun quickSendIntent(context: Context, source: String = "internal"): Intent =
        Intent(context, QuickSendActivity::class.java)
            .setAction(ACTION_QUICK_SEND)
            .putExtra(EXTRA_SOURCE, source)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)

    fun incomingIntent(context: Context, payload: RelayPayload): Intent =
        Intent(context, ReceiveActivity::class.java)
            .putExtra(EXTRA_PAYLOAD_JSON, RelayProtocol.encode(payload))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)

    fun payloadFrom(intent: Intent?): RelayPayload? {
        val raw = intent?.getStringExtra(EXTRA_PAYLOAD_JSON) ?: return null
        val d = RelayProtocol.decode(raw)
        return if (d is RelayProtocol.Decoded.Ok) d.payload else null
    }
}
