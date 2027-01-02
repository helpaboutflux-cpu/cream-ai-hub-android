package com.lkgroup.lkaccount.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.QrCodeScanner
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.lkgroup.lkaccount.BuildConfig
import com.lkgroup.lkaccount.LkUiState
import com.lkgroup.lkaccount.R
import com.lkgroup.lkaccount.data.LkConfig
import com.lkgroup.lkaccount.ui.theme.LkColors

private data class Step(val n: String, val title: String, val body: String, val sub: String)
private data class Feature(val icon: ImageVector, val title: String, val body: String, val tag: String)
private data class News(val date: String, val title: String, val body: String, val tag: String)
private data class Faq(val q: String, val a: String)

private val STEPS = listOf(
    Step(
        "01", "가입 · 로그인",
        "이메일 8자리 코드, 비밀번호, Google 계정 중 편한 방법으로 LK 계정에 로그인합니다. 이메일 8자리 코드는 가입 확인과 코드 로그인에 실제로 쓰입니다.",
        "이메일 코드 · Google OAuth · 비밀번호"
    ),
    Step(
        "02", "서비스 연결",
        "외부 앱이 LK 계정 연결을 요청하면 권한을 확인하고, 선택 권한(클라우드 동기화·알림)을 직접 켜고 끌 수 있습니다.",
        "기본 프로필(필수) · 클라우드 동기화 · 알림(선택)"
    ),
    Step(
        "03", "어느 기기에서나 동기화 · 원격 관리",
        "로그인된 기기를 실시간으로 확인하고 원격 로그아웃합니다. 동기화 허브에서 서비스별 최근 동기화 시각과 상태를 봅니다.",
        "실시간 기기 세션 · 원격 로그아웃 · 동기화 허브"
    )
)

private val FEATURES = listOf(
    Feature(
        Icons.Outlined.Shield, "패스키 · 2단계 인증 & GOLD SHIELD",
        "이메일 인증, 2단계 인증, 패스키, 기기 세션, 외부 앱 권한을 0~100점으로 진단합니다. 서버에서 꺼져 있는 기능은 점수에 넣지 않고 '추가 설정 필요'로 표시합니다.",
        "보안 점수 진단 카드"
    ),
    Feature(
        Icons.Outlined.QrCodeScanner, "통합 SSO & QR 기기 간편 로그인",
        "외부 앱은 oauth.html 동의 화면에서 앱별 권한을 확인한 뒤 연결합니다. Creamy Browser PC의 QR 페어링 코드로 다른 기기의 로그인을 승인합니다.",
        "creamy-pair:#… · lkid://"
    ),
    Feature(
        Icons.Outlined.Sync, "실시간 동기화 허브",
        "계정 서버(user_sync_data)에 저장된 서비스별 동기화 기록을 읽어 최신·지연·기록 없음·오류를 구분합니다.",
        "user_sync_data"
    ),
    Feature(
        Icons.Outlined.Person, "프로필 & OAuth 브랜딩",
        "표시 이름과 아바타 이니셜을 쓰고, 로그인·동의 화면을 옵시디언 블랙과 GOLD SHIELD 디자인으로 통일했습니다. 공식 승인 앱에만 GOLD SHIELD 배지를 표시합니다.",
        "auth.html · oauth.html"
    ),
    Feature(
        Icons.Outlined.Edit, "앱별 권한 스코프 & 개발자 도구",
        "연결된 외부 앱마다 기본 프로필(필수) 외에 클라우드 동기화·알림 권한을 켜고 끄거나 해제합니다. 내 개발자 포털 서비스와 API 앱 호출 현황도 같은 화면에서 봅니다.",
        "oauth_grants · 개발자 포털"
    )
)

