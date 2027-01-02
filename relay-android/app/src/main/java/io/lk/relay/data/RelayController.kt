package io.lk.relay.data

import android.content.Context
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import io.lk.relay.core.DevicePresence
import io.lk.relay.core.DevicePresence.OnlineDevice
import io.lk.relay.core.HistoryCodec
import io.lk.relay.core.HistoryCodec.HistoryEntry
import io.lk.relay.core.LanTransfer
import io.lk.relay.core.PayloadClassifier
import io.lk.relay.core.RelayProtocol
import io.lk.relay.core.RelayProtocol.RelayPayload
import io.lk.relay.core.RealtimeFrames
import io.lk.relay.service.RelayNotifications
import io.lk.relay.ui.RelayIntents
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.util.concurrent.TimeUnit

/**
 * Process-wide Relay state: LK account session, one Realtime channel for the
 * account, the online device list, send/receive plumbing and local history.
 * Both the main dashboard and the translucent quick-send / receive screens share it.
 */
object RelayController {
    enum class Conn { SIGNED_OUT, CONNECTING, ONLINE, OFFLINE }

    private lateinit var app: Context
    private lateinit var prefsRef: RelayPrefs
    private lateinit var sessionRef: SessionStore
    private lateinit var historyRef: HistoryRepository
    private lateinit var lanRef: LanFileServer
    private val api = LkAccountApi()

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val downloadClient = OkHttpClient.Builder()
        .connectTimeout(8, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .build()

    private val _session = MutableStateFlow<LkSession?>(null)
    val session: StateFlow<LkSession?> = _session.asStateFlow()

    private val _conn = MutableStateFlow(Conn.SIGNED_OUT)
    val conn: StateFlow<Conn> = _conn.asStateFlow()

    private val _devices = MutableStateFlow<List<OnlineDevice>>(emptyList())
    val devices: StateFlow<List<OnlineDevice>> = _devices.asStateFlow()

    private val _history = MutableStateFlow<List<HistoryEntry>>(emptyList())
    val history: StateFlow<List<HistoryEntry>> = _history.asStateFlow()

    private val _notice = MutableStateFlow("")
    val notice: StateFlow<String> = _notice.asStateFlow()

    private val _incoming = MutableSharedFlow<RelayPayload>(extraBufferCapacity = 8)
    val incoming = _incoming.asSharedFlow()

    private var client: RealtimeClient? = null
    private var reconnectJob: Job? = null
    private var wantOnline = false
    private var presenceState: Map<String, DevicePresence.Entry> = emptyMap()
    private var initialized = false

    fun init(context: Context) {
        if (initialized) return
        app = context.applicationContext
        prefsRef = RelayPrefs(app)
        sessionRef = SessionStore(app)
        historyRef = HistoryRepository(app)
        lanRef = LanFileServer(app)
        RelayNotifications.ensureChannels(app)
        _session.value = sessionRef.load()
        _history.value = historyRef.load()
        initialized = true
        if (_session.value != null) start()
        scope.launch {
            while (true) {
                delay(20_000)
                if (presenceState.isNotEmpty()) recomputeDevices()
            }
        }
    }

    val prefs: RelayPrefs get() = prefsRef
    val historyRepository: HistoryRepository get() = historyRef

    fun deviceId(): String = prefsRef.deviceId()
    fun lastEmail(): String = sessionRef.lastEmail()
    fun deviceName(): String = prefsRef.deviceName(Build.MODEL)
    fun platform(): String = prefsRef.platform(Build.MODEL)
    fun selfDevice(): OnlineDevice = OnlineDevice(deviceId(), deviceName(), platform(), System.currentTimeMillis(), isSelf = true)

    fun setDeviceName(name: String) {
        prefsRef.setDeviceName(name)
        updatePresenceMeta()
    }

    fun postNotice(text: String) {
        _notice.value = text
    }

    fun clearNotice() {
        _notice.value = ""
    }

    // ---------------- LK account ----------------

    fun start() {
        wantOnline = true
        scope.launch { connectNow() }
    }

    private suspend fun connectNow() {
        val s = _session.value ?: run {
            _conn.value = Conn.SIGNED_OUT
            return
        }
        _conn.value = Conn.CONNECTING
        var active = s
        if (s.isExpiring(System.currentTimeMillis())) {
            when (val r = api.refresh(s)) {
                is LkAccountApi.Result.Ok -> {
                    active = r.value
                    sessionRef.save(active)
                    _session.value = active
                }
                is LkAccountApi.Result.Err -> {
                    if (r.status == 400 || r.status == 401) {
                        clearLocalSession()
                        _notice.value = "로그인이 만료되었습니다. 다시 로그인해 주세요."
                        return
                    }
                }
            }
        }
        client?.close()
        presenceState = emptyMap()
        _devices.value = emptyList()
        val c = RealtimeClient(
            supabaseUrl = RelayConfig.SUPABASE_URL,
            anonKey = RelayConfig.SUPABASE_ANON,
            accessToken = active.accessToken,
            channelTopic = RealtimeFrames.channelTopic(active.userId),
            deviceId = deviceId(),
            presenceMeta = {
                RealtimeFrames.presenceMeta(deviceName(), platform(), System.currentTimeMillis())
            },
            listener = listener
        )
        client = c
        c.connect()
    }

    private val listener = object : RealtimeClient.Listener {
        override fun onJoined() {
            scope.launch {
                _conn.value = Conn.ONLINE
                _notice.value = "LK 계정으로 연결되었습니다."
            }
        }

        override fun onPresence(devices: Map<String, DevicePresence.Entry>) {
            scope.launch {
                presenceState = devices
                recomputeDevices()
            }
        }

        override fun onRelay(payload: RelayPayload) {
            scope.launch { handleIncoming(payload) }
        }

        override fun onClosed(reason: String) {
            scope.launch {
                if (!wantOnline) return@launch
                _conn.value = Conn.OFFLINE
                _devices.value = emptyList()
                scheduleReconnect()
            }
        }
    }

    private fun scheduleReconnect() {
        reconnectJob?.cancel()
        reconnectJob = scope.launch {
            delay(5_000)
            if (wantOnline && _session.value != null) connectNow()
        }
    }

    private fun recomputeDevices() {
        _devices.value = DevicePresence.onlineDevices(presenceState, deviceId(), System.currentTimeMillis())
    }

    private fun updatePresenceMeta() {
        // Reconnecting re-tracks presence with the new name; cheap enough on rename.
        if (wantOnline && _session.value != null) scope.launch { connectNow() }
    }

    suspend fun signIn(email: String, password: String): String? {
        val problem = io.lk.relay.core.LkAuthRules.loginProblem(email, password)
        if (problem != null) return problem
        return when (val r = api.signInWithPassword(email, password)) {
            is LkAccountApi.Result.Ok -> {
                onSignedIn(r.value)
                null
            }
            is LkAccountApi.Result.Err -> r.message
        }
    }

    suspend fun signUp(email: String, password: String): String? {
        val problem = io.lk.relay.core.LkAuthRules.signUpProblem(email, password)
        if (problem != null) return problem
        return when (val r = api.signUp(email, password)) {
            is LkAccountApi.Result.Ok -> {
                onSignedIn(r.value)
                null
            }
            is LkAccountApi.Result.Err -> r.message
        }
    }

    suspend fun sendEmailOtp(email: String): String? {
        if (!io.lk.relay.core.LkAuthRules.isEmail(email)) return "이메일 주소를 확인해 주세요."
        return when (val r = api.sendEmailOtp(email)) {
            is LkAccountApi.Result.Ok -> null
            is LkAccountApi.Result.Err -> r.message
        }
    }

    suspend fun verifyEmailOtp(email: String, code: String): String? {
        val problem = io.lk.relay.core.LkAuthRules.otpProblem(email, code)
        if (problem != null) return problem
        return when (val r = api.verifyEmailOtp(email, code)) {
            is LkAccountApi.Result.Ok -> {
                onSignedIn(r.value)
                null
            }
            is LkAccountApi.Result.Err -> r.message
        }
    }

    private fun onSignedIn(s: LkSession) {
        sessionRef.save(s)
        sessionRef.setLastEmail(s.email)
        _session.value = s
        _notice.value = "LK 계정에 로그인했습니다."
        start()
    }

    suspend fun signOut() {
        wantOnline = false
        reconnectJob?.cancel()
        val s = _session.value
        if (s != null) withContext(Dispatchers.IO) { api.signOut(s) }
        client?.close()
        client = null
        clearLocalSession()
        _notice.value = "로그아웃했습니다."
    }

    private fun clearLocalSession() {
        wantOnline = false
        reconnectJob?.cancel()
        client?.close()
        client = null
        sessionRef.clear()
        _session.value = null
        _conn.value = Conn.SIGNED_OUT
        _devices.value = emptyList()
        presenceState = emptyMap()
    }

    // ---------------- Sending ----------------

    /** Sends already-built text/url/context payload over Realtime and records history. */
    fun sendPayload(payload: RelayPayload, targetName: String = ""): Boolean {
        val errors = RelayProtocol.validate(payload)
        if (errors.isNotEmpty()) {
            _notice.value = "보낼 수 없는 형식입니다 (" + errors.joinToString(",") + ")"
            return false
        }
        val c = client
        if (_session.value == null || c == null || !c.isJoined) {
            _notice.value = "LK 계정에 연결되어 있지 않습니다. 로그인과 연결 상태를 확인해 주세요."
            return false
        }
        val ok = c.send(payload)
        if (ok) {
            recordHistory(HistoryEntry(HistoryCodec.DIRECTION_OUT, payload, System.currentTimeMillis(), "to:${payload.toDeviceId}"))
            _notice.value = "보냄 · " + (targetName.ifBlank { if (payload.toDeviceId == RelayProtocol.BROADCAST_ALL) "모든 기기" else "기기" }) + " · " + payload.title
        } else {
            _notice.value = "연결이 잠시 끊겼습니다. 다시 시도해 주세요."
        }
        return ok
    }

    fun sendText(text: String, toDeviceId: String, appLabel: String = "", targetName: String = ""): Boolean {
        val p = PayloadClassifier.payloadForText(text, deviceId(), deviceName(), toDeviceId, System.currentTimeMillis(), appLabel)
        if (p == null) {
            _notice.value = "보낼 내용이 비어 있습니다."
            return false
        }
        return sendPayload(p, targetName)
    }

    sealed class FileSend {
        data class Sent(val payload: RelayPayload, val offer: LanFileServer.Offer) : FileSend()
        data class Failed(val reason: String) : FileSend()
    }

    /** Serves the picked file on the LAN and broadcasts its one-time link as file_meta. */
    suspend fun sendFile(uri: Uri, name: String, mime: String, sizeBytes: Long, toDeviceId: String, targetName: String = ""): FileSend {
        if (_session.value == null || client?.isJoined != true) {
            return FileSend.Failed("LK 계정에 연결되어 있지 않습니다.")
        }
        if (sizeBytes > LanTransfer.MAX_FILE_BYTES) {
            return FileSend.Failed("파일이 너무 큽니다. 같은 Wi-Fi 파일 전송은 최대 512 MB까지입니다.")
        }
        // Copy into app-private cache first: a share-intent URI grant ends when the quick-send
        // activity closes, but the receiver may download a few seconds later from the LAN server.
        val safeName = name.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "relay_file" }.take(120)
        val cacheDir = File(app.cacheDir, "relay_out").apply { mkdirs() }
        val local = File(cacheDir, System.currentTimeMillis().toString() + "_" + safeName)
        try {
            val copied = withContext(Dispatchers.IO) {
                val input = app.contentResolver.openInputStream(uri)
                if (input == null) {
                    0L
                } else {
                    input.use { src -> local.outputStream().use { out -> src.copyTo(out, 64 * 1024) } }
                    local.length()
                }
            }
            if (copied <= 0L) {
                local.delete()
                return FileSend.Failed("공유한 파일을 읽지 못했습니다.")
            }
            if (copied > LanTransfer.MAX_FILE_BYTES) {
                local.delete()
                return FileSend.Failed("파일이 너무 큽니다. 같은 Wi-Fi 파일 전송은 최대 512 MB까지입니다.")
            }
            // Best-effort cleanup of stale cached copies from earlier sends.
            withContext(Dispatchers.IO) {
                val cutoff = System.currentTimeMillis() - 6 * 60 * 60 * 1000L
                cacheDir.listFiles()?.filter { it != local && it.lastModified() < cutoff }?.forEach { it.delete() }
            }
            val actualSize = local.length()
            val offer = withContext(Dispatchers.IO) { lanRef.offer(Uri.fromFile(local), safeName, mime, actualSize) }
                ?: return FileSend.Failed("같은 Wi-Fi 주소를 찾지 못해 파일 서버를 열지 못했습니다. Wi-Fi에 연결되어 있는지 확인해 주세요.")
            val body = io.lk.relay.core.ShareExtractor.formatSize(actualSize) + " · " + mime
            val payload = RelayPayload(
                id = RelayProtocol.newId(),
                fromDeviceId = deviceId(),
                fromName = RelayProtocol.clampName(deviceName()),
                toDeviceId = toDeviceId,
                kind = "file_meta",
                title = RelayProtocol.clampTitle(name),
                body = RelayProtocol.clampBody(body),
                url = offer.url.take(RelayProtocol.MAX_URL),
                app = "",
                ts = System.currentTimeMillis()
            )
            val ok = sendPayload(payload, targetName)
            return if (ok) FileSend.Sent(payload, offer) else FileSend.Failed("파일 링크를 보내지 못했습니다.")
        } catch (e: Exception) {
            local.delete()
            return FileSend.Failed("파일을 준비하지 못했습니다. (" + (e.message ?: "error") + ")")
        }
    }

