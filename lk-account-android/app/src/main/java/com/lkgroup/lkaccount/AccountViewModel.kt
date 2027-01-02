package com.lkgroup.lkaccount

import android.app.Application
import android.content.pm.PackageManager
import android.os.Build
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.lkgroup.lkaccount.data.AccountDeletion
import com.lkgroup.lkaccount.data.ApiError
import com.lkgroup.lkaccount.data.ApiResult
import com.lkgroup.lkaccount.data.AuthSettings
import com.lkgroup.lkaccount.data.DeviceIdentity
import com.lkgroup.lkaccount.data.DeviceSession
import com.lkgroup.lkaccount.data.Factor
import com.lkgroup.lkaccount.data.Grant
import com.lkgroup.lkaccount.data.LkApi
import com.lkgroup.lkaccount.data.LkConfig
import com.lkgroup.lkaccount.data.LkQr
import com.lkgroup.lkaccount.data.PairParse
import com.lkgroup.lkaccount.data.PairParser
import com.lkgroup.lkaccount.data.QrReqState
import com.lkgroup.lkaccount.data.Session
import com.lkgroup.lkaccount.data.SessionPayload
import com.lkgroup.lkaccount.data.SessionStore
import com.lkgroup.lkaccount.data.SyncRow
import com.lkgroup.lkaccount.data.TimeText
import com.lkgroup.lkaccount.data.TotpEnroll
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.util.TimeZone

sealed interface PairOutcome {
    data class Ready(
        val accessToken: String,
        val refreshToken: String?,
        val expiresInSec: Long?,
        val email: String,
        val refreshed: Boolean
    ) : PairOutcome

    /**
     * LK 계정 웹 QR 로그인(lkid://login?approve=CODE) 승인 요청.
     * state 가 null 이면 서버에 코드 상태를 확인하는 중이다.
     */
    data class Lkid(
        val code: String,
        val state: QrReqState? = null,
        val requesterLabel: String = "",
        val expiresAtMs: Long = 0L,
        val message: String = ""
    ) : PairOutcome

    /** PC 브라우저 로그인을 승인했다. email 은 승인한(로그인된) 계정. */
    data class LkidApproved(val code: String, val email: String) : PairOutcome
    data class Invalid(val message: String) : PairOutcome
    data class Approved(val email: String) : PairOutcome
}

data class PairUi(
    val openRequested: Int = 0,
    val input: String = "",
    val checking: Boolean = false,
    val approving: Boolean = false,
    val outcome: PairOutcome? = null
)

data class LoginUi(
    val lastEmail: String = "",
    val notice: String = "",
    val noticeTone: String = ""
)

data class LkUiState(
    val booting: Boolean = true,
    val session: Session? = null,
    val identity: DeviceIdentity? = null,
    val authSettings: AuthSettings? = null,
    val passkeyDevice: Boolean = false,
    val fingerprintDevice: Boolean = false,
    val syncRows: List<SyncRow>? = null,
    val syncError: String? = null,
    val syncLoading: Boolean = false,
    val syncAt: Long = 0,
    val sessions: List<DeviceSession>? = null,
    val sessionsError: String? = null,
    val sessionsAt: Long = 0,
    val grants: List<Grant>? = null,
    val grantsError: String? = null,
    val factors: List<Factor>? = null,
    val factorsError: String? = null,
    val login: LoginUi = LoginUi(),
    val pair: PairUi = PairUi(),
    val securityMsg: String = "",
    val securityMsgTone: String = ""
)

class AccountViewModel(app: Application) : AndroidViewModel(app) {
    private val store = SessionStore(app)
    private val api = LkApi()
    private val _state = MutableStateFlow(LkUiState())
    val state: StateFlow<LkUiState> = _state.asStateFlow()

    private val refreshMutex = Mutex()
    private var beatJob: Job? = null
    @Volatile
    private var foreground = false
    private val identity: DeviceIdentity by lazy { buildIdentity(app) }