private val NEWS = listOf(
    News(
        "2027-01-02", "LK 계정 Android v1.0.3 — 웹 QR 로그인(lkid://) 서버 승인 채널 연결",
        "LK 계정 웹(auth.html)의 QR 로그인 화면에서 나오는 lkid://login?approve=… 코드를 [QR 기기 페어링]에서 스캔하거나 붙여넣으면, 승인 전에 요청 기기와 승인 계정을 확인한 뒤 [이 PC 로그인 승인]으로 그 PC 브라우저 로그인을 실제로 승인합니다. 승인은 로그인된 계정의 JWT로만 가능하고, 코드는 3분 뒤 만료되며 한 번만 쓸 수 있습니다. 이 기기의 로그인은 그대로 유지됩니다.",
        "Android v1.0.3 · lkid:// · 서버 승인"
    ),
    News(
        "2027-01-02", "LK 계정 Android v1.0.2 — 이메일 코드 8자리 · 비밀번호 8자 · 현재 비밀번호 확인",
        "계정 서버 보안 강화에 맞춰 이메일 인증 코드를 8자리로, 신규 가입과 비밀번호 변경을 8자 이상으로 통일했습니다. 비밀번호를 바꿀 때는 현재 비밀번호를 함께 확인하며, 기존 6~7자 비밀번호 계정의 로그인은 그대로 됩니다. 인증 앱(TOTP) 코드는 8자리를 유지합니다.",
        "Android v1.0.2 · 8자리 코드 · 8자 비밀번호"
    ),
    News(
        "2026-12-30", "LK 계정 Android v1.0.1 — 보안 항목 바로가기 · 인라인 계정 탈퇴",
        "GOLD SHIELD 보안 점수의 각 항목을 누르면 이메일 인증, 비밀번호 변경, 이메일 8자리 코드, 인증 앱(TOTP), 패스키, 기기 세션, 외부 앱 권한 설정으로 바로 이동합니다. 보안 탭 하단에 본인 이메일 입력과 2단계 확인을 거치는 인라인 계정 탈퇴를 추가했고, 로그인·보안·안내 화면에 매트 3D 클레이 일러스트를 넣었습니다.",
        "Android v1.0.1 · GOLD SHIELD"
    ),
    News(
        "2026-12-30", "LK 계정 안드로이드 앱 v1.0.0 공개",
        "이메일 8자리 코드 로그인, GOLD SHIELD 보안 센터, 연결된 서비스 동기화 상태, 기기 세션 원격 로그아웃, Creamy Browser QR 기기 페어링, 소개·FAQ를 담은 첫 안드로이드 앱입니다. Velo Store에서 설치할 수 있습니다.",
        "Android · Velo Store"
    ),
    News(
        "2026-12-29", "옵시디언 블랙 + GOLD SHIELD 디자인 전면 개편",
        "로그인 화면과 OAuth 동의 화면을 데스크톱 가로 2단 레이아웃으로 다시 만들고, 계정 설정을 개요·보안·패스키·연결된 기기·SSO·동기화 허브·권한·개발자 5개 영역으로 정리했습니다. QR 로그인 UI, 동기화 허브, 앱별 권한 스코프 토글, LK 계정 소개 페이지(lk-account.html)를 추가했습니다.",
        "auth.html · oauth.html · lk-account.html"
    ),
    News(
        "2026-12-19", "이메일 8자리 인증 코드 HTML 카드 통일",
        "가입 확인과 로그인용 인증 메일을 한국어 8자리 코드 카드로 통일했습니다. oauth.html의 디자인 토큰에 맞춰 메일 템플릿을 정리했습니다.",
        "Gmail Custom SMTP · 8자리 코드"
    ),
    News(
        "2026-11-21", "실시간 기기 세션 · 원격 로그아웃 · Google OAuth drive.file 연결",
        "로그인한 기기마다 user_sessions에 기록해 다른 기기에서 원격 로그아웃할 수 있게 했고, Google OAuth 로그인 한 번으로 Drive의 개인 백업(drive.file)까지 연결합니다.",
        "user_sessions · drive.file"
    )
)

