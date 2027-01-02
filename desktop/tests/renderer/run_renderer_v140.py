#!/usr/bin/env python3
"""Creamy Browser PC v1.4.0 renderer QA — Liquid Glass + Relay (relay:v1).

검증 항목:
  · Liquid Glass: blur(22px) saturate(150%) 유리 표면(제목표시줄·탭 스트립·툴바·사이드바·설정 카드·팝오버)
  · 새 탭 홈(assets/start_page.html) 다크·라이트 1440x900 렌더 · 메시 백드롭 · 글래스 카드 · 가로 넘침 없음
  · 탭 바(활성 탭) 다크·라이트 렌더 · 탭 전환/활성 스타일
  · Relay 버튼 → 기기 팝오버(온라인 기기 목록) → 기기 클릭 → 보내기(broadcast 인자) + 나가는 물결 + 토스트
  · Relay 받기: URL → 새 탭 + 들어오는 물결 / 텍스트 → 복사 토스트
  · 빈 기기 · 로그아웃 · 오프라인 상태 문구, 웹 탭이 아닐 때 안내 + 버튼 잠금
  · Ctrl+Shift+R 토글 · main 의 relay:toggle 이벤트
  · 이모지 0건 · pageerror/console error 0건
"""
import functools
import http.server
import json
import os
import re
import socketserver
import sys
import threading

os.environ["LD_LIBRARY_PATH"] = "/workspace/libfull/usr/lib/x86_64-linux-gnu:/workspace/.cache/lamp-libs:/workspace/.cache/chromedeps/usr/lib/x86_64-linux-gnu"
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
MOCK = open(os.path.join(HERE, "mock_bridge_v140.js"), encoding="utf-8").read()
SHOTS = os.environ.get("CB_SHOTS", "/workspace/work/creamy-pc-v140-qa/shots")
CHROME = os.environ.get("CB_CHROME", "/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell")
os.makedirs(SHOTS, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


handler = functools.partial(Quiet, directory=ROOT)
httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d" % port

results = []
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F\u2B00-\u2BFF]")

GUEST_MOCK = """
window.creamy = {
  net: {
    weather: function(){ return Promise.resolve({ current:{ weather_code:1, temperature_2m:2.4, relative_humidity_2m:42, wind_speed_10m:8.2 }, daily:{ time:['2027-01-02','2027-01-03','2027-01-04','2027-01-05'], temperature_2m_max:[3,1,0,2], temperature_2m_min:[-4,-6,-5,-3] } }); },
    rss: function(){ return Promise.resolve([{title:'새해 첫 주말, 전국 대체로 맑음', link:'https://news.example/1'},{title:'겨울방학 학습 앱 업데이트 소식', link:'https://news.example/2'},{title:'국내 증시 새해 첫 거래일 상승 출발', link:'https://news.example/3'}]); },
    fx: function(){ return Promise.resolve({ KRW: 1448.2, JPY: 156.4, EUR: 0.96 }); },
    quotes: function(){ return Promise.resolve([{ name:'KOSPI', close: 2712.4 }, { name:'KOSDAQ', close: 872.15 }, { name:'S&P 500', close: 5988.3 }]); },
    geocodeList: function(){ return Promise.resolve([]); }
  },
  settings: { get: function(){ return Promise.resolve({ city:'서울', cityLat:37.5665, cityLon:126.978 }); }, set: function(){ return Promise.resolve({}); } }
};
"""


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + ((" :: " + str(detail)) if detail and not cond else ""))


def has_blur(page, selector):
    v = page.evaluate("(sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return cs.backdropFilter || cs.webkitBackdropFilter || ''; }", selector)
    return v or ""