    init {
        val pm = app.packageManager
        val fingerprint = runCatching { pm.hasSystemFeature(PackageManager.FEATURE_FINGERPRINT) }.getOrDefault(false)
        val face = runCatching { pm.hasSystemFeature(PackageManager.FEATURE_FACE) }.getOrDefault(false)
        val saved = store.loadSession()
        _state.update {
            it.copy(
                booting = false,
                session = saved,
                identity = identity,
                passkeyDevice = fingerprint || face,
                fingerprintDevice = fingerprint,
                login = LoginUi(lastEmail = store.lastEmail())
            )
        }
        viewModelScope.launch {
            loadSettings()
            if (saved != null) {
                val alive = registerCurrentSession(freshAuth = false)
                if (alive) refreshAll()
                startBeat()
            }
        }
    }

    private fun buildIdentity(app: Application): DeviceIdentity {
        val dm = app.resources.displayMetrics
        val tablet = app.resources.configuration.smallestScreenWidthDp >= 600
        val os = "Android " + Build.VERSION.RELEASE
        val version = BuildConfig.VERSION_NAME
        return DeviceIdentity(
            deviceId = store.deviceId(),
            type = if (tablet) "태블릿" else "모바일",
            os = os,
            browser = "LK 계정 앱 $version",
            screen = "${dm.widthPixels} × ${dm.heightPixels}",
            tz = TimeZone.getDefault().id,
            userAgent = "LkAccountAndroid/$version ($os; ${Build.MANUFACTURER} ${Build.MODEL})",
            appName = LkConfig.APP_NAME
        )
    }

    // ---------------- 앱 수명 ----------------

    fun onForeground() {
        foreground = true
        val s = _state.value.session ?: return
        viewModelScope.launch {
            val alive = registerCurrentSession(freshAuth = false)
            if (alive) refreshAll()
            startBeat()
        }
    }

    fun onBackground() {
        foreground = false
    }

    private fun startBeat() {
        if (beatJob?.isActive == true) return
        beatJob = viewModelScope.launch {
            while (isActive) {
                delay(20_000)
                if (!foreground || _state.value.session == null) continue
                val alive = registerCurrentSession(freshAuth = false)
                if (alive) {
                    loadSessions()
                    loadSyncSilently()
                }
            }
        }
    }

    // ---------------- 토큰 ----------------

    private suspend fun validAccessToken(force: Boolean = false): String? {
        val s0 = _state.value.session ?: return null
        if (!force && !s0.isExpired()) return s0.accessToken
        return refreshMutex.withLock {
            val cur = _state.value.session ?: return null
            if (!force && !cur.isExpired()) return cur.accessToken
            if (cur.refreshToken.isBlank()) {
                expireSession("로그인이 만료되었습니다. 다시 로그인해 주세요.")
                return null
            }
            val r = api.refresh(cur.refreshToken)
            val p = r.value
            if (r.ok && p != null && p.accessToken.isNotBlank()) {
                val ns = cur.copy(
                    accessToken = p.accessToken,
                    refreshToken = p.refreshToken.ifBlank { cur.refreshToken },
                    expiresAt = System.currentTimeMillis() + p.expiresInSec.coerceAtLeast(60) * 1000,
                    email = p.user.email.ifBlank { cur.email },
                    emailConfirmed = p.user.emailConfirmedAt != null || cur.emailConfirmed,
                    provider = p.user.provider.ifBlank { cur.provider },
                    displayName = p.user.displayName.ifBlank { cur.displayName },
                    userId = p.user.id.ifBlank { cur.userId }
                )
                store.saveSession(ns)
                _state.update { it.copy(session = ns) }
                ns.accessToken
            } else {
                val e = r.error
                val msg = e?.message.orEmpty()
                val invalid = e?.status == 400 || e?.status == 401 ||
                    e?.code?.contains("invalid", true) == true ||
                    msg.contains("Invalid Refresh Token", true) ||
                    msg.contains("refresh_token_not_found", true) ||
                    msg.contains("expired", true)
                if (invalid) expireSession("로그인이 만료되었습니다. 다시 로그인해 주세요.")
                null
            }
        }
    }