private val FAQS = listOf(
    Faq(
        "이메일 8자리 코드가 오지 않을 때는?",
        "스팸함을 먼저 확인하고, 코드 화면의 [코드 다시 보내기]를 눌러 주세요. 너무 자주 요청하면 1분 정도 기다려야 합니다. LK 계정은 Gmail Custom SMTP로 코드 메일을 보내며, Magic link or OTP와 Confirm sign up 템플릿 모두 한국어 8자리 코드 카드로 발송됩니다. 계속 안 오면 비밀번호 로그인이나 Google 계정을 쓸 수 있습니다."
    ),
    Faq(
        "기기를 잃어버렸을 때 어떻게 하나요?",
        "보안 탭의 연결된 기기에서 로그인된 기기 목록을 확인하고, 잃어버린 기기의 [원격 로그아웃]을 누르면 그 기기는 다음 확인 때 자동으로 로그아웃됩니다. 잃어버린 기기가 없다면 [다른 기기 모두 로그아웃]으로 한 번에 정리할 수 있습니다. 로그인한 기기는 user_sessions에 실시간으로 기록됩니다."
    ),
    Faq(
        "동기화 데이터는 어디까지 오가고, 개인정보는 괜찮나요?",
        "동기화 허브는 LK 계정 서버(user_sync_data)에 저장된 서비스별 기록만 읽습니다. VeloMusic의 좋아요·재생목록·감상 기록, Velo Store 기기 목록, Rainbow Class 학습 진도, 스톤 아레나 진행 상황처럼 각 앱이 직접 저장한 값입니다. 민감 정보(비밀번호 금고·AI API 키)는 기본적으로 백업에서 빠지고, Google Drive 백업은 앱이 만든 전용 폴더만 다루는 drive.file 권한으로 내 드라이브에 직접 저장합니다."
    ),
    Faq(
        "패스키·2단계 인증은 지금 쓸 수 있나요?",
        "이메일 8자리 코드는 가입 확인과 코드 로그인에 지금도 쓰입니다. 패스키(WebAuthn)는 계정 서버의 패스키 기능이 켜지면 등록할 수 있으며, 현재 서버 설정은 꺼짐(passkeys_enabled=false)으로 안내합니다. 인증 앱(TOTP) 2단계 인증도 계정 서버의 MFA 설정을 켜면 등록할 수 있습니다. 쓰지 못하는 기능을 쓸 수 있는 것처럼 표시하지 않습니다."
    ),
    Faq(
        "QR 기기 페어링은 어떻게 쓰나요?",
        "Creamy Browser PC의 설정 > 다른 기기로 로그인(QR 페어링) 화면에 나오는 QR 코드를 이 앱의 [카메라로 QR 스캔]으로 비추거나, [연결 문구 복사]로 복사한 creamy-pair:#… 문구를 붙여넣으면 됩니다. 이 앱이 계정 서버에서 세션을 확인한 뒤 [이 기기에서 로그인 승인]을 누르면 같은 LK 계정으로 로그인됩니다. LK 계정 웹(auth.html)의 QR 로그인 화면에서 나오는 lkid://login?approve=… 8자리 코드는 [카메라로 QR 스캔] 또는 붙여넣기로 확인한 뒤 [이 PC 로그인 승인]을 누르면 계정 서버(soft-hub)의 승인 채널을 거쳐 그 PC 브라우저가 같은 계정으로 로그인됩니다. QR과 연결 문구에는 로그인 세션·승인 코드가 담기므로 타인에게 보여 주지 마세요."
    ),
    Faq(
        "계정 서버에서 아직 켜지지 않은 기능이 있나요?",
        "패스키(WebAuthn)와 인증 앱(TOTP) 2단계 인증은 계정 서버 설정이 필요합니다. 웹 QR(lkid://login?approve=…) 다른 기기 승인 채널은 soft-hub 서버(lk_qr_approve·lk_qr_consume)에 연결되어 실제로 동작합니다. 이 앱은 쓸 수 없는 기능을 쓸 수 있는 것처럼 표시하지 않고, 보안 센터에 실제 서버 상태를 그대로 보여 줍니다."
    )
)

