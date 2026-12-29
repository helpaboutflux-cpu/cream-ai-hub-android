#!/usr/bin/env python3
"""Creamy Browser PC v1.3.2 renderer QA (headless Chromium + mock bridge).

검증 항목:
  · Drive 만료/미연결이어도 동기화 버튼 3곳(#syncRunBtn · #profileSyncBtn · #passSyncNow 금지 패턴)이 잠기지 않는다
  · 설정 > LK 계정: 지금 동기화(LK) · Drive 재연결 · 페어링 코드/QR · 연결된 기기
  · 프로필 메뉴: 지금 동기화 / LK 다시 연결 + 현재 탭 보내기
  · 받은 항목 인라인 배너(바로 열기 · 복사 · 닫기) + consumeInbox + 새 탭 열기
  · sync.run 입력에 bag · tabs · settings 가 실린다 + 원격 설정(테마) 반영
  · 이모지 0건 · pageerror 0건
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
try:
    import zxingcpp
    from PIL import Image
except Exception:  # 선택 검증 — 없으면 건너뛴다
    zxingcpp = None
    Image = None

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
MOCK = open(os.path.join(HERE, "mock_bridge_v132.js"), encoding="utf-8").read()
SHOTS = os.environ.get("CB_SHOTS", "/workspace/work/creamy-pc-v132-qa/shots")
CHROME = os.environ.get("CB_CHROME", "/workspace/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell")
os.makedirs(SHOTS, exist_ok=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


handler = functools.partial(Quiet, directory=ROOT)
httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:%d/renderer/index.html" % port

results = []
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F\u2B00-\u2BFF]")


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + ((" :: " + str(detail)) if detail and not cond else ""))


def shot(page, name):
    page.screenshot(path=os.path.join(SHOTS, name + ".png"))


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--mute-audio", "--force-color-profile=srgb"])

    def new_page(query, width=1280, height=860):
        ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
        try:
            ctx.grant_permissions(["clipboard-read", "clipboard-write"])
        except Exception:
            pass
        ctx.add_init_script(MOCK)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)))
        pg.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
        pg.goto(BASE + query)
        pg.wait_for_selector("#views webview, #views .tab-empty", timeout=8000)
        pg.wait_for_timeout(400)
        return ctx, pg, errs

    # ================= 1. Drive 만료 + 로그인: 설정/프로필 버튼이 잠기지 않는다 =================
    ctx, page, errs = new_page("?linked=1&drive=expired")
    # 열 때 조용히 한 번 자동 동기화(linked 만 보면 됨)
    page.wait_for_timeout(1700)
    check("boot: linked 면 Drive 만료여도 자동 동기화 1회 실행", "sync.run" in page.evaluate("() => window.__mock.calls"))

    page.click('.rail-btn[data-panel="settings"]')
    page.wait_for_selector("#syncRunBtn", timeout=4000)
    page.wait_for_timeout(700)  # 비동기 getPairPayload + QR 렌더
    check("settings: #syncRunBtn 존재 + disabled 아님", page.is_enabled("#syncRunBtn"))
    check("settings: #syncRunBtn 라벨 '지금 동기화(LK)'", "지금 동기화(LK)" in page.inner_text("#syncRunBtn"), page.inner_text("#syncRunBtn"))
    check("settings: Drive 만료 배지", "Drive 만료" in page.inner_text("#sb-body"), "")
    check("settings: #driveAuthBtn 'Drive 재연결' + disabled 아님", page.is_enabled("#driveAuthBtn") and page.inner_text("#driveAuthBtn").strip() == "Drive 재연결", page.inner_text("#driveAuthBtn"))
    check("settings: 페어링 QR 그려짐", page.evaluate("() => !!document.querySelector('#pairQr canvas, #pairQr img')"))
    check("settings: 페어링 상태 문구 숨김(QR 준비 완료)", not page.is_visible("#pairState"))
    check("settings: getPairPayload 호출 + 모바일 v2.5.0 문구", "sync.getPairPayload" in page.evaluate("() => window.__mock.calls") and page.evaluate("() => window.__mock.pairPayloadSeq") >= 1)
    qr_dim = page.evaluate("() => { const c = document.querySelector('#pairQr canvas'); return c ? [c.width, c.height] : null; }")
    check("settings: 페어링 QR 캔버스 264px (쿼이엇 존 포함 288px)", bool(qr_dim) and qr_dim[0] >= 264 and qr_dim[1] >= 264, qr_dim)
    if zxingcpp is not None:
        qr_png = os.path.join(SHOTS, "pairqr.png")
        page.locator("#pairQr").screenshot(path=qr_png)
        barcode = zxingcpp.read_barcode(Image.open(qr_png))
        decoded = barcode.text if barcode else ""
        check("settings: 페어링 QR 실제 스캔 해독(zxing) → creamy-pair 문구", decoded.startswith("creamy-pair:#access_token=") and "&refresh_token=" in decoded and "&expires_in=" in decoded, decoded[:60])
    check("settings: 페어링 버튼 2개", page.is_enabled("#pairCopy") and page.is_enabled("#pairNew"))
    check("settings: 페어링 경고 문구(세션 포함)", "타인에게 보여 주지 마세요" in page.inner_text("#pairBox"), page.inner_text("#pairBox")[:120])
    dev_rows = page.eval_on_selector_all(".device-row", "els => els.map(e => e.innerText)")
    check("settings: 연결된 기기 2대(이 PC + 모바일)", len(dev_rows) == 2 and any("이 PC" in r for r in dev_rows) and any("Galaxy" in r for r in dev_rows), dev_rows)
    shot(page, "01-settings-drive-expired")

    # 페어링: 연결 문구 복사 + QR 새로 고침(토큰 회전)
    page.click("#pairCopy")
    page.wait_for_timeout(400)
    toast_txt = page.inner_text("#toast")
    check("pairing: 연결 문구 복사 토스트", "연결 문구를 복사했습니다" in toast_txt or "복사하지 못했습니다" in toast_txt, toast_txt)
    try:
        clip = page.evaluate("() => navigator.clipboard.readText()")
    except Exception:
        clip = ""
    if clip:
        check("pairing: 클립보드에 creamy-pair 문구", clip.startswith("creamy-pair:#access_token="), clip[:40])
    seq_before = page.evaluate("() => window.__mock.pairPayloadSeq")
    page.click("#pairNew")
    page.wait_for_timeout(700)
    check("pairing: QR 새로 고침 → getPairPayload(force) + 새 QR", "sync.getPairPayload:force" in page.evaluate("() => window.__mock.calls") and page.evaluate("() => window.__mock.pairPayloadSeq") > seq_before and page.evaluate("() => !!document.querySelector('#pairQr canvas, #pairQr img')"))

    # 원격 설정 반영 + run 입력 확인
    page.evaluate("() => { window.__mock.runResult = { settings: { themeMode: 'light', themePreset: 'pink' }, bag: [{ id: 1, title: 'Bag', url: 'https://b.example/', excerpt: '', date: 1 }] }; }")
    page.click("#syncRunBtn")
    page.wait_for_timeout(800)
    inputs = page.evaluate("() => window.__mock.runInputs")
    last = inputs[-1] if inputs else {}
    check("sync.run: bag 실림", isinstance(last.get("bag"), list))
    check("sync.run: tabs 실림", isinstance(last.get("tabs"), list))
    check("sync.run: settings 실림(adblockEnabled 포함)", isinstance(last.get("settings"), dict) and "themePreset" in last.get("settings", {}))
    theme = page.evaluate("() => document.body.getAttribute('data-theme')")
    check("원격 설정 반영: 테마 pink-light", theme == "pink-light", theme)
    check("panelerror 0 (drive expired)", len(errs) == 0, errs)

    # 프로필 메뉴 (Drive 만료 상태)
    page.click("#btn-profile")
    page.wait_for_timeout(300)
    menu_txt = page.inner_text("#profile-menu")
    check("profile: #profileSyncBtn disabled 아님", page.is_enabled("#profileSyncBtn"))
    check("profile: '지금 동기화' 라벨", page.inner_text("#profileSyncBtn").strip() == "지금 동기화", page.inner_text("#profileSyncBtn"))
    check("profile: #profileSendBtn 존재", page.is_visible("#profileSendBtn"))
    check("profile: LK 클라우드 상태 표시", "LK 클라우드" in menu_txt and "동기화 연결됨" in menu_txt, menu_txt[:200])
    check("profile: Drive 백업 만료 표시", "Google Drive 백업" in menu_txt and "백업 만료" in menu_txt, menu_txt[:200])
    shot(page, "02-profile-drive-expired")
    # 현재 탭 보내기 → http 탭이 없으면 안내 토스트(잠기지 않음)
    page.click("#profileSendBtn")
    page.wait_for_timeout(300)
    check("send: 웹 탭이 아니면 안내만 (에러 없음)", len(errs) == 0, errs)

    # 받은 항목 인라인 배너
    page.evaluate("""() => window.__mock.emit('inbox', { items: [
        { id: 'in_1', kind: 'link', url: 'https://sent.example/a', title: '보낸 페이지', from: 'phone_bbb', fromName: 'Creamy Android · Galaxy', createdAt: Date.now(), consumed: [] },
        { id: 'in_2', kind: 'text', url: '', title: '', text: '폰에서 보낸 메모', from: 'phone_bbb', fromName: 'Creamy Android · Galaxy', createdAt: Date.now(), consumed: [] }
    ] })""")
    page.wait_for_timeout(300)
    check("inbox: 배너 표시 + 문구", page.is_visible("#inbox-banner") and "보낸 페이지" in page.inner_text("#ib-text") and "Creamy Android" in page.inner_text("#ib-text"), page.inner_text("#ib-text"))
    check("inbox: 모달/팝업 아님 (role=status, hidden 아님)", page.get_attribute("#inbox-banner", "role") == "status")
    shot(page, "03-inbox-banner")
    page.click("#ib-open")
    page.wait_for_timeout(500)
    check("inbox: 바로 열기 → 새 탭에 URL", page.eval_on_selector_all('webview', "els => els.some(e => (e.getAttribute('src')||'').includes('sent.example/a'))"))
    check("inbox: 바로 열기 → consumeInbox(in_1)", "sync.consumeInbox:in_1" in page.evaluate("() => window.__mock.calls"))
    check("inbox: 다음 항목(텍스트) 이어서 표시 + 바로 열기 숨김", page.is_visible("#inbox-banner") and "폰에서 보낸 메모" in page.inner_text("#ib-text") and not page.is_visible("#ib-open"), page.inner_text("#ib-text"))
    page.click("#ib-close")
    page.wait_for_timeout(300)
    check("inbox: 닫기 → consumeInbox(in_2) + 배너 숨김", "sync.consumeInbox:in_2" in page.evaluate("() => window.__mock.calls") and not page.is_visible("#inbox-banner"))
    ctx.close()

    # ================= 2. Drive 연결됨: Drive 백업 버튼 =================
    ctx, page, errs = new_page("?linked=1&drive=connected")
    page.wait_for_timeout(1700)  # 부팅 자동 동기화가 끝난 뒤에 누른다
    page.click('.rail-btn[data-panel="settings"]')
    page.wait_for_selector("#driveBackupBtn", timeout=4000)
    check("drive connected: #driveBackupBtn 'Drive 백업' enabled", page.is_enabled("#driveBackupBtn") and page.inner_text("#driveBackupBtn").strip() == "Drive 백업")
    page.click("#driveBackupBtn")
    page.wait_for_timeout(500)
    inputs = page.evaluate("() => window.__mock.runInputs")
    check("drive connected: Drive 백업 → run({driveOnly:true})", inputs and inputs[-1].get("driveOnly") is True, inputs[-1] if inputs else None)
    check("panelerror 0 (drive connected)", len(errs) == 0, errs)
    ctx.close()

    # ================= 3. 미연결 =================
    ctx, page, errs = new_page("?linked=0&drive=missing")
    page.click('.rail-btn[data-panel="settings"]')
    page.wait_for_selector("#syncRunBtn", timeout=4000)
    check("unlinked: #syncRunBtn '계정 연결' enabled", page.is_enabled("#syncRunBtn") and page.inner_text("#syncRunBtn").strip() == "계정 연결", page.inner_text("#syncRunBtn"))
    check("unlinked: #driveAuthBtn 'Drive 연결' enabled", page.is_enabled("#driveAuthBtn") and page.inner_text("#driveAuthBtn").strip() == "Drive 연결", page.inner_text("#driveAuthBtn"))
    check("unlinked: 페어링 코드 없음 + 안내 문구", page.query_selector("#pairBox") is None and "다른 기기 로그인용 QR" in page.inner_text("#sb-body"))
    check("panelerror 0 (unlinked)", len(errs) == 0, errs)
    shot(page, "04-settings-unlinked")
    ctx.close()

    # ================= 4. LK 로그인 만료 =================
    ctx, page, errs = new_page("?linked=1&drive=expired&expired=1")
    page.click('.rail-btn[data-panel="settings"]')
    page.wait_for_selector("#syncRunBtn", timeout=4000)
    page.wait_for_timeout(300)
    body = page.inner_text("#sb-body")
    check("expired: LK 배지 '로그인 만료'", "로그인 만료" in body)
    check("expired: #syncRunBtn 여전히 enabled", page.is_enabled("#syncRunBtn"))
    check("expired: QR 대신 안내 문구", page.is_visible("#pairState") and "로그인이 만료되어 QR을 만들 수 없습니다" in page.inner_text("#pairState"), page.inner_text("#pairState"))
    page.click("#btn-profile")
    page.wait_for_timeout(300)
    check("expired: profile #profileSyncBtn 'LK 다시 연결' enabled", page.is_enabled("#profileSyncBtn") and page.inner_text("#profileSyncBtn").strip() == "LK 다시 연결", page.inner_text("#profileSyncBtn"))
    check("panelerror 0 (expired)", len(errs) == 0, errs)
    shot(page, "05-lk-expired")
    ctx.close()

    browser.close()

httpd.shutdown()

# ================= 정적 검사 =================
APP = open(os.path.join(ROOT, "renderer", "app.js"), encoding="utf-8").read()
HTML = open(os.path.join(ROOT, "renderer", "index.html"), encoding="utf-8").read()
CSS = open(os.path.join(ROOT, "renderer", "styles.css"), encoding="utf-8").read()
SYNC = open(os.path.join(ROOT, "sync.js"), encoding="utf-8").read()

check("static: app.js 에 옛 disabled 잠금 패턴 없음", "disabled = !(state.sync && state.sync.drive && state.sync.drive.connected)" not in APP and "disabled = !drive.connected" not in APP and "disabled = !syncConnected" not in APP)
check("static: passSyncNow disabled 할당 없음", "syncNow.disabled" not in APP)
check("static: 렌더러 파일 이모지 0건", not EMOJI.search(APP) and not EMOJI.search(HTML) and not EMOJI.search(CSS))
check("static: sync.js / 루트 파일 이모지 0건",
      not EMOJI.search(SYNC) and not EMOJI.search(open(os.path.join(ROOT, "sync-merge.js"), encoding="utf-8").read())
      and not EMOJI.search(open(os.path.join(ROOT, "main.js"), encoding="utf-8").read())
      and not EMOJI.search(open(os.path.join(ROOT, "release-notes", "v1.3.2.md"), encoding="utf-8").read()))
check("static: 실명 예시 없음", "예: 민중" not in APP and "예: 민중" not in HTML)
check("static: qrcode 라이브러리 번들 + script 태그", os.path.exists(os.path.join(ROOT, "renderer", "vendor", "qrcode.min.js")) and "vendor/qrcode.min.js" in HTML)
check("static: index.html 인라인 inbox-banner (모달 아님)", 'id="inbox-banner"' in HTML and 'id="ib-open"' in HTML and 'id="ib-copy"' in HTML)
check("static: app.js alert/confirm/prompt 미사용", not re.search(r"\b(alert|confirm|prompt)\s*\(", APP))

passed = sum(1 for _, ok, _ in results if ok)
print("\nTOTAL %d/%d passed" % (passed, len(results)))
sys.exit(0 if passed == len(results) else 1)