    private suspend fun <T> authed(call: suspend (String) -> ApiResult<T>): ApiResult<T> {
        val tok = validAccessToken() ?: return ApiResult.err(401, "no-session", "로그인이 필요합니다.")
        val first = call(tok)
        if (first.error?.status == 401 && _state.value.session != null) {
            val tok2 = validAccessToken(force = true) ?: return first
            return call(tok2)
        }
        return first
    }

    fun expireSession(message: String = "로그인이 만료되었습니다. 다시 로그인해 주세요.") {
        val email = _state.value.session?.email ?: ""
        if (email.isNotBlank()) store.setLastEmail(email)
        store.clearSession()
        beatJob?.cancel()
        beatJob = null
        _state.update {
            it.copy(
                session = null,
                syncRows = null,
                syncError = null,
                syncLoading = false,
                sessions = null,
                sessionsError = null,
                grants = null,
                grantsError = null,
                factors = null,
                factorsError = null,
                securityMsg = "",
                securityMsgTone = "",
                login = LoginUi(
                    lastEmail = email.ifBlank { it.login.lastEmail },
                    notice = message,
                    noticeTone = "warn"
                )
            )
        }
    }

    // ---------------- 로그인 ----------------

    private suspend fun adoptPayload(p: SessionPayload): Session {
        val now = System.currentTimeMillis()
        val s = Session(
            accessToken = p.accessToken,
            refreshToken = p.refreshToken,
            expiresAt = now + p.expiresInSec.coerceAtLeast(60) * 1000,
            userId = p.user.id,
            email = p.user.email,
            emailConfirmed = p.user.emailConfirmedAt != null,
            provider = p.user.provider,
            displayName = p.user.displayName,
            createdAt = TimeText.whenIso(p.user.createdAt)
        )
        store.saveSession(s)
        if (s.email.isNotBlank()) store.setLastEmail(s.email)
        _state.update {
            it.copy(
                session = s,
                syncRows = null,
                syncError = null,
                syncLoading = false,
                sessions = null,
                sessionsError = null,
                grants = null,
                grantsError = null,
                factors = null,
                factorsError = null,
                securityMsg = "",
                securityMsgTone = "",
                login = LoginUi(lastEmail = s.email)
            )
        }
        registerCurrentSession(freshAuth = true)
        refreshAll()
        startBeat()
        return s
    }

    private suspend fun adoptIfOk(r: ApiResult<SessionPayload>): ApiResult<Session> {
        val p = r.value
        if (r.ok && p != null && p.accessToken.isNotBlank()) {
            val s = adoptPayload(p)
            return ApiResult.ok(s)
        }
        val e = r.error ?: ApiError(500, null, "로그인하지 못했습니다.")
        return ApiResult.err(e.status, e.code, e.message)
    }

    suspend fun sendLoginOtp(email: String): ApiResult<Unit> = api.sendOtp(email.trim().lowercase())

    suspend fun verifyLoginOtp(email: String, code: String): ApiResult<Session> =
        adoptIfOk(api.verifyEmailOtp(email.trim().lowercase(), code))

    suspend fun verifySignupOtp(email: String, code: String): ApiResult<Session> =
        adoptIfOk(api.verifySignup(email.trim().lowercase(), code))

    suspend fun resendSignup(email: String): ApiResult<Unit> = api.resendSignup(email.trim().lowercase())

    suspend fun signInPassword(email: String, password: String): ApiResult<Session> =
        adoptIfOk(api.signInPassword(email.trim().lowercase(), password))

    /** 성공 시 value 는 "pending"(코드 확인 필요) 또는 "done"(바로 로그인). */
    suspend fun signUp(email: String, password: String): ApiResult<String> {
        val r = api.signUp(email.trim().lowercase(), password)
        if (!r.ok || r.value == null) {
            val e = r.error ?: ApiError(500, null, "가입하지 못했습니다.")
            return ApiResult.err(e.status, e.code, e.message)
        }
        val v = r.value
        if (v.session != null && v.session.accessToken.isNotBlank()) {
            adoptPayload(v.session)
            return ApiResult.ok("done")
        }
        return ApiResult.ok("pending")
    }