@Composable
fun InfoScreen(state: LkUiState, onBack: (() -> Unit)?) {
    val context = LocalContext.current
    var openFaq by remember { mutableStateOf<Int?>(0) }
    var openNews by remember { mutableStateOf<Int?>(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp)
    ) {
        if (onBack != null) {
            Row(
                modifier = Modifier.fillMaxWidth().statusBarsPadding().padding(top = 8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Outlined.ArrowBack, contentDescription = "뒤로", tint = LkColors.Ink)
                }
                Spacer(Modifier.width(2.dp))
                LkWordmark(19.sp)
            }
        } else {
            Spacer(Modifier.height(6.dp))
            ScreenTitle(title = "LK 계정 안내", sub = "소개 · 업데이트 소식 · 자주 묻는 질문")
        }

        Spacer(Modifier.height(12.dp))

        // 히어로
        LkCard(padding = 20.dp, borderColor = LkColors.GoldLine) {
            LkWordmark(22.sp)
            Spacer(Modifier.height(8.dp))
            Text(
                "하나의 LK 계정으로,\n모든 서비스와 기기를 하나로",
                color = LkColors.Ink,
                fontSize = 20.sp,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.5).sp,
                lineHeight = 27.sp
            )
            Spacer(Modifier.height(8.dp))
            Text(
                "LK Group의 모든 서비스가 같은 LK 계정으로 이어집니다. 이메일 8자리 코드 로그인, GOLD SHIELD 보안 점수, 연결된 서비스의 동기화 상태와 기기 세션을 한곳에서 관리하세요.",
                color = LkColors.Ink3,
                fontSize = 13.sp,
                lineHeight = 19.sp
            )
            Spacer(Modifier.height(10.dp))
            Image(
                painter = painterResource(R.drawable.lk_clay_ecosystem),
                contentDescription = "기기 생태계 클레이 일러스트",
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxWidth().height(126.dp)
            )
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                LkPill("GOLD SHIELD 인증 보안", PillTone.Gold, Icons.Outlined.Shield)
                LkPill("v${BuildConfig.VERSION_NAME}", PillTone.Neutral)
            }
        }

        Spacer(Modifier.height(18.dp))
        SectionLabel("작동 방식")
        Spacer(Modifier.height(4.dp))
        Text("세 단계면 충분합니다", color = LkColors.Ink, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.4).sp)
        Spacer(Modifier.height(4.dp))
        Text("복잡한 설정 없이, 로그인 한 번으로 시작하고 필요한 서비스만 골라 연결합니다.", color = LkColors.Muted, fontSize = 12.5.sp, lineHeight = 18.sp)
        Spacer(Modifier.height(10.dp))
        STEPS.forEach { step ->
            val shape = RoundedCornerShape(16.dp)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp)
                    .clip(shape)
                    .background(LkColors.Surface)
                    .border(1.dp, LkColors.Line, shape)
                    .padding(16.dp)
            ) {
                Text(step.n, color = LkColors.Gold2, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 0.8.sp)
                Spacer(Modifier.height(4.dp))
                Text(step.title, color = LkColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                Spacer(Modifier.height(4.dp))
                Text(step.body, color = LkColors.Ink3, fontSize = 12.5.sp, lineHeight = 18.sp)
                Spacer(Modifier.height(8.dp))
                Text(step.sub, color = LkColors.Muted, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, lineHeight = 16.sp)
            }
        }

        Spacer(Modifier.height(14.dp))
        SectionLabel("핵심 기능")
        Spacer(Modifier.height(4.dp))
        Text("LK 계정이 담당하는 다섯 가지", color = LkColors.Ink, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.4).sp)
        Spacer(Modifier.height(4.dp))
        Text("아직 계정 서버 설정이 필요한 기능은 숨기지 않고 현재 상태를 그대로 보여 줍니다.", color = LkColors.Muted, fontSize = 12.5.sp, lineHeight = 18.sp)
        Spacer(Modifier.height(10.dp))
        LkCard(padding = 4.dp) {
            FEATURES.forEachIndexed { index, f ->
                if (index > 0) DividerLine(Modifier.padding(horizontal = 14.dp))
                Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 13.dp), verticalAlignment = Alignment.Top) {
                    IconBox(
                        icon = f.icon,
                        tint = if (index == 0) LkColors.Gold2 else LkColors.Ink,
                        bg = if (index == 0) LkColors.GoldSoft else LkColors.Surface2,
                        border = if (index == 0) LkColors.GoldLine else LkColors.Line
                    )
                    Spacer(Modifier.width(11.dp))
                    Column(Modifier.weight(1f)) {
                        Text(f.title, color = LkColors.Ink, fontSize = 14.sp, fontWeight = FontWeight.Bold, lineHeight = 19.sp)
                        Spacer(Modifier.height(3.dp))
                        Text(f.body, color = LkColors.Ink3, fontSize = 12.sp, lineHeight = 17.sp)
                        Spacer(Modifier.height(4.dp))
                        Text(f.tag, color = LkColors.Gold2, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        Spacer(Modifier.height(18.dp))
        SectionLabel("최근 업데이트 소식")
        Spacer(Modifier.height(4.dp))
        Text("LK 계정이 달라진 것들", color = LkColors.Ink, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.4).sp)
        Spacer(Modifier.height(4.dp))
        Text("실제 변경 이력만 간추렸습니다.", color = LkColors.Muted, fontSize = 12.5.sp)
        Spacer(Modifier.height(10.dp))
        NEWS.forEachIndexed { index, n ->
            val expanded = openNews == index
            val shape = RoundedCornerShape(16.dp)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(bottom = 8.dp)
                    .clip(shape)
                    .background(LkColors.Surface)
                    .border(1.dp, if (index == 0) LkColors.GoldLine else LkColors.Line, shape)
                    .padding(16.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    LkPill(n.date, if (index == 0) PillTone.Gold else PillTone.Neutral)
                    Spacer(Modifier.weight(1f))
                    TextAction(
                        text = if (expanded) "접기" else "자세히",
                        onClick = { openNews = if (expanded) null else index }
                    )
                }
                Spacer(Modifier.height(8.dp))
                Text(n.title, color = LkColors.Ink, fontSize = 14.5.sp, fontWeight = FontWeight.ExtraBold, lineHeight = 20.sp)
                if (expanded) {
                    Spacer(Modifier.height(5.dp))
                    Text(n.body, color = LkColors.Ink3, fontSize = 12.5.sp, lineHeight = 18.sp)
                }
                Spacer(Modifier.height(6.dp))
                Text(n.tag, color = LkColors.Gold2, fontSize = 11.sp, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(Modifier.height(14.dp))
        SectionLabel("자주 묻는 질문")
        Spacer(Modifier.height(4.dp))
        Text("궁금한 점을 먼저 정리했습니다", color = LkColors.Ink, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.4).sp)
        Spacer(Modifier.height(4.dp))
        Text("눌러서 펼쳐 보세요. 별도의 팝업은 사용하지 않습니다.", color = LkColors.Muted, fontSize = 12.5.sp)
        Spacer(Modifier.height(10.dp))
        FAQS.forEachIndexed { index, f ->
            AccordionItem(
                question = f.q,
                answer = f.a,
                expanded = openFaq == index,
                onToggle = { openFaq = if (openFaq == index) null else index }
            )
            Spacer(Modifier.height(8.dp))
        }

        Spacer(Modifier.height(10.dp))
        // 계정 서버의 실제 상태 (정직 안내)
        val pk = state.authSettings?.passkeysEnabled
        LkCard(padding = 16.dp, color = LkColors.Surface2) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.WarningAmber, contentDescription = null, tint = LkColors.Warn, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(7.dp))
                Text("지금 서버에서 아직 켜지지 않은 기능", color = LkColors.Ink, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold)
            }
            Spacer(Modifier.height(8.dp))
            KvRow(
                label = "패스키 (WebAuthn · passkeys_enabled)",
                value = when (pk) {
                    null -> "확인 중"
                    true -> "활성화됨"
                    false -> "꺼짐 · 추가 설정 필요"
                },
                valueTone = if (pk == true) LkColors.Ok else LkColors.Warn
            )
            KvRow("인증 앱 (TOTP) 2단계 인증", value = if (state.factors?.any { it.factorType.equals("totp", true) && it.status.equals("verified", true) } == true) "등록됨" else "계정 서버 MFA 설정 후 등록 가능")
            KvRow("웹 QR(lkid://) 타기기 승인 채널", value = "연결됨 · soft-hub 서버 승인(lk_qr_approve)", valueTone = LkColors.Ok)
            Spacer(Modifier.height(6.dp))
            Text(
                "이 앱은 위 기능을 쓸 수 있는 것처럼 표시하지 않습니다. 실제로 동작하는 것은 이메일 8자리 코드 로그인·가입 확인, 세션 자동 갱신, 기기 세션(user_sessions) 원격 로그아웃, 동기화 허브(user_sync_data), Creamy Browser QR(creamy-pair:#…) 기기 승인, LK 계정 웹 QR(lkid://login?approve=…) 로그인 승인입니다.",
                color = LkColors.Ink3,
                fontSize = 12.sp,
                lineHeight = 17.sp
            )
        }

        Spacer(Modifier.height(16.dp))
        SectionLabel("앱 정보")
        Spacer(Modifier.height(8.dp))
        LkCard(padding = 16.dp) {
            KvRow("앱", "LK 계정 ${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE})")
            KvRow("패키지", "com.lkgroup.lkaccount")
            KvRow("개발", "LK Group")
            KvRow("계정 서버", "soft-hub (Supabase)")
            Spacer(Modifier.height(10.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SecondaryButton(
                    text = "개인정보 처리방침",
                    onClick = { openUrl(context, LkConfig.URL_PRIVACY) },
                    modifier = Modifier.weight(1f)
                )
                SecondaryButton(
                    text = "이용약관",
                    onClick = { openUrl(context, LkConfig.URL_TERMS) },
                    modifier = Modifier.weight(1f)
                )
            }
            Spacer(Modifier.height(8.dp))
            SecondaryButton(
                text = "LK 계정 소개 페이지 열기",
                onClick = { openUrl(context, LkConfig.URL_LK_INTRO) }
            )
            Spacer(Modifier.height(8.dp))
            SecondaryButton(
                text = "Velo Store 열기",
                onClick = { openUrl(context, LkConfig.URL_VELO_STORE) }
            )
        }

        Spacer(Modifier.height(14.dp))
        Text(
            text = "LK 계정 · LK Group — Soft Hub의 통합 계정입니다.",
            color = LkColors.Muted,
            fontSize = 11.5.sp,
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(28.dp))
    }
}