def shot(page, name):
    page.screenshot(path=os.path.join(SHOTS, name + ".png"))


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--mute-audio", "--force-color-profile=srgb"])

    # ================= 1. 새 탭 홈 (start_page.html) 다크·라이트 1440x900 =================
    for mode, fname in (("dark", "home-dark"), ("light", "home-light")):
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        ctx.add_init_script(GUEST_MOCK)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
        pg.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
        pg.goto(BASE + "/assets/start_page.html?theme=default-%s&user=%s&engine=google" % (mode, "%EB%AF%BC%EC%A4%91"))
        pg.wait_for_selector("#weatherCard .weather-temp", timeout=6000)
        pg.wait_for_timeout(900)  # 카드 진입 애니메이션 종료
        shot(pg, fname)
        check("home(%s): 제목·인사말 렌더" % mode, "민중님" in pg.inner_text("#greeting"), pg.inner_text("#greeting"))
        check("home(%s): 카드 4개 데이터 로드" % mode, pg.eval_on_selector_all(".card", "els => els.length") == 4 and "2°C" in pg.inner_text("#weatherCard") and "KOSPI" in pg.inner_text("#quoteCard"), pg.inner_text("#quoteCard")[:60])
        card_blur = has_blur(pg, ".card")
        check("home(%s): 카드 유리 블러(22px)" % mode, "blur(22px)" in card_blur and "saturate" in card_blur, card_blur)
        search_blur = has_blur(pg, ".search-form")
        check("home(%s): 검색창 유리 블러" % mode, "blur(22px)" in search_blur, search_blur)
        overflow = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        check("home(%s): 가로 넘침 없음 (1440px)" % mode, overflow <= 0, overflow)
        check("home(%s): body 이모지 0건" % mode, not EMOJI.search(pg.inner_text("body")))
        check("home(%s): 콘솔·페이지 오류 0건" % mode, len(errs) == 0, errs)
        pg.close()
        if mode == "dark":
            # 커스텀 포인트 컬러가 홈에도 반영되는지
            ctx2 = browser.new_context(viewport={"width": 1440, "height": 900})
            ctx2.add_init_script(GUEST_MOCK)
            pg2 = ctx2.new_page()
            pg2.goto(BASE + "/assets/start_page.html?theme=default-dark&accent=%237C5CFF")
            pg2.wait_for_selector("#weatherCard .weather-temp", timeout=6000)
            btn_bg = pg2.evaluate("() => getComputedStyle(document.querySelector('.search-form button')).backgroundColor")
            btn_col = pg2.evaluate("() => getComputedStyle(document.querySelector('.search-form button')).color")
            check("home(accent): 커스텀 포인트 컬러 #7C5CFF 반영 + 대비 글자색", "124, 92, 255" in btn_bg and "255, 255, 255" in btn_col, btn_bg + " / " + btn_col)
            ctx2.close()
        ctx.close()

    # ================= 2. 셸: 탭 바 · 유리 프레임 (다크/라이트) =================
    def new_shell(query, theme="dark", tabs=None, width=1440, height=900, active=None):
        ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
        ctx.add_init_script(MOCK)
        if tabs is not None:
            session = {
                "tabs": tabs,
                "groups": [],
                "activeIndex": active if active is not None else 0,
                "settings": {"themePreset": "default", "themeMode": theme, "accent": "", "searchEngine": "google", "userName": "민중", "translateTarget": "ko"}
            }
            # beforeunload 의 saveSession 이 덮어쓰지 않도록 문서 스크립트보다 먼저 저장한다.
            ctx.add_init_script("try { localStorage.setItem('cb.session', JSON.stringify(%s)); } catch (e) {}" % json.dumps(session, ensure_ascii=False))
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
        pg.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
        pg.goto(BASE + "/renderer/index.html" + query)
        pg.wait_for_selector("#views webview, #views .tab-empty", timeout=8000, state="attached")
        pg.wait_for_timeout(650)
        return ctx, pg, errs

    SAMPLE_TABS = [
        {"url": "file:///C:/app/assets/start_page.html?theme=default-dark", "title": "새 탭", "favicon": "", "groupId": None},
        {"url": "https://github.com/helpaboutflux-cpu", "title": "GitHub", "favicon": "", "groupId": None},
        {"url": "https://www.naver.com/", "title": "NAVER", "favicon": "", "groupId": None},
        {"url": "https://www.youtube.com/", "title": "YouTube", "favicon": "", "groupId": None}
    ]

    for mode in ("dark", "light"):
        ctx, pg, errs = new_shell("?linked=1", theme=mode, tabs=SAMPLE_TABS, active=1)
        theme_attr = pg.evaluate("() => document.body.getAttribute('data-theme')")
        check("shell(%s): 테마 적용" % mode, theme_attr == "default-" + mode, theme_attr)
        check("shell(%s): 탭 4개 + GitHub 탭 활성" % mode, pg.eval_on_selector_all(".tab", "els => els.length") == 4 and pg.eval_on_selector(".tab.active .tab-title", "e => e.textContent") == "GitHub", pg.eval_on_selector_all(".tab .tab-title", "els => els.map(e => e.textContent)"))
        tb_blur = has_blur(pg, "#toolbar")
        strip_blur = has_blur(pg, "#tabstrip")
        title_blur = has_blur(pg, "#titlebar")
        check("shell(%s): 툴바·탭 스트립·제목표시줄 blur(22px) saturate(150%%) 유리" % mode, all("blur(22px)" in x and "saturate" in x for x in (tb_blur, strip_blur, title_blur)), (tb_blur, strip_blur, title_blur))
        active_bg = pg.evaluate("() => getComputedStyle(document.querySelector('.tab.active')).backgroundImage")
        check("shell(%s): 활성 탭 유리 그라데이션 + 테두리" % mode, "gradient" in active_bg and pg.evaluate("() => getComputedStyle(document.querySelector('.tab.active')).borderTopWidth") == "1px", active_bg)
        omni_radius = pg.evaluate("() => getComputedStyle(document.querySelector('#omnibox')).borderRadius")
        check("shell(%s): 주소창 알약 라운드" % mode, omni_radius in ("999px", "9999px"), omni_radius)
        check("shell(%s): Relay 버튼 주소창 안에 존재" % mode, pg.evaluate("() => !!document.querySelector('#omnibox #btn-relay')"))
        check("shell(%s): 탭 바 이모지 0건 (상단 크롬)" % mode, not EMOJI.search(pg.inner_text("#titlebar") + pg.inner_text("#tabstrip") + pg.inner_text("#toolbar")))
        check("shell(%s): 콘솔 오류 0건" % mode, len(errs) == 0, errs)
        shot(pg, "shell-" + mode + "-tabs")
        ctx.close()

    # ================= 3. Relay 팝오버 · 보내기 · 물결 (다크) =================
    ctx, pg, errs = new_shell("?linked=1&relay=online", theme="dark", tabs=SAMPLE_TABS, active=1, width=1440, height=900)
    check("relay: 시작 시 연결 표시 점(connected)", pg.evaluate("() => document.querySelector('#btn-relay').classList.contains('connected')"))
    pg.click("#btn-relay")
    pg.wait_for_selector("#relay-popover:not(.hidden)", timeout=3000)
    pg.wait_for_timeout(500)
    pop_txt = pg.inner_text("#relay-popover")
    check("relay: 팝오버 제목 Relay + 상태 '온라인 기기 2대'", "Relay" in pop_txt and "온라인 기기 2대" in pop_txt, pop_txt[:120])
    dev_rows = pg.eval_on_selector_all(".relay-device", "els => els.map(e => e.innerText.replace(/\\n/g, ' | '))")
    check("relay: 온라인 기기 2대(Galaxy S26 · Tab S11 Ultra) + 플랫폼 라벨", len(dev_rows) == 2 and any("Galaxy S26" in r and "Android" in r for r in dev_rows) and any("Tab S11 Ultra" in r and "태블릿" in r for r in dev_rows), dev_rows)
    check("relay: 팝오버 이모지 0건 + 단축키 안내", not EMOJI.search(pop_txt) and "Ctrl" in pop_txt and "Shift" in pop_txt and "R" in pop_txt)
    pop_blur = has_blur(pg, "#relay-popover")
    check("relay: 팝오버 유리 블러", "blur(28px)" in pop_blur, pop_blur)
    check("relay: 페이지 오류 0건(팝오버)", len(errs) == 0, errs)
    shot(pg, "relay-popover-dark")

    # 보내기: 활성 탭(GitHub) → Galaxy S26
    pg.click(".relay-device[data-device-id='phone_s26']")
    pg.wait_for_timeout(90)
    wave_cls = pg.get_attribute("#relay-wave", "class")
    wave_anim = pg.evaluate("() => getComputedStyle(document.querySelector('#relay-wave .rw-ring-a')).animationName")
    shot(pg, "relay-wave-outgoing")
    pg.wait_for_timeout(500)
    sent = pg.evaluate("() => window.__mock.relaySent")
    check("relay: 기기 클릭 → relay.send({toDeviceId:'phone_s26', kind:'url', url, title})", len(sent) == 1 and sent[0].get("toDeviceId") == "phone_s26" and sent[0].get("kind") == "url" and "github.com/helpaboutflux-cpu" in sent[0].get("url", "") and sent[0].get("title") == "GitHub", sent)
    check("relay: 나가는 유리 물결(outgoing) 애니메이션", wave_cls and "outgoing" in wave_cls and wave_anim == "relay-wave-out", (wave_cls, wave_anim))
    check("relay: 보낸 뒤 토스트 'Relay · Galaxy S26로 보냄'", "Galaxy S26" in pg.inner_text("#toast") and "보냄" in pg.inner_text("#toast"), pg.inner_text("#toast"))
    check("relay: 보낸 뒤 팝오버 닫힘", pg.evaluate("() => document.querySelector('#relay-popover').classList.contains('hidden')"))
    pg.wait_for_timeout(1400)
    check("relay: 물결 클래스 정리됨", "outgoing" not in (pg.get_attribute("#relay-wave", "class") or ""))

    # Ctrl+Shift+R 토글 (셸 포커스)
    pg.click("#views", position={"x": 200, "y": 200})
    pg.keyboard.press("Control+Shift+R")
    pg.wait_for_timeout(300)
    check("relay: Ctrl+Shift+R → 팝오버 열림", pg.is_visible("#relay-popover"))
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(200)
    check("relay: Escape → 팝오버 닫힘", not pg.is_visible("#relay-popover"))
    # 탭에 포커스가 있을 때 main 이 보내는 relay:toggle 이벤트
    pg.evaluate("() => window.__mock.toggleRelay()")
    pg.wait_for_timeout(250)
    check("relay: relay:toggle 이벤트 → 팝오버 토글", pg.is_visible("#relay-popover"))
    pg.click("#btn-relay")
    pg.wait_for_timeout(200)

    # 받기: URL → 새 탭 + 들어오는 물결
    before_tabs = pg.eval_on_selector_all(".tab", "els => els.length")
    pg.evaluate("""() => window.__mock.receiveRelay({ action: 'open', payload: {
        v: 1, id: 'in_1', fromDeviceId: 'phone_s26', fromName: 'Galaxy S26', toDeviceId: 'pc_testdevice01',
        kind: 'url', title: '네이버 뉴스', body: '', url: 'https://news.naver.com/main/', app: 'relay-android', ts: Date.now()
    } })""")
    pg.wait_for_timeout(110)
    in_cls = pg.get_attribute("#relay-wave", "class")
    in_anim = pg.evaluate("() => getComputedStyle(document.querySelector('#relay-wave .rw-ring-a')).animationName")
    shot(pg, "relay-wave-incoming")
    pg.wait_for_timeout(400)
    after_tabs = pg.eval_on_selector_all(".tab", "els => els.length")
    active_url = pg.evaluate("() => { const t = document.querySelector('.tab.active'); return t ? t.querySelector('.tab-title').textContent : ''; }")
    srcs = pg.eval_on_selector_all("webview", "els => els.map(e => e.getAttribute('src') || '')")
    check("relay: 받은 URL → 새 탭 자동 열림(news.naver.com/main)", after_tabs == before_tabs + 1 and any("news.naver.com/main" in s for s in srcs) and active_url == "네이버 뉴스", (before_tabs, after_tabs, active_url, srcs[-1:]))
    check("relay: 들어오는 유리 물결(incoming) 애니메이션", in_cls and "incoming" in in_cls and in_anim == "relay-wave-in", (in_cls, in_anim))
    check("relay: 받은 탭 토스트", "Galaxy S26" in pg.inner_text("#toast") and "탭을 열었습니다" in pg.inner_text("#toast"), pg.inner_text("#toast"))

    # 받기: 텍스트 → 복사 토스트 + 들어오는 물결
    pg.wait_for_timeout(1400)
    pg.evaluate("""() => window.__mock.receiveRelay({ action: 'copied', payload: {
        v: 1, id: 'in_2', fromDeviceId: 'phone_s26', fromName: 'Galaxy S26', toDeviceId: '*',
        kind: 'text', title: '', body: '폰에서 보낸 메모', url: '', app: 'relay-android', ts: Date.now()
    } })""")
    pg.wait_for_timeout(160)
    check("relay: 받은 텍스트 → 복사 토스트", "텍스트를 복사했습니다" in pg.inner_text("#toast") and "Galaxy S26" in pg.inner_text("#toast"), pg.inner_text("#toast"))
    check("relay: 받은 텍스트에도 incoming 물결", "incoming" in (pg.get_attribute("#relay-wave", "class") or ""))

    # 웹 탭이 아닐 때: 첫 번째 홈(새 탭) 활성 → 기기 버튼 잠금 + 안내
    pg.click(".tab:first-child")
    pg.wait_for_timeout(350)
    check("relay: 홈 탭으로 전환됨", pg.eval_on_selector(".tab.active .tab-title", "e => e.textContent") == "새 탭")
    pg.click("#btn-relay")
    pg.wait_for_timeout(450)
    disabled = pg.eval_on_selector_all(".relay-device", "els => els.map(e => e.disabled)")
    note = pg.inner_text("#relay-popover")
    check("relay: 홈(새 탭)에서는 보내기 잠금 + 안내 문구", len(disabled) == 2 and all(disabled) and "이 페이지는 주소를 보낼 수 없습니다" in note, (disabled, note[:160]))

    # 빈 기기 상태
    pg.evaluate("() => window.__mock.setRelayMode('empty')")
    pg.wait_for_timeout(250)
    empty_txt = pg.inner_text("#relay-popover")
    check("relay: 온라인 기기 없음 → 빈 상태 문구", pg.is_visible(".relay-empty") and "지금 온라인인 기기가 없습니다" in empty_txt and "온라인 기기 없음" in empty_txt, empty_txt[:160])
    shot(pg, "relay-popover-empty")
    check("relay: 콘솔·페이지 오류 0건(전체 흐름)", len(errs) == 0, errs)
    ctx.close()

    # ================= 4. Relay 라이트 테마 팝오버 =================
    ctx, pg, errs = new_shell("?linked=1&relay=online", theme="light", tabs=SAMPLE_TABS, active=1)
    pg.click("#btn-relay")
    pg.wait_for_timeout(500)
    check("relay(light): 라이트 팝오버 열림 + 기기 2대", pg.is_visible("#relay-popover") and pg.eval_on_selector_all(".relay-device", "els => els.length") == 2)
    check("relay(light): 콘솔 오류 0건", len(errs) == 0, errs)
    shot(pg, "relay-popover-light")
    ctx.close()

    # ================= 5. Relay 상태별 문구: 로그아웃 · 오프라인 =================
    ctx, pg, errs = new_shell("?linked=0&relay=signedout", theme="dark", tabs=SAMPLE_TABS, active=1)
    pg.click("#btn-relay")
    pg.wait_for_timeout(450)
    txt = pg.inner_text("#relay-popover")
    check("relay(signedout): LK 로그인 안내 + 기기 없음", "LK 계정으로 로그인하면" in txt and pg.eval_on_selector_all(".relay-device", "els => els.length") == 0, txt[:160])
    check("relay(signedout): 연결 표시 점 없음", not pg.evaluate("() => document.querySelector('#btn-relay').classList.contains('connected')"))
    ctx.close()

    ctx, pg, errs = new_shell("?linked=1&relay=offline", theme="dark", tabs=SAMPLE_TABS, active=1)
    pg.click("#btn-relay")
    pg.wait_for_timeout(450)
    txt = pg.inner_text("#relay-popover")
    check("relay(offline): 재연결 중 안내", "연결이 끊겨 다시 연결하는 중" in txt and "Relay 서버와 연결하는 중" in txt, txt[:160])
    ctx.close()

    # ================= 6. 설정 패널 글래스 + 라이트 셸 스크린샷 =================
    ctx, pg, errs = new_shell("?linked=1&relay=online", theme="dark", tabs=SAMPLE_TABS, active=1)
    pg.click('.rail-btn[data-panel="settings"]')
    pg.wait_for_selector("#syncRunBtn", timeout=4000)
    pg.wait_for_timeout(600)
    grp_radius = pg.evaluate("() => getComputedStyle(document.querySelector('.set-group')).borderRadius")
    sb_blur = has_blur(pg, "#sidebar")
    check("settings: 설정 카드 라운드(18px) + 사이드바 유리 블러", grp_radius == "18px" and "blur(28px)" in sb_blur, (grp_radius, sb_blur))
    sw_bg = pg.evaluate("() => { const sw = document.querySelector('.switch.on'); return sw ? getComputedStyle(sw).backgroundColor : ''; }")
    check("settings: 스위치 ON 이 포인트 컬러 틴트", sw_bg not in ("", "rgb(9, 9, 11)"), sw_bg)
    shot(pg, "settings-dark")
    check("settings: 콘솔 오류 0건", len(errs) == 0, errs)
    ctx.close()

    browser.close()