    fun resend(entry: HistoryEntry, toDeviceId: String, targetName: String = ""): Boolean {
        val p = entry.payload.copy(
            id = RelayProtocol.newId(),
            fromDeviceId = deviceId(),
            fromName = RelayProtocol.clampName(deviceName()),
            toDeviceId = toDeviceId,
            ts = System.currentTimeMillis()
        )
        if (p.kind == "file_meta") {
            _notice.value = "파일 항목은 원본 파일을 다시 선택해 보내야 합니다."
            return false
        }
        return sendPayload(p, targetName)
    }

    // ---------------- Receiving ----------------

    private fun handleIncoming(payload: RelayPayload) {
        val me = deviceId()
        if (payload.fromDeviceId == me) return
        if (payload.toDeviceId != me && payload.toDeviceId != RelayProtocol.BROADCAST_ALL) return
        recordHistory(HistoryEntry(HistoryCodec.DIRECTION_IN, payload, System.currentTimeMillis()))
        _incoming.tryEmit(payload)
        val auto = prefsRef.autoOpen() && Settings.canDrawOverlays(app)
        if (auto) {
            try {
                app.startActivity(RelayIntents.incomingIntent(app, payload))
                return
            } catch (_: Exception) {
            }
        }
        RelayNotifications.notifyIncoming(app, payload)
    }