    suspend fun recoverPassword(email: String): ApiResult<Unit> = api.recover(email.trim().lowercase())

    fun signOut() {
        viewModelScope.launch {
            val s = _state.value.session ?: return@launch
            val tok = validAccessToken() ?: s.accessToken
            runCatching { api.revokeSession(tok, s.userId, store.deviceId()) }
            runCatching { api.logout(tok) }
            if (s.email.isNotBlank()) store.setLastEmail(s.email)
            store.clearSession()
            beatJob?.cancel()
            beatJob = null
            _state.update {
                LkUiState(
                    booting = false,
                    session = null,
                    identity = it.identity,
                    authSettings = it.authSettings,
                    passkeyDevice = it.passkeyDevice,
                    fingerprintDevice = it.fingerprintDevice,
                    login = LoginUi(
                        lastEmail = s.email,
                        notice = "로그아웃했습니다. 이 기기에 저장된 로그인 정보를 삭제했습니다.",
                        noticeTone = ""
                    )
                )
            }
        }
    }

    // ---------------- 계정 데이터 ----------------

    fun refreshAll() {
        if (_state.value.session == null) return
        viewModelScope.launch {
            launch { refreshUser() }
            launch { loadSessions() }
            launch { loadSync() }
            launch { loadGrants() }
            launch { loadFactors() }
            launch { loadSettings() }
        }
    }

    fun loadSettings() {
        viewModelScope.launch {
            val r = api.getSettings()
            if (r.ok && r.value != null) {
                _state.update { it.copy(authSettings = r.value) }
            }
        }
    }

    private suspend fun refreshUser() {
        val r = authed { api.getUser(it) }
        if (r.ok && r.value != null) {
            val cur = _state.value.session ?: return
            val u = r.value.user
            val ns = cur.copy(
                email = u.email.ifBlank { cur.email },
                emailConfirmed = u.emailConfirmedAt != null || cur.emailConfirmed,
                provider = u.provider.ifBlank { cur.provider },
                displayName = u.displayName.ifBlank { cur.displayName },
                userId = u.id.ifBlank { cur.userId },
                createdAt = TimeText.whenIso(u.createdAt).takeIf { it > 0 } ?: cur.createdAt
            )
            store.saveSession(ns)
            _state.update { it.copy(session = ns) }
        }
    }

    private suspend fun registerCurrentSession(freshAuth: Boolean): Boolean {
        if (_state.value.session == null) return false
        val r: ApiResult<String> = authed { tok ->
            val s = _state.value.session ?: return@authed ApiResult.err(401, "no-session", "로그인이 필요합니다.")
            api.syncSession(tok, s.userId, identity, freshAuth)
        }
        if (r.error?.status == 401) return false
        if (r.error?.status == 404) {
            _state.update { it.copy(sessionsError = "user_sessions 표를 찾을 수 없습니다. (HTTP 404)") }
            return true
        }
        when (r.value) {
            "revoked" -> {
                expireSession("다른 기기에서 이 기기의 로그인을 해제했습니다. 다시 로그인해 주세요.")
                return false
            }
        }
        return r.ok
    }

    fun loadSessions() {
        viewModelScope.launch {
            val s = _state.value.session ?: return@launch
            val r = authed { api.listSessions(it, s.userId) }
            if (r.ok && r.value != null) {
                _state.update {
                    it.copy(
                        sessions = r.value,
                        sessionsError = null,
                        sessionsAt = System.currentTimeMillis()
                    )
                }
            } else if (r.error != null && r.error.status != 401) {
                val msg = if (r.error.status == 404) "user_sessions 표를 찾을 수 없습니다. (HTTP 404)"
                else "HTTP ${r.error.status}"
                _state.update { it.copy(sessionsError = msg) }
            }
        }
    }

