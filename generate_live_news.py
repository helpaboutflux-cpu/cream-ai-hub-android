#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
FLUX News Live Real-Time News Data Generator
Pulls real-time news across major Korean publishers and outputs news-data.json

- 피드별 타임아웃(15초)·재시도(3회)·브라우저 헤더로 수집 안정성을 높인다.
- 403 차단 피드(한국경제 등)는 제외하고, 200 OK가 확인된 국내 주요 언론사 RSS로 보강한다.
- pubDate 또는 dc:date가 있는 기사만 담고, 제목·링크 기준으로 중복을 제거한다.
"""

import urllib.request
import urllib.error
import xml.etree.ElementTree as ET
import re
import html
import json
import time
import datetime
from email.utils import parsedate_to_datetime, format_datetime

BROWSER_UA = (
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
    '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
)
ACCEPT = 'application/rss+xml, application/xml, text/xml, application/atom+xml, */*;q=0.8'

DC_DATE = '{http://purl.org/dc/elements/1.1/}date'

# (url, publisher, category, categoryName, subCategory, per-feed limit, referer)
FEEDS = [
    # 주요 헤드라인
    ('https://www.chosun.com/arc/outboundfeeds/rss/?outputType=xml', '조선일보', 'headlines', '주요 헤드라인', '종합', 22, 'https://www.chosun.com/'),
    ('https://rss.donga.com/total.xml', '동아일보', 'headlines', '주요 헤드라인', '헤드라인', 20, 'https://www.donga.com/'),
    ('https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=01&plink=RSSREADER', 'SBS', 'headlines', '주요 헤드라인', '속보·종합', 14, 'https://news.sbs.co.kr/'),
    ('https://www.yna.co.kr/rss/news.xml', '연합뉴스', 'headlines', '주요 헤드라인', '종합', 18, 'https://www.yna.co.kr/'),
    ('https://www.mk.co.kr/rss/30000001/', '매일경제', 'headlines', '주요 헤드라인', '종합', 14, 'https://www.mk.co.kr/'),
    ('https://www.khan.co.kr/rss/rssdata/total_news.xml', '경향신문', 'headlines', '주요 헤드라인', '종합', 14, 'https://www.khan.co.kr/'),
    ('https://rss.nocutnews.co.kr/nocutnews.xml', '노컷뉴스', 'headlines', '주요 헤드라인', '속보', 10, 'https://www.nocutnews.co.kr/'),
    ('http://rss.ohmynews.com/rss/ohmynews.xml', '오마이뉴스', 'headlines', '주요 헤드라인', '이슈', 8, 'https://www.ohmynews.com/'),

    # 정치·사회
    ('https://www.yna.co.kr/rss/politics.xml', '연합뉴스', 'politics', '정치·사회', '국회·정당', 22, 'https://www.yna.co.kr/'),
    ('https://rss.donga.com/politics.xml', '동아일보', 'politics', '정치·사회', '정치일반', 16, 'https://www.donga.com/'),
    ('https://www.chosun.com/arc/outboundfeeds/rss/category/politics/?outputType=xml', '조선일보', 'politics', '정치·사회', '정치', 16, 'https://www.chosun.com/'),
    ('https://www.khan.co.kr/rss/rssdata/politic_news.xml', '경향신문', 'politics', '정치·사회', '정치', 14, 'https://www.khan.co.kr/'),

    # 경제·금융
    ('https://www.yna.co.kr/rss/economy.xml', '연합뉴스', 'economy', '경제·금융', '거시·금융', 18, 'https://www.yna.co.kr/'),
    ('https://www.yna.co.kr/rss/industry.xml', '연합뉴스', 'economy', '경제·금융', '산업·재계', 14, 'https://www.yna.co.kr/'),
    ('https://www.mk.co.kr/rss/30100041/', '매일경제', 'economy', '경제·금융', '경제일반', 16, 'https://www.mk.co.kr/'),
    ('https://www.mk.co.kr/rss/50200011/', '매일경제', 'economy', '경제·금융', '증시·투자', 10, 'https://www.mk.co.kr/'),
    ('https://rss.donga.com/economy.xml', '동아일보', 'economy', '경제·금융', '산업·재계', 14, 'https://www.donga.com/'),
    ('https://www.khan.co.kr/rss/rssdata/economy_news.xml', '경향신문', 'economy', '경제·금융', '경제·부동산', 12, 'https://www.khan.co.kr/'),
    ('https://www.chosun.com/arc/outboundfeeds/rss/category/economy/?outputType=xml', '조선일보', 'economy', '경제·금융', '경제', 14, 'https://www.chosun.com/'),

    # IT·AI·과학
    ('https://www.mk.co.kr/rss/50700001/', '매일경제', 'tech', 'IT·AI·과학', '테크·AI', 12, 'https://www.mk.co.kr/'),
    ('https://feeds.feedburner.com/zdkorea', 'ZDNet Korea', 'tech', 'IT·AI·과학', '모바일·SW', 10, 'https://zdnet.co.kr/'),
    ('https://rss.etnews.com/Section903.xml', '전자신문', 'tech', 'IT·AI·과학', 'SW·AI', 10, 'https://www.etnews.com/'),
    ('https://www.aitimes.com/rss/allArticle.xml', 'AI타임스', 'tech', 'IT·AI·과학', 'AI', 8, 'https://www.aitimes.com/'),
    ('https://byline.network/feed/', '바이라인네트워크', 'tech', 'IT·AI·과학', '테크', 6, 'https://byline.network/'),
    ('https://www.khan.co.kr/rss/rssdata/it_news.xml', '경향신문', 'tech', 'IT·AI·과학', 'IT', 4, 'https://www.khan.co.kr/'),

    # 스포츠
    ('https://www.yna.co.kr/rss/sports.xml', '연합뉴스', 'sports', '스포츠', '스포츠종합', 16, 'https://www.yna.co.kr/'),
    ('https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=09&plink=RSSREADER', 'SBS', 'sports', '스포츠', '스포츠종합', 12, 'https://news.sbs.co.kr/'),
    ('https://rss.donga.com/sports.xml', '동아일보', 'sports', '스포츠', '축구·야구', 12, 'https://www.donga.com/'),
    ('https://www.chosun.com/arc/outboundfeeds/rss/category/sports/?outputType=xml', '조선일보', 'sports', '스포츠', '스포츠', 12, 'https://www.chosun.com/'),

    # 연예·문화
    ('https://www.yna.co.kr/rss/entertainment.xml', '연합뉴스', 'entertainment', '연예·문화', '연예', 16, 'https://www.yna.co.kr/'),
    ('https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=14&plink=RSSREADER', 'SBS', 'entertainment', '연예·문화', '방송·연예', 12, 'https://news.sbs.co.kr/'),
    ('https://rss.donga.com/entertainment.xml', '동아일보', 'entertainment', '연예·문화', '영화·음악', 12, 'https://www.donga.com/'),
    ('https://www.chosun.com/arc/outboundfeeds/rss/category/entertainments/?outputType=xml', '조선일보', 'entertainment', '연예·문화', '연예', 12, 'https://www.chosun.com/'),

    # 세계·외신
    ('https://www.yna.co.kr/rss/international.xml', '연합뉴스', 'world', '세계·외신', '국제종합', 20, 'https://www.yna.co.kr/'),
    ('https://rss.donga.com/international.xml', '동아일보', 'world', '세계·외신', '미국·글로벌', 14, 'https://www.donga.com/'),
]

CATEGORY_ORDER = ['headlines', 'politics', 'economy', 'tech', 'sports', 'entertainment', 'world']

# 카테고리별 최종 상한 (최신순으로 자른다)
CATEGORY_LIMITS = {
    'headlines': 55,
    'politics': 60,
    'economy': 60,
    'tech': 26,
    'sports': 22,
    'entertainment': 22,
    'world': 24,
}

FALLBACK_IMAGES = {
    'headlines': [
        'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80'
    ],
    'politics': [
        'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80'
    ],
    'economy': [
        'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'
    ],
    'tech': [
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80'
    ],
    'sports': [
        'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80'
    ],
    'entertainment': [
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80'
    ],
    'world': [
        'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80'
    ]
}

FETCH_TIMEOUT = 15
FETCH_ATTEMPTS = 3


def clean_html(raw_html):
    if not raw_html:
        return ''
    text = re.sub(r'<!\[CDATA\[|\]\]>', '', raw_html)
    text = re.sub(r'<.*?>', ' ', text)
    text = html.unescape(text)
    # 이중 인코딩된 엔티티(&#039; 등) 정리
    for _ in range(2):
        if '&#' not in text and '&amp;' not in text:
            break
        text = html.unescape(text)
    text = text.replace('\u00a0', ' ')
    return re.sub(r'\s+', ' ', text).strip()


KST = datetime.timezone(datetime.timedelta(hours=9))


def feed_clock_offset(items):
    """국내 일부 매체는 KST 벽시계 시각을 +0000/GMT로 내보낸다.
    피드 항목 대부분이 '미래'로 읽히면 그 피드 전체를 9시간 앞당겨 보정한다."""
    now = datetime.datetime.now(datetime.timezone.utc)
    aheads = []
    for it in items[:15]:
        dt = parse_pub_date(it)
        if dt is None:
            continue
        aheads.append((dt.astimezone(datetime.timezone.utc) - now).total_seconds() / 3600)
    if len(aheads) < 3:
        return 0
    aheads.sort()
    median = aheads[len(aheads) // 2]
    return 9 if median > 1 else 0


def parse_pub_date(item):
    """pubDate(RFC822) 또는 dc:date(ISO8601) → aware datetime(UTC). 없으면 None."""
    candidates = []
    node = item.find('pubDate')
    if node is not None and (node.text or '').strip():
        candidates.append(node.text.strip())
    node = item.find(DC_DATE)
    if node is not None and (node.text or '').strip():
        candidates.append(node.text.strip())

    for raw in candidates:
        # '+09:00' 처럼 콜론이 들어간 오프셋은 RFC822 파서가 놓치므로 보정한다.
        raw = re.sub(r'([+-]\d{2}):(\d{2})\s*$', r'\1\2', raw.strip())
        try:
            dt = parsedate_to_datetime(raw)
            if dt is not None:
                return dt if dt.tzinfo else dt.replace(tzinfo=datetime.timezone.utc)
        except Exception:
            pass
        try:
            dt = datetime.datetime.fromisoformat(raw.replace('Z', '+00:00'))
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=KST)
            return dt
        except Exception:
            pass
    return None


def format_relative_time(dt):
    if dt is None:
        return '최신 뉴스'
    now = datetime.datetime.now(datetime.timezone.utc)
    seconds = (now - dt.astimezone(datetime.timezone.utc)).total_seconds()
    if seconds < 60:
        return '방금 전'
    if seconds < 3600:
        return f'{max(1, int(seconds // 60))}분 전'
    if seconds < 86400:
        return f'{int(seconds // 3600)}시간 전'
    return f'{int(seconds // 86400)}일 전'


def normalize_title(title):
    return re.sub(r'[^0-9A-Za-z가-힣]', '', title).lower()


TRACKING_PARAM = re.compile(
    r'^(utm_[a-z]+|plink|cooper|ref|referrer|fbclid|gclid|spm|from|source)$', re.I)


def normalize_link(link):
    """추적용 파라미터만 제거해 기사 식별자(news_id 등)는 남긴다."""
    link = (link or '').strip()
    base, _, query = link.partition('?')
    if query:
        kept = [p for p in query.split('&')
                if p and not TRACKING_PARAM.match(p.split('=')[0])]
        if kept:
            base = base + '?' + '&'.join(sorted(kept))
    base = base.split('#')[0]
    return base.rstrip('/')


def fetch_feed(url, referer):
    """재시도와 브라우저 헤더를 갖춘 RSS 요청. 실패하면 예외를 올린다."""
    headers = {
        'User-Agent': BROWSER_UA,
        'Accept': ACCEPT,
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
    }
    if referer:
        headers['Referer'] = referer

    last_error = None
    for attempt in range(1, FETCH_ATTEMPTS + 1):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=FETCH_TIMEOUT) as res:
                return res.read()
        except urllib.error.HTTPError as e:
            last_error = e
            if e.code in (403, 404, 410):
                # 재시도해도 결과가 같을 가능성이 높은 응답
                break
        except Exception as e:  # 타임아웃·연결 오류 등은 재시도
            last_error = e
        if attempt < FETCH_ATTEMPTS:
            time.sleep(1.5 * attempt)
    raise last_error if last_error else IOError('unknown fetch error')


def extract_image(item, raw_desc):
    img = ''
    encl = item.find('enclosure')
    if encl is not None and 'image' in (encl.attrib.get('type') or ''):
        img = encl.attrib.get('url') or ''
    if not img and raw_desc:
        m = re.search(r'src=["\'](https?://[^"\']+?\.(?:jpg|jpeg|png|webp))', raw_desc, re.I)
        if m:
            img = m.group(1)
    if not img:
        m = re.search(r'https?://[^\s"\'<>]+?\.(?:jpg|jpeg|png|webp)', raw_desc or '')
        if m:
            img = m.group(0)
    return img


def run():
    now_kst = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9)))
    print(f'Starting live news pull at {now_kst.isoformat()}...')

    seen_titles = set()
    seen_links = set()
    img_counter = {}
    collected = {c: [] for c in CATEGORY_ORDER}
    stats = []

    for url, publisher, cat_key, cat_name, sub_cat, limit, referer in FEEDS:
        try:
            raw = fetch_feed(url, referer)
            root = ET.fromstring(raw)
        except Exception as e:
            print(f'Warning: failed to fetch {publisher} ({url}): {e}')
            stats.append((publisher, cat_key, 0, f'FAIL {type(e).__name__}'))
            continue

        items = root.findall('.//item')
        offset_hours = feed_clock_offset(items)
        if offset_hours:
            print(f'Info: {publisher} ({cat_key}) 피드를 표준시 기준으로 보정합니다 (-{offset_hours}h)')

        feed_count = 0
        for item in items:
            if feed_count >= limit:
                break
            title = clean_html(item.find('title').text if item.find('title') is not None else '')
            if not title or len(title) < 5:
                continue

            link = (item.find('link').text or '').strip() if item.find('link') is not None else ''
            if not link.startswith('http'):
                continue

            key_title = normalize_title(title)
            key_link = normalize_link(link)
            if key_title in seen_titles or (key_link and key_link in seen_links):
                continue

            pub_dt = parse_pub_date(item)
            if pub_dt is None:
                # 발행 시각이 없는 기사는 최신성 판단이 불가능하므로 제외한다.
                continue
            if offset_hours:
                pub_dt = pub_dt.astimezone(datetime.timezone.utc) - datetime.timedelta(hours=offset_hours)
            else:
                # 한 피드 안에서 일부 항목만 KST 시각을 +0000으로 표기하는 경우를 보정한다.
                now_utc = datetime.datetime.now(datetime.timezone.utc)
                if (pub_dt.astimezone(datetime.timezone.utc) - now_utc) > datetime.timedelta(hours=3):
                    pub_dt = pub_dt.astimezone(datetime.timezone.utc) - datetime.timedelta(hours=9)

            raw_desc = item.find('description').text if item.find('description') is not None else ''
            desc = clean_html(raw_desc)

            img = extract_image(item, raw_desc)
            if not img:
                fallbacks = FALLBACK_IMAGES.get(cat_key, FALLBACK_IMAGES['headlines'])
                idx = img_counter.get(cat_key, 0) % len(fallbacks)
                img = fallbacks[idx]
                img_counter[cat_key] = img_counter.get(cat_key, 0) + 1

            summary = desc if desc else title
            if len(summary) > 180:
                summary = summary[:180] + '...'

            body_paras = []
            if desc and len(desc) > 80:
                parts = [p.strip() for p in re.split(r'(?<=[.!?])\s+', desc) if p.strip()]
                chunk = []
                for p in parts:
                    chunk.append(p)
                    if len(' '.join(chunk)) > 100:
                        body_paras.append(' '.join(chunk))
                        chunk = []
                if chunk:
                    body_paras.append(' '.join(chunk))
            if not body_paras:
                body_paras = [
                    summary,
                    f'본 기사는 {publisher}에서 실시간으로 보도된 공식 기사입니다. 세부적인 현장 보도와 전체 내용은 원문 기사 바로가기를 통해 확인하실 수 있습니다.'
                ]

            seen_titles.add(key_title)
            if key_link:
                seen_links.add(key_link)

            collected[cat_key].append({
                'category': cat_key,
                'categoryName': cat_name,
                'subCategory': sub_cat,
                'title': title,
                'publisher': publisher,
                'time': format_relative_time(pub_dt),
                'pubDate': format_datetime(pub_dt),
                'pubDateISO': pub_dt.isoformat(),
                'image': img,
                'caption': f'{publisher} 실시간 보도 사진',
                'isBreaking': False,
                'summary': summary,
                'body': body_paras,
                'link': link,
                'relatedMedia': [],
            })
            feed_count += 1

        stats.append((publisher, cat_key, feed_count, 'OK'))

    articles = []
    for cat_key in CATEGORY_ORDER:
        bucket = collected[cat_key]
        bucket.sort(key=lambda a: a['pubDateISO'], reverse=True)
        bucket = bucket[:CATEGORY_LIMITS.get(cat_key, 20)]
        for i, art in enumerate(bucket):
            if cat_key == 'headlines' and i < 3:
                art['isBreaking'] = True
        articles.extend(bucket)

    for idx, art in enumerate(articles):
        art['id'] = f'flux-live-{idx + 1}'

    # 여러 매체가 같은 단어로 다룬 기사 묶음
    for art in articles:
        words = [w for w in re.findall(r'[가-힣A-Za-z0-9]{2,}', art['title'])
                 if w not in ('속보', '종합', '단독', '오늘', '내일', '사진', '영상')]
        if not words:
            continue
        key_word = words[0]
        related = []
        for other in articles:
            if other['id'] != art['id'] and other['publisher'] != art['publisher'] and key_word in other['title']:
                related.append({'pub': other['publisher'], 'title': other['title'], 'link': other.get('link', '')})
                if len(related) >= 3:
                    break
        art['relatedMedia'] = related

    for art in articles:
        art.pop('pubDateISO', None)

    payload = {
        'updatedAt': now_kst.isoformat(),
        'updatedAtDisplay': now_kst.strftime('%m월 %d일 %H:%M KST'),
        'count': len(articles),
        'articles': articles,
    }

    with open('news-data.json', 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print('\n--- 수집 현황 ---')
    for publisher, cat_key, n, state in stats:
        print(f'{publisher:12s} {cat_key:14s} {n:3d}건 {state}')
    print('--- 카테고리별 ---')
    for cat_key in CATEGORY_ORDER:
        print(f'{cat_key:14s} {sum(1 for a in articles if a["category"] == cat_key):3d}건')
    print(f'Successfully generated news-data.json with {len(articles)} real live articles!')


if __name__ == '__main__':
    run()