    private fun recordHistory(entry: HistoryEntry) {
        _history.value = historyRef.add(entry)
    }

    fun clearHistory() {
        historyRef.clear()
        _history.value = emptyList()
    }

    sealed class DownloadResult {
        data class Ok(val file: File) : DownloadResult()
        data class Err(val reason: String) : DownloadResult()
    }

    /** Downloads a file_meta LAN link into the app's Relay folder (same Wi-Fi only). */
    suspend fun downloadIncoming(payload: RelayPayload): DownloadResult = withContext(Dispatchers.IO) {
        if (payload.kind != "file_meta" || !RelayProtocol.isHttpUrl(payload.url)) {
            return@withContext DownloadResult.Err("받을 파일 링크가 없습니다.")
        }
        val host = payload.url.substringAfter("://").substringBefore('/').substringBefore(':')
        if (!LanTransfer.isLanHost(host)) {
            return@withContext DownloadResult.Err("같은 Wi-Fi에서만 받을 수 있는 주소입니다.")
        }
        try {
            val req = Request.Builder().url(payload.url).build()
            downloadClient.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) return@withContext DownloadResult.Err("보낸 기기에서 파일을 찾지 못했습니다. 링크가 만료되었거나 이미 받았습니다. (HTTP ${resp.code})")
                val dir = File(app.getExternalFilesDir(null), RelayConfig.DOWNLOAD_DIR)
                if (!dir.exists()) dir.mkdirs()
                val safe = payload.title.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "relay_file" }.take(120)
                var out = File(dir, safe)
                var n = 1
                while (out.exists()) {
                    out = File(dir, "${n}_$safe")
                    n++
                }
                resp.body?.byteStream()?.use { input ->
                    out.outputStream().use { output -> input.copyTo(output, 64 * 1024) }
                }
                DownloadResult.Ok(out)
            }
        } catch (e: Exception) {
            DownloadResult.Err("파일을 받지 못했습니다. 같은 Wi-Fi에 연결되어 있는지 확인해 주세요. (" + (e.message ?: "network") + ")")
        }
    }

    /** Opens the app-private downloaded file with the system viewer via FileProvider. */
    fun openFile(context: Context, file: File) {
        try {
            val uri = FileProvider.getUriForFile(context, "io.lk.relay.files", file)
            val mime = io.lk.relay.core.ShareExtractor.guessMime(file.name)
            val i = android.content.Intent(android.content.Intent.ACTION_VIEW)
                .setDataAndType(uri, mime)
                .addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION or android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(i)
        } catch (_: Exception) {
        }
    }
}