httpd.shutdown()

# ================= 정적 검사 =================
PKG = json.load(open(os.path.join(ROOT, "package.json"), encoding="utf-8"))
APP = open(os.path.join(ROOT, "renderer", "app.js"), encoding="utf-8").read()
HTML = open(os.path.join(ROOT, "renderer", "index.html"), encoding="utf-8").read()
CSS = open(os.path.join(ROOT, "renderer", "styles.css"), encoding="utf-8").read()
MAIN = open(os.path.join(ROOT, "main.js"), encoding="utf-8").read()
PRELOAD = open(os.path.join(ROOT, "preload.js"), encoding="utf-8").read()
RELAY = open(os.path.join(ROOT, "relay.js"), encoding="utf-8").read()
HOME = open(os.path.join(ROOT, "assets", "start_page.html"), encoding="utf-8").read()
NOTE = open(os.path.join(ROOT, "release-notes", "v1.4.0.md"), encoding="utf-8").read()

check("static: package.json version 1.4.0 + relay.js 패키징 포함", PKG.get("version") == "1.4.0" and "relay.js" in PKG["build"]["files"])
check("static: 렌더러·홈·릴리즈노트 이모지 0건", not EMOJI.search(APP) and not EMOJI.search(HTML) and not EMOJI.search(CSS) and not EMOJI.search(HOME) and not EMOJI.search(NOTE))
check("static: main/preload/relay/sync 이모지 0건", not EMOJI.search(MAIN) and not EMOJI.search(PRELOAD) and not EMOJI.search(RELAY))
check("static: Liquid Glass 토큰 blur(22px) saturate(150%) + cubic-bezier(0.22, 1, 0.36, 1)", "blur(22px) saturate(150%)" in CSS and "cubic-bezier(0.22, 1, 0.36, 1)" in CSS)
check("static: backdrop-filter 사용 요소 다수", CSS.count("backdrop-filter") >= 15)
check("static: 홈에도 유리 토큰·메시 백드롭", "blur(22px) saturate(150%)" in HOME and "ambient-drift" in HOME and "radial-gradient" in HOME)
check("static: index.html 에 Relay 버튼·팝오버·물결 오버레이", 'id="btn-relay"' in HTML and 'id="relay-popover"' in HTML and 'id="relay-wave"' in HTML)
check("static: preload relay 브리지(getState·send·onState·onReceive·onToggle)", all(x in PRELOAD for x in ["relay:", "relay:get-state", "relay:send", "relay:state", "relay:receive", "relay:toggle"]))
check("static: main relay IPC + webview Ctrl+Shift+R + 클립보드 복사 + 새 탭 open", all(x in MAIN for x in ["relay:get-state", "relay:send", "createRelay", "before-input-event", "clipboard.writeText", "relay:receive"]) and "relay:open-url" not in MAIN)
check("static: relay.js 채널 규약 relay:v1:<uid> + 이벤트 relay + app creamy-pc", "var CHANNEL_PREFIX = 'relay:v1'" in RELAY and "var EVENT_NAME = 'relay'" in RELAY and "var APP_ID = 'creamy-pc'" in RELAY and "private: true" in RELAY)
check("static: v1.3.3 자동 업데이트 수정 보존(creamy-vX.Y.Z / releases?per_page=30)", "UPDATE_RELEASE_TAG_RE = /^creamy-v(\\d+\\.\\d+\\.\\d+)$/i" in MAIN and "UPDATE_RELEASES_PER_PAGE = 30" in MAIN and "pickLatestCreamyRelease" in MAIN)
check("static: 기존 제약 보존(sandbox/preload·lkSession 갱신·creamy:* 동기화)", "sandbox: true" in MAIN and "preload:" in MAIN and "createSync(" in MAIN and "require('./sync-merge')" in open(os.path.join(ROOT, "sync.js"), encoding="utf-8").read() and "refresh_token" in open(os.path.join(ROOT, "sync.js"), encoding="utf-8").read() and "creamy:sync" in open(os.path.join(ROOT, "sync.js"), encoding="utf-8").read() and "onUpdate: function (snapshot)" in MAIN)
check("static: app.js alert/confirm/prompt 미사용", not re.search(r"\b(alert|confirm|prompt)\s*\(", APP))
check("static: 실명 예시 없음", "예: 민중" not in APP and "예: 민중" not in HTML)

passed = sum(1 for _, ok, _ in results if ok)
print("\nTOTAL %d/%d passed" % (passed, len(results)))
sys.exit(0 if passed == len(results) else 1)