    fun loadSync() {
        viewModelScope.launch {
            if (_state.value.session == null) return@launch
            _state.update { it.copy(syncLoading = true) }
            val r = authed { api.getSyncRows(it) }
            if (r.ok && r.value != null) {
                _state.update {
                    it.copy(
                        syncRows = r.value,
                        syncError = null,
                        syncLoading = false,
                        syncAt = System.currentTimeMillis()
                    )
                }
            } else {
                val code = r.error?.status?.toString() ?: "?"
                _state.update { it.copy(syncLoading = false, syncError = code, syncRows = null) }
            }
        }
    }

    private suspend fun loadSyncSilently() {
        if (_state.value.session == null) return
        val r = authed { api.getSyncRows(it) }
        if (r.ok && r.value != null) {
            _state.update {
                it.copy(
                    syncRows = r.value,
                    syncError = null,
                    syncLoading = false,
                    syncAt = System.currentTimeMillis()
                )
            }
        }
    }

    private fun loadGrants() {
        viewModelScope.launch { loadGrantsNow() }
    }

    private suspend fun loadGrantsNow() {
        val s = _state.value.session ?: return
        val r = authed { api.getGrants(it, s.userId) }
        if (r.ok && r.value != null) {
            _state.update { it.copy(grants = r.value, grantsError = null) }
        } else if (r.error != null && r.error.status != 401) {
            val msg = if (r.error.status == 404) "oauth_grants 표를 찾을 수 없습니다. (HTTP 404)"
            else if (r.error.status == 0) "네트워크 오류" else "HTTP ${r.error.status}"
            _state.update { it.copy(grantsError = msg) }
        }
    }

    private fun loadFactors() {
        viewModelScope.launch {
            if (_state.value.session == null) return@launch
            val r = authed { api.getFactors(it) }
            if (r.ok && r.value != null) {
                _state.update { it.copy(factors = r.value, factorsError = null) }
            } else if (r.error != null && r.error.status != 401) {
                val err = if (r.error.status > 0) "HTTP ${r.error.status}" else "네트워크"
                _state.update { it.copy(factors = null, factorsError = err) }
            }
        }
    }

    // ---------------- 보안 센터 동작 ----------------

    private fun setSecurityMsg(text: String, tone: String) {
        _state.update { it.copy(securityMsg = text, securityMsgTone = tone) }
    }

    fun reloadSecurity() {
        loadSessions()
        viewModelScope.launch {
            val s = _state.value.session ?: return@launch
            launch { refreshUser() }
            launch { loadSync() }
            launch { loadGrantsNow() }
            launch {
                val r = authed { api.getFactors(it) }
                if (r.ok && r.value != null) _state.update { it.copy(factors = r.value, factorsError = null) }
                else if (r.error != null && r.error.status != 401) _state.update {
                    it.copy(factors = null, factorsError = if (r.error.status > 0) "HTTP ${r.error.status}" else "네트워크")
                }
            }
            launch { loadSettings() }
        }
    }

    fun revokeDevice(deviceId: String) {
        viewModelScope.launch {
            val s = _state.value.session ?: return@launch
            setSecurityMsg("그 기기의 세션을 끝내는 중입니다.", "")
            val r = authed { api.revokeSession(it, s.userId, deviceId) }
            if (r.ok) {
                loadSessions()
                setSecurityMsg("그 기기의 로그인 세션을 끝냈습니다. 그 기기는 다음 확인 때 로그아웃됩니다.", "ok")
            } else {
                setSecurityMsg("세션을 끝내지 못했습니다. 잠시 뒤 다시 시도해 주세요.", "err")
            }
        }
    }

    fun revokeOtherDevices() {
        viewModelScope.launch {
            val s = _state.value.session ?: return@launch
            setSecurityMsg("다른 기기 세션을 만료시키는 중입니다.", "")
            val r = authed { api.revokeOthers(it, s.userId, store.deviceId()) }
            if (r.ok) {
                loadSessions()
                setSecurityMsg("다른 기기의 로그인 세션을 모두 만료시켰습니다. 이 기기는 그대로 로그인되어 있습니다.", "ok")
            } else {
                setSecurityMsg("다른 기기 세션을 만료시키지 못했습니다. 잠시 뒤 다시 시도해 주세요.", "err")
            }
        }
    }

    fun unenrollFactor(factorId: String) {
        viewModelScope.launch {
            val r = authed { api.deleteFactor(it, factorId) }
            if (r.ok) {
                setSecurityMsg("인증 앱(TOTP)을 해제했습니다.", "ok")
                reloadSecurity()
            } else {
                setSecurityMsg("인증 앱을 해제하지 못했습니다.", "err")
            }
        }
    }

    // ---------------- 보안 항목 바로가기: 설정 동작 ----------------

    /** 로그인한 계정의 비밀번호를 바꾼다(PUT /auth/v1/user · 현재 비밀번호와 함께). */
    suspend fun updatePassword(currentPassword: String, newPassword: String): ApiResult<Unit> {
        if (currentPassword.isEmpty()) {
            return ApiResult.err(400, "current_password_required", "현재 비밀번호를 입력해 주세요.")
        }
        if (!com.lkgroup.lkaccount.data.AuthRules.newPasswordOk(newPassword)) {
            return ApiResult.err(400, "weak_password", "비밀번호는 8자 이상이어야 합니다.")
        }
        return authed { api.updatePassword(it, newPassword, currentPassword) }
    }

    /** 가입 확인 메일(8자리 코드)을 다시 보낸다. */
    suspend fun resendVerificationEmail(): ApiResult<Unit> {
        val email = _state.value.session?.email.orEmpty()
        if (email.isBlank()) return ApiResult.err(401, "no-session", "로그인이 필요합니다.")
        return api.resendSignup(email)
    }

    /** 현재 계정의 이메일로 8자리 코드 테스트 발송(POST /auth/v1/otp). */
    suspend fun sendEmailCodeTest(): ApiResult<Unit> {
        val email = _state.value.session?.email.orEmpty()
        if (email.isBlank()) return ApiResult.err(401, "no-session", "로그인이 필요합니다.")
        return api.sendOtp(email)
    }

    /** 테스트로 받은 8자리 코드를 확인한다. 성공하면 같은 계정의 새 세션으로 교체된다. */
    suspend fun verifyEmailCodeTest(code: String): ApiResult<Session> {
        val email = _state.value.session?.email.orEmpty()
        if (email.isBlank()) return ApiResult.err(401, "no-session", "로그인이 필요합니다.")
        return adoptIfOk(api.verifyEmailOtp(email, code))
    }

    /** 인증 앱(TOTP) 등록 시작 — 서버 MFA가 꺼져 있으면 오류(403/404/422 등)를 그대로 돌려준다. */
    suspend fun startTotpEnroll(): ApiResult<TotpEnroll> = authed { api.createTotpFactor(it) }

    /** 등록 challenge → 6자리 코드 verify. 성공하면 인증 앱 목록을 다시 읽는다. */
    suspend fun verifyTotpEnroll(factorId: String, code: String): ApiResult<Unit> {
        val ch = authed { api.challengeFactor(it, factorId) }
        val cid = ch.value
        if (!ch.ok || cid.isNullOrBlank()) {
            val e = ch.error ?: ApiError(500, null, "인증 앱 확인을 시작하지 못했습니다.")
            return ApiResult.err(e.status, e.code, e.message)
        }
        val vr = authed { api.verifyFactor(it, factorId, cid, code) }
        if (vr.ok) {
            setSecurityMsg("인증 앱(TOTP) 2단계 인증을 켰습니다.", "ok")
            loadFactors()
        }
        return vr
    }

    /** 외부 앱 권한 해제(PATCH oauth_grants.revoked_at) 후 목록을 다시 읽는다. */
    suspend fun revokeGrant(clientId: String): ApiResult<Unit> {
        val s = _state.value.session ?: return ApiResult.err(401, "no-session", "로그인이 필요합니다.")
        val r = authed { api.revokeGrant(it, s.userId, clientId) }
        if (r.ok) loadGrantsNow()
        return r
    }

    /**
     * 인라인 계정 탈퇴 — 서버 함수가 200 을 돌려준 경우에만 로컬 세션·토큰·캐시를 모두 비우고
     * 로그아웃 상태(로그인 화면)로 돌아간다. 404/미배포/네트워크 오류면 아무것도 지우지 않는다.
     */
    suspend fun deleteAccount(confirmEmail: String): ApiResult<Unit> {
        val s = _state.value.session ?: return ApiResult.err(401, "no-session", "로그인이 필요합니다.")
        if (!AccountDeletion.confirmMatches(s.email, confirmEmail)) {
            return ApiResult.err(400, "email_mismatch", "입력한 이메일이 현재 계정과 다릅니다.")
        }
        val r = authed { api.deleteAccount(it, s.email) }
        if (r.ok) {
            beatJob?.cancel()
            beatJob = null
            store.clearSession()
            runCatching { store.setLastEmail("") }
            _state.update {
                LkUiState(
                    booting = false,
                    session = null,
                    identity = it.identity,
                    authSettings = it.authSettings,
                    passkeyDevice = it.passkeyDevice,
                    fingerprintDevice = it.fingerprintDevice,
                    login = LoginUi(
                        lastEmail = "",
                        notice = AccountDeletion.SUCCESS_NOTICE,
                        noticeTone = "ok"
                    )
                )
            }
        }
        return r
    }

    // ---------------- QR 페어링 / 로그인 승인 ----------------

    fun requestOpenPair() {
        _state.update { it.copy(pair = it.pair.copy(openRequested = it.pair.openRequested + 1)) }
    }

    fun submitExternalLink(link: String) {
        _state.update {
            it.copy(
                pair = it.pair.copy(
                    openRequested = it.pair.openRequested + 1,
                    input = link,
                    outcome = null
                )
            )
        }
        viewModelScope.launch { checkPair(link.trim()) }
    }

    fun submitPairText(raw: String) {
        val trimmed = raw.trim()
        _state.update {
            it.copy(
                pair = it.pair.copy(input = trimmed, checking = true, approving = false, outcome = null)
            )
        }
        viewModelScope.launch { checkPair(trimmed) }
    }

    private suspend fun checkPair(raw: String) {
        when (val p = PairParser.parse(raw)) {
            is PairParse.Invalid -> _state.update {
                it.copy(pair = it.pair.copy(checking = false, outcome = PairOutcome.Invalid(p.reason)))
            }

            is PairParse.LkidApprove -> {
                _state.update {
                    it.copy(pair = it.pair.copy(checking = false, outcome = PairOutcome.Lkid(code = p.code, state = null)))
                }
                val pk = api.qrPeek(p.code)
                val v = pk.value
                if (pk.ok && v != null) {
                    _state.update {
                        it.copy(pair = it.pair.copy(outcome = PairOutcome.Lkid(
                            code = p.code,
                            state = v.state,
                            requesterLabel = v.requesterLabel,
                            expiresAtMs = v.expiresAtMs,
                            message = if (v.state == QrReqState.PENDING) "" else LkQr.stateMessage(v.state)
                        )))
                    }
                } else {
                    _state.update {
                        it.copy(pair = it.pair.copy(outcome = PairOutcome.Lkid(
                            code = p.code, state = QrReqState.ERROR, message = LkQr.approveErrorText(pk.error)
                        )))
                    }
                }
            }

            is PairParse.CreamyPair -> {
                val u = api.getUser(p.accessToken)
                var email = p.email ?: ""
                if (u.ok && u.value != null) {
                    email = u.value.user.email.ifBlank { email }
                    _state.update {
                        it.copy(
                            pair = it.pair.copy(
                                checking = false,
                                outcome = PairOutcome.Ready(
                                    accessToken = p.accessToken,
                                    refreshToken = p.refreshToken,
                                    expiresInSec = p.expiresInSec,
                                    email = email,
                                    refreshed = false
                                )
                            )
                        )
                    }
                    return
                }
                if (!p.refreshToken.isNullOrBlank()) {
                    val rr = api.refresh(p.refreshToken)
                    val rv = rr.value
                    if (rr.ok && rv != null && rv.accessToken.isNotBlank()) {
                        email = rv.user.email.ifBlank { email }
                        _state.update {
                            it.copy(
                                pair = it.pair.copy(
                                    checking = false,
                                    outcome = PairOutcome.Ready(
                                        accessToken = rv.accessToken,
                                        refreshToken = rv.refreshToken.ifBlank { p.refreshToken },
                                        expiresInSec = rv.expiresInSec,
                                        email = email,
                                        refreshed = true
                                    )
                                )
                            )
                        }
                        return
                    }
                }
                _state.update {
                    it.copy(
                        pair = it.pair.copy(
                            checking = false,
                            outcome = PairOutcome.Invalid("페어링 토큰이 만료되었거나 유효하지 않습니다. 다른 기기에서 QR을 새로 만들어 주세요.")
                        )
                    )
                }
            }
        }
    }

    fun approvePair() {
        val o = _state.value.pair.outcome as? PairOutcome.Ready ?: return
        if (_state.value.pair.approving) return
        viewModelScope.launch {
            _state.update { it.copy(pair = it.pair.copy(approving = true)) }
            val check = api.getUser(o.accessToken)
            if (check.ok && check.value != null) {
                val p = SessionPayload(
                    accessToken = o.accessToken,
                    refreshToken = o.refreshToken.orEmpty(),
                    expiresInSec = o.expiresInSec ?: 3600L,
                    user = check.value.user
                )
                val s = adoptPayload(p)
                _state.update {
                    it.copy(pair = it.pair.copy(approving = false, outcome = PairOutcome.Approved(s.email)))
                }
                return@launch
            }
            if (!o.refreshToken.isNullOrBlank()) {
                val rr = api.refresh(o.refreshToken)
                val rv = rr.value
                if (rr.ok && rv != null && rv.accessToken.isNotBlank()) {
                    val s = adoptPayload(rv)
                    _state.update {
                        it.copy(pair = it.pair.copy(approving = false, outcome = PairOutcome.Approved(s.email)))
                    }
                    return@launch
                }
            }
            _state.update {
                it.copy(
                    pair = it.pair.copy(
                        approving = false,
                        outcome = PairOutcome.Invalid("승인 직전에 토큰이 만료되었습니다. 다른 기기에서 QR을 새로 만들어 주세요.")
                    )
                )
            }
        }
    }

    /** lkid:// 승인 — 로그인된 사용자의 JWT 로 lk_qr_approve 를 호출한다. 이 기기의 세션은 바꾸지 않는다. */
    fun approveLkid() {
        val o = _state.value.pair.outcome as? PairOutcome.Lkid ?: return
        if (o.state != QrReqState.PENDING || _state.value.pair.approving) return
        if (_state.value.session == null) {
            _state.update {
                it.copy(pair = it.pair.copy(outcome = o.copy(message = "승인하려면 먼저 이 기기에서 LK 계정으로 로그인해 주세요.")))
            }
            return
        }
        viewModelScope.launch {
            _state.update { it.copy(pair = it.pair.copy(approving = true)) }
            val r = authed { api.qrApprove(it, o.code) }
            val v = r.value
            if (r.ok && v != null && LkQr.approveSucceeded(v.statusRaw)) {
                val mail = v.email.ifBlank { _state.value.session?.email ?: "" }
                _state.update {
                    it.copy(pair = it.pair.copy(approving = false, outcome = PairOutcome.LkidApproved(o.code, mail)))
                }
                return@launch
            }
            val err = r.error
            val st = LkQr.failureState(err)
            val msg = LkQr.approveErrorText(err)
            _state.update {
                val cur = it.pair.outcome as? PairOutcome.Lkid ?: o
                it.copy(pair = it.pair.copy(approving = false, outcome = cur.copy(state = st, message = msg)))
            }
        }
    }

    fun resetPair() {
        _state.update {
            it.copy(pair = it.pair.copy(input = "", checking = false, approving = false, outcome = null))
        }
    }

    fun clearPairOutcome() {
        _state.update { it.copy(pair = it.pair.copy(input = "", checking = false, approving = false, outcome = null)) }
    }
}
