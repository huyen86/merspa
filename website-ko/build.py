#!/usr/bin/env python3
"""Tạo trang tiếng Hàn của Mer Spa (index.html).
Sửa giá, tỷ giá hoặc nội dung ở phần DỮ LIỆU bên dưới rồi chạy:  python3 build.py
"""
import html, json, pathlib

SITE = "https://merspaphuquoc.com"
IMG = SITE + "/images/"
KAKAO = "https://pf.kakao.com/_jxnBVn/chat"
FRESHA = "https://www.fresha.com/a/mer-spa-phu-quoc-phu-quoc-th2-09-grand-world-ganh-dau-zzwms6t8"
NAVER = "https://travel.naver.com/overseas/8536639281/poi/review/naver"
GOOGLE_REVIEW = "https://g.page/r/CRHgwkYLYl4qEBM/review"
GOOGLE_MAP = "https://www.google.com/maps/search/?api=1&query=Mer%20Spa%20Phu%20Quoc&query_place_id=ChIJrdeRavwfCDEREeDCRgtiXio"
TRIP = "https://www.tripadvisor.com/Attraction_Review-g12666019-d29026420-Reviews-Mer_Spa_Phu_Quoc-Ganh_Dau_Phu_Quoc_Island_Kien_Giang_Province.html"

# ---------------- DỮ LIỆU ----------------
KRW_PER_VND = 0.056          # tỷ giá tham khảo (1만 동 ≈ 560원), cập nhật khi cần
RATE_NOTE = "원화는 참고용입니다 (1만 동 ≈ 560원, 2026년 12월 기준). 결제는 베트남 동(VND)으로 합니다."

MENU = [
    ("스파 패키지", "Spa packages", [
        ("메르 시그니처 세레니티 패키지", "Mer Signature Serenity", [(150, 1250000)], "가장 인기 있는 풀코스"),
        ("딥 웜스 핫스톤 패키지", "Mer Deep Warmth", [(130, 1180000)], ""),
        ("밸런스 플로우 (타이 + 아로마)", "Mer Balance Flow", [(130, 1150000)], ""),
        ("미니 리추얼 (헤드·발·헤어)", "Mer Mini Ritual", [(100, 890000)], ""),
    ]),
    ("전신 마사지", "Body massage", [
        ("시그니처 3-in-1 (타이·아로마·핫스톤)", "Mer Signature 3-in-1", [(90, 900000), (120, 1080000), (150, 1330000)], ""),
        ("아로마 오일 전신 마사지", "Aromatherapy", [(60, 590000), (90, 790000), (120, 940000), (150, 1090000)], ""),
        ("타이 마사지", "Thai Traditional", [(60, 700000), (90, 950000), (120, 1120000), (150, 1300000)], ""),
        ("타이거밤 마사지 (목·어깨·등)", "Tiger Balm", [(60, 590000), (90, 790000), (120, 940000), (150, 1090000)], ""),
        ("알로에 베라 쿨링 마사지 (햇볕 화상 진정)", "Aloe Vera", [(60, 590000), (90, 770000), (120, 890000)], ""),
        ("임산부 마사지", "Prenatal", [(60, 640000), (90, 850000), (120, 1020000)], "가족"),
        ("키즈 마사지 (3–8세)", "Children's massage", [(60, 410000), (90, 660000), (120, 810000)], "가족"),
    ]),
    ("발 케어", "Foot care", [
        ("발 마사지 + 허브 족욕", "Foot Massage", [(30, 300000), (60, 540000), (90, 720000), (120, 870000)], ""),
        ("허브 발뒤꿈치 각질 케어", "Heel Scrub", [(30, 300000)], ""),
        ("핫스톤 발 반사 마사지", "Hot Stone Foot", [(60, 550000), (90, 730000), (120, 880000)], ""),
    ]),
    ("헤드스파", "Head spa", [
        ("허브 샴푸 & 드라이", "Basic Hair Wash", [(30, 290000)], ""),
        ("베트남식 헤드스파 + 얼굴 마사지", "Herbal Hair Wash & Facial", [(45, 390000)], ""),
        ("디럭스 헤드스파 (두피 스케일링·괄사)", "Herbal Scalp Ritual", [(75, 590000)], ""),
    ]),
]

BLOGS = [  # 네이버 블로그 최신 후기 (제목·작성자·날짜만 표시, 원문은 네이버에서)
    ("11.28", "노을트립", "푸꾸옥 마사지·스파, 묵는 동네와 코스 길이로 고르기"),
    ("11.18", "OTTINA", "그랜드월드에서 4살 아이와 받은 가족 마사지 후기"),
    ("11.16", "유진서", "그랜드월드 여행 후 핫스톤 마사지로 피로풀기"),
    ("11.14", "써니", "푸꾸옥 그랜드월드 마사지 아이와 함께 편하게 힐링한 후기"),
    ("11.12", "호야", "빈펄 사파리 다녀온 후 힐링 코스"),
    ("10.16", "제니츄", "푸꾸옥 북부 마사지 메르스파 아로마 2인 후기"),
]

FAQ = [
    ("어디에 있나요?", "그랜드월드 안 TH2-09 (Thuong Hai 2 거리)에 있습니다. 구글 지도에서 \"Mer Spa Phu Quoc\"을 검색하세요."),
    ("픽업이 되나요?", "그랜드월드·빈펄·바이다이 등 북부 8km 이내 호텔은 무료 픽업·샌딩입니다. 공항·남부는 카카오톡으로 문의해 주세요."),
    ("아이와 함께 가도 되나요?", "네. 가족룸이 있고 3–8세 키즈 마사지(60/90/120분)를 운영합니다. 부모님과 같은 방에서 받을 수 있어요."),
    ("임신 중에도 받을 수 있나요?", "임산부 전용 마사지 코스가 있습니다. 예약하실 때 임신 중이라고 알려주세요."),
    ("체크아웃 후 공항 가기 전에 들러도 되나요?", "샤워실과 짐 보관이 무료입니다. 비행 전 씻고 쉬어 가세요."),
    ("예약은 어떻게 하나요?", "카카오톡 채널(ID: Merspa)로 날짜·시간·인원·원하는 코스를 보내주세요. 저녁 시간대는 미리 예약하시면 원하는 시간에 받으실 수 있어요."),
    ("결제는 무엇으로 하나요?", "베트남 동(VND) 기준입니다. 원화·달러 금액은 참고용입니다."),
]
# ------------------------------------------

e = html.escape
def krw(v): return f"{round(v * KRW_PER_VND / 100) * 100:,}원"
def vnd(v): return f"{v:,} VND"

def menu_html():
    out = []
    for title, sub, items in MENU:
        rows = []
        for ko, en, prices, tag in items:
            price_cells = "".join(
                f'<li><span class="min">{m}분</span><span class="vnd">{vnd(p)}</span><span class="krw">≈ {krw(p)}</span></li>' for m, p in prices)
            badge = f'<span class="badge">{e(tag)}</span>' if tag else ""
            rows.append(f'<article class="item"><h4>{e(ko)} {badge}</h4><p class="en">{e(en)}</p><ul class="prices">{price_cells}</ul></article>')
        out.append(f'<div class="cat"><h3>{e(title)} <small>{e(sub)}</small></h3>{"".join(rows)}</div>')
    return "".join(out)

def blogs_html():
    return "".join(f'<li><a href="{NAVER}" target="_blank" rel="noopener"><span class="date">{d}</span><span class="t">{e(t)}</span><span class="by">{e(b)}</span></a></li>' for d, b, t in BLOGS)

def faq_html():
    return "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in FAQ)

jsonld = {
    "@context": "https://schema.org", "@type": ["DaySpa", "HealthAndBeautyBusiness"], "@id": SITE + "/#spa",
    "name": "Mer Spa Phu Quoc", "alternateName": ["메르 스파", "메르스파 푸꾸옥", "Mer Spa Grand World"],
    "description": "푸꾸옥 그랜드월드의 가족 마사지 스파. 키즈 마사지(3–8세), 임산부 마사지, 아로마·타이·핫스톤, 베트남식 헤드스파. 매일 10:00–23:00, 북부 8km 무료 픽업.",
    "url": SITE + "/ko/", "inLanguage": "ko", "telephone": "+84384764198",
    "image": [IMG + "hero-lounge.webp", IMG + "storefront.webp"], "logo": SITE + "/icon-512.png",
    "address": {"@type": "PostalAddress", "streetAddress": "TH2-09 Grand World, Thuong Hai 2 Street", "addressLocality": "Ganh Dau, Phu Quoc", "addressRegion": "Kien Giang", "postalCode": "92500", "addressCountry": "VN"},
    "geo": {"@type": "GeoCoordinates", "latitude": 10.3256386, "longitude": 103.8604946},
    "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "opens": "10:00", "closes": "23:00"}],
    "priceRange": "290,000–1,330,000 VND", "currenciesAccepted": "VND",
    "sameAs": ["https://www.instagram.com/merspaphuquoc/", "https://www.facebook.com/merspaphuquoc/", TRIP, KAKAO, NAVER],
}
breadcrumb = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Mer Spa", "item": SITE + "/"},
    {"@type": "ListItem", "position": 2, "name": "한국어", "item": SITE + "/ko/"}]}

TITLE = "푸꾸옥 그랜드월드 가족 마사지 · 메르 스파 (Mer Spa Phu Quoc)"
DESC = "푸꾸옥 그랜드월드 메르 스파. 키즈 마사지(3–8세)·임산부 마사지·가족룸, 아로마·타이·핫스톤, 베트남식 헤드스파. 구글 ★4.9(1,200+)·네이버 ★5.0, 매일 10:00–23:00, 북부 8km 무료 픽업, 카카오톡 예약."

page = f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#131f33">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{SITE}/ko/">
<link rel="alternate" hreflang="en" href="{SITE}/">
<link rel="alternate" hreflang="ko" href="{SITE}/ko/">
<link rel="alternate" hreflang="x-default" href="{SITE}/">
<link rel="icon" type="image/png" sizes="32x32" href="{SITE}/icon-32.png">
<link rel="apple-touch-icon" href="{SITE}/icon-180.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mer Spa Phu Quoc">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="{SITE}/ko/">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{IMG}og-mer-spa.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>
<script type="application/ld+json">{json.dumps(breadcrumb, ensure_ascii=False)}</script>
<style>
:root{{--navy:#131f33;--navy2:#1d2c45;--cream:#f6f1ea;--paper:#fffdf9;--gold:#c9a46a;--ink:#1d2433;--mut:#6b7280;--kakao:#fee500;--line:#e7dfd3}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth;scroll-padding-top:120px}}
body{{margin:0;font:16px/1.7 "Noto Sans KR",system-ui,sans-serif;color:var(--ink);background:var(--paper);word-break:keep-all}}
a{{color:inherit}}img{{max-width:100%;display:block}}
.wrap{{max-width:1160px;margin:0 auto;padding:0 20px}}
.serif{{font-family:Fraunces,"Noto Sans KR",serif;font-weight:400}}
.promo{{background:var(--gold);color:var(--navy);text-align:center;font-size:14px;font-weight:500;padding:8px 12px}}
header{{position:sticky;top:0;z-index:20;background:rgba(19,31,51,.96);backdrop-filter:blur(8px);color:#fff}}
.nav{{display:flex;align-items:center;gap:20px;height:68px}}
.nav img{{height:30px;width:auto;filter:brightness(0) invert(1)}}
.nav nav{{display:flex;gap:22px;margin-left:auto;font-size:15px}}.nav nav a{{text-decoration:none;opacity:.85}}.nav nav a:hover{{opacity:1}}
.lang{{display:flex;gap:6px;font-size:13px}}.lang a{{text-decoration:none;padding:3px 8px;border:1px solid rgba(255,255,255,.3);border-radius:99px}}.lang a[aria-current]{{background:#fff;color:var(--navy)}}
.btn{{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:99px;font-weight:700;text-decoration:none;font-size:15px;white-space:nowrap}}
.btn-kakao{{background:var(--kakao);color:#191600}}.btn-line{{border:1.5px solid currentColor}}
.hero{{position:relative;color:#fff;min-height:620px;display:flex;align-items:flex-end;background:var(--navy)}}
.hero>img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}}
.hero::after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,31,51,.1),rgba(19,31,51,.85))}}
.hero .wrap{{width:100%;position:relative;z-index:1;padding-top:80px;padding-bottom:64px}}
.hero h1{{font-size:15px;font-weight:500;letter-spacing:.04em;color:var(--gold);margin:0 0 14px}}
.hero .display{{font-size:clamp(34px,5.4vw,60px);line-height:1.2;margin:0 0 18px;font-weight:700}}
.hero .lead{{font-size:18px;max-width:640px;opacity:.92;margin:0 0 28px}}
.hero .ctas{{display:flex;gap:12px;flex-wrap:wrap}}
.stats{{display:flex;flex-wrap:wrap;gap:10px 24px;margin-top:30px;font-size:14px;opacity:.9}}.stats b{{color:var(--gold)}}
section{{padding:72px 0}}h2{{font-size:clamp(26px,3.4vw,36px);line-height:1.3;margin:0 0 10px}}
.kicker{{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:8px}}
.sub{{color:var(--mut);max-width:680px;margin:0 0 34px}}
.family{{background:var(--cream)}}
.fam-grid{{display:grid;grid-template-columns:1.1fr 1fr;gap:40px;align-items:center}}
.fam-grid img{{border-radius:18px;aspect-ratio:4/3;object-fit:cover;width:100%}}
.fam-list{{list-style:none;padding:0;margin:0;display:grid;gap:14px}}
.fam-list li{{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 18px}}.fam-list b{{display:block;font-size:17px}}
.reasons{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}}
.reason{{border:1px solid var(--line);border-radius:16px;padding:22px;background:#fff}}.reason b{{display:block;font-size:17px;margin-bottom:6px}}.reason p{{margin:0;color:var(--mut);font-size:15px}}
.gallery{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}}
.gallery figure{{margin:0}}.gallery img{{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px}}.gallery figcaption{{font-size:13px;color:var(--mut);margin-top:6px}}
.menu{{background:var(--navy);color:#fff}}.menu .sub{{color:#c9cfdb}}
.menu-grid{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 40px}}
.cat h3{{font-size:20px;border-bottom:1px solid rgba(255,255,255,.2);padding-bottom:10px;margin:10px 0 6px}}.cat h3 small{{font-weight:400;opacity:.6;font-size:13px;margin-left:6px}}
.item{{padding:14px 0;border-bottom:1px dashed rgba(255,255,255,.15)}}.item h4{{margin:0;font-size:16px}}.item .en{{margin:0;font-size:13px;opacity:.6}}
.badge{{font-size:11px;background:var(--gold);color:var(--navy);border-radius:99px;padding:1px 8px;margin-left:4px;vertical-align:2px}}
.prices{{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:4px}}
.prices li{{display:grid;grid-template-columns:52px 1fr auto;gap:10px;font-size:15px}}.prices .min{{opacity:.7}}.prices .krw{{color:var(--gold);font-weight:500}}
.note{{font-size:13px;opacity:.75;margin-top:26px}}
.offers{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
.offer{{border-radius:16px;padding:24px;background:var(--cream)}}.offer b{{font-size:20px;display:block;margin-bottom:6px}}.offer p{{margin:0;color:var(--mut)}}
.rv-stats{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:34px}}
.rv{{border:1px solid var(--line);border-radius:16px;padding:22px;text-decoration:none;display:block;background:#fff}}.rv:hover{{border-color:var(--gold)}}
.rv .src{{font-size:13px;color:var(--mut);font-weight:700;letter-spacing:.06em}}.rv .score{{font-size:38px;font-family:Fraunces,serif;line-height:1.2}}.rv .cnt{{color:var(--mut);font-size:14px}}
.blogs{{list-style:none;padding:0;margin:0;display:grid;gap:8px}}
.blogs a{{display:grid;grid-template-columns:56px 1fr auto;gap:14px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;text-decoration:none;background:#fff}}.blogs a:hover{{border-color:var(--gold)}}
.blogs .date{{color:var(--gold);font-weight:700}}.blogs .by{{color:var(--mut);font-size:14px}}
.leave{{margin-top:22px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}}
.faq details{{border-bottom:1px solid var(--line);padding:16px 0}}.faq summary{{cursor:pointer;font-weight:700;font-size:17px}}.faq p{{margin:10px 0 0;color:var(--mut)}}
.visit-grid{{display:grid;grid-template-columns:1fr 1.2fr;gap:30px}}.visit iframe{{width:100%;height:360px;border:0;border-radius:16px}}
.info dt{{font-weight:700;margin-top:14px}}.info dd{{margin:2px 0 0;color:var(--mut)}}
footer{{background:var(--navy);color:#c9cfdb;padding:48px 0;font-size:14px}}footer .row{{display:flex;flex-wrap:wrap;gap:12px 28px}}footer a{{color:#fff}}
.fab{{position:fixed;right:18px;bottom:18px;z-index:30;box-shadow:0 8px 24px rgba(0,0,0,.25)}}
@media (max-width:860px){{.nav nav{{display:none}}.fam-grid,.visit-grid,.menu-grid{{grid-template-columns:1fr}}.reasons,.rv-stats{{grid-template-columns:1fr 1fr}}.gallery{{grid-template-columns:1fr 1fr}}.offers{{grid-template-columns:1fr}}.hero{{min-height:560px}}}}
@media (max-width:520px){{.reasons,.rv-stats{{grid-template-columns:1fr}}.nav .btn{{display:none}}.blogs a{{grid-template-columns:48px 1fr}}.blogs .by{{grid-column:2}}.prices li{{grid-template-columns:46px 1fr}}.prices .krw{{grid-column:2}}}}
</style>
</head>
<body>
<div class="promo">해피아워 매일 10:00–14:00 · 발·전신 마사지·네일·샴푸 20% 할인 (다른 할인과 중복 불가)</div>
<header><div class="wrap nav">
  <a href="{SITE}/ko/" aria-label="메르 스파 홈"><img src="{IMG}mer-spa-logo.png" alt="메르 스파 로고" width="142" height="30"></a>
  <nav aria-label="주요 메뉴"><a href="#family">가족 마사지</a><a href="#menu">메뉴·가격</a><a href="#reviews">후기</a><a href="#faq">자주 묻는 질문</a><a href="#visit">오시는 길</a></nav>
  <div class="lang"><a href="{SITE}/" hreflang="en" lang="en">EN</a><a href="{SITE}/ko/" aria-current="page">한국어</a></div>
  <a class="btn btn-kakao" href="{KAKAO}" target="_blank" rel="noopener">카카오톡 예약</a>
</div></header>

<main>
<section class="hero" aria-labelledby="h1">
  <img src="{IMG}hero-lounge.webp" alt="메르 스파 라운지 – 따뜻한 조명의 휴식 공간" fetchpriority="high">
  <div class="wrap">
    <h1 id="h1">푸꾸옥 그랜드월드 마사지 · 메르 스파 (Mer Spa)</h1>
    <p class="display">아이와 함께,<br>임산부도 편안하게.</p>
    <p class="lead">가족룸·커플룸, 3–8세 키즈 마사지, 임산부 마사지까지. 빈펄 사파리·빈원더스·그랜드월드를 걸은 하루의 피로를 온 가족이 함께 풀어 가세요.</p>
    <div class="ctas"><a class="btn btn-kakao" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 예약하기</a><a class="btn btn-line" href="{FRESHA}" target="_blank" rel="noopener">온라인 예약</a></div>
    <div class="stats"><span><b>★ 4.9</b> 구글 리뷰 1,200+</span><span><b>★ 5.0</b> 네이버 리뷰 91 · 블로그 59</span><span>매일 10:00–23:00</span><span>북부 8km 무료 픽업</span></div>
  </div>
</section>

<section class="family" id="family"><div class="wrap fam-grid">
  <div>
    <div class="kicker">Family spa</div>
    <h2>온 가족이 한 방에서, 각자에게 맞는 마사지</h2>
    <p class="sub">네이버 블로그 후기의 절반 가까이가 아이와 함께한 가족 여행 이야기입니다.</p>
    <ul class="fam-list">
      <li><b>키즈 마사지 (3–8세)</b>60분 410,000 VND (≈ {krw(410000)})부터. 3–8세 어린이 전용 코스입니다.</li>
      <li><b>임산부 마사지</b>60분 640,000 VND (≈ {krw(640000)})부터. 임산부 전용 코스입니다.</li>
      <li><b>가족룸 · 커플룸</b>부모님과 아이가 같은 방에서 받을 수 있는 프라이빗 룸.</li>
    </ul>
  </div>
  <img src="{IMG}room-curtains.webp" alt="커튼으로 나뉜 프라이빗 가족 마사지 룸" loading="lazy" onerror="this.onerror=null;this.src='{IMG}hero-lounge.webp'">
</div></section>

<section><div class="wrap">
  <div class="kicker">Why Mer Spa</div>
  <h2>메르 스파를 선택하는 이유</h2>
  <div class="reasons" style="margin-top:28px">
    <div class="reason"><b>북부 8km 무료 픽업</b><p>그랜드월드·빈펄·바이다이 호텔에서 무료로 모시고, 다시 모셔다 드립니다.</p></div>
    <div class="reason"><b>카카오톡 간편 예약</b><p>날짜·시간·인원만 보내주세요. 빠르게 답변드립니다.</p></div>
    <div class="reason"><b>샤워실 · 짐 보관</b><p>체크아웃 후 공항 가기 전에도 씻고 쉬어 갈 수 있어요.</p></div>
    <div class="reason"><b>웰컴 드링크 · 차</b><p>모든 코스에 웰컴 드링크와 차가 포함됩니다.</p></div>
    <div class="reason"><b>매일 10:00–23:00</b><p>그랜드월드 분수쇼·공연 후 늦은 밤에도 이용 가능합니다.</p></div>
    <div class="reason"><b>헤드스파 · 네일</b><p>베트남식 허브 헤드스파와 젤네일까지 한 곳에서.</p></div>
  </div>
</div></section>

<section style="padding-top:0"><div class="wrap">
  <div class="gallery">
    <figure><img src="{IMG}storefront.webp" alt="그랜드월드 TH2-09 메르 스파 입구" loading="lazy"><figcaption>그랜드월드 TH2-09 입구</figcaption></figure>
    <figure><img src="{IMG}room-bright.webp" alt="밝고 깨끗한 마사지 룸" loading="lazy" onerror="this.onerror=null;this.src='{IMG}hero-lounge.webp'"><figcaption>마사지 룸</figcaption></figure>
    <figure><img src="{IMG}hairwash-lounge.webp" alt="베트남식 헤드스파 샴푸 베드" loading="lazy"><figcaption>헤드스파</figcaption></figure>
    <figure><img src="{IMG}foot-soak.webp" alt="허브 족욕 준비" loading="lazy"><figcaption>허브 족욕</figcaption></figure>
  </div>
</div></section>

<section class="menu" id="menu"><div class="wrap">
  <div class="kicker">2027 Menu</div>
  <h2>메뉴 · 가격</h2>
  <p class="sub">1인 기준 가격입니다. 웰컴 드링크와 차가 포함됩니다.</p>
  <div class="menu-grid">{menu_html()}</div>
  <p class="note">{RATE_NOTE} 네일(Mer Nail): 젤네일·매니큐어·페디큐어·네일아트 300,000 VND (≈ {krw(300000)})부터.</p>
</div></section>

<section><div class="wrap">
  <div class="kicker">Offers</div>
  <h2>할인 혜택</h2>
  <div class="offers" style="margin-top:24px">
    <div class="offer"><b>해피아워 20% 할인</b><p>매일 10:00–14:00, 발·전신 마사지·네일·샴푸. 다른 할인과 중복되지 않습니다.</p></div>
    <div class="offer"><b>리뷰 작성 시 다음 방문 10% 할인</b><p>구글과 트립어드바이저 두 곳에 남기시면 최대 20%.</p></div>
  </div>
</div></section>

<section class="family" id="reviews"><div class="wrap">
  <div class="kicker">Reviews</div>
  <h2>먼저 다녀간 분들의 후기</h2>
  <div class="rv-stats" style="margin-top:24px">
    <a class="rv" href="{GOOGLE_MAP}" target="_blank" rel="noopener"><div class="src">GOOGLE</div><div class="score">4.9</div><div class="cnt">리뷰 1,200+ · 구글 지도에서 보기</div></a>
    <a class="rv" href="{NAVER}" target="_blank" rel="noopener"><div class="src">NAVER</div><div class="score">5.0</div><div class="cnt">리뷰 91 · 블로그 후기 59 · 네이버에서 보기</div></a>
    <a class="rv" href="{TRIP}" target="_blank" rel="noopener"><div class="src">TRIPADVISOR</div><div class="score">4.9</div><div class="cnt">여행자 후기와 사진 보기</div></a>
  </div>
  <h3 style="margin:0 0 12px">최근 네이버 블로그 후기</h3>
  <ul class="blogs">{blogs_html()}</ul>
  <div class="leave"><span>다녀가셨나요? 후기를 남겨주시면 다음 방문 10% 할인해 드립니다.</span><a class="btn btn-line" href="{GOOGLE_REVIEW}" target="_blank" rel="noopener">구글 리뷰 쓰기</a><a class="btn btn-line" href="{TRIP}" target="_blank" rel="noopener">트립어드바이저 리뷰 쓰기</a></div>
</div></section>

<section class="faq" id="faq"><div class="wrap" style="max-width:820px">
  <div class="kicker">FAQ</div>
  <h2>자주 묻는 질문</h2>
  {faq_html()}
</div></section>

<section class="visit" id="visit" style="padding-top:0"><div class="wrap visit-grid">
  <div>
    <div class="kicker">Visit</div>
    <h2>오시는 길</h2>
    <dl class="info">
      <dt>주소</dt><dd>TH2-09 Grand World, Thuong Hai 2 Street, Ganh Dau, Phu Quoc</dd>
      <dt>영업시간</dt><dd>매일 10:00–23:00</dd>
      <dt>예약</dt><dd>카카오톡 ID: Merspa · 전화 +84 384 764 198</dd>
    </dl>
    <p style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-kakao" href="{KAKAO}" target="_blank" rel="noopener">카카오톡 예약</a><a class="btn btn-line" href="{GOOGLE_MAP}" target="_blank" rel="noopener">구글 지도 길찾기</a></p>
  </div>
  <iframe title="메르 스파 위치 지도" loading="lazy" src="https://maps.google.com/maps?q=Mer%20Spa%20Phu%20Quoc%20Grand%20World&output=embed"></iframe>
</div></section>
</main>

<footer><div class="wrap">
  <p style="color:#fff;font-size:18px;margin:0 0 8px">메르 스파 푸꾸옥 · 고요함 · 상쾌함 · 균형</p>
  <p style="margin:0 0 18px">그랜드월드 안의 데이 스파 & 네일 스튜디오</p>
  <div class="row">
    <a href="{KAKAO}" target="_blank" rel="noopener">카카오톡 채널</a>
    <a href="tel:+84384764198">전화 +84 384 764 198</a>
    <a href="https://wa.me/84384764198" target="_blank" rel="noopener">WhatsApp</a>
    <a href="https://zalo.me/0384764198" target="_blank" rel="noopener">Zalo</a>
    <a href="https://www.instagram.com/merspaphuquoc/" target="_blank" rel="noopener">인스타그램</a>
    <a href="https://www.facebook.com/merspaphuquoc/" target="_blank" rel="noopener">페이스북</a>
    <a href="{SITE}/" hreflang="en" lang="en">English</a>
  </div>
</div></footer>

<a class="btn btn-kakao fab" href="{KAKAO}" target="_blank" rel="noopener" aria-label="카카오톡으로 예약하기">카카오톡 예약</a>
</body>
</html>
"""
pathlib.Path(__file__).with_name("index.html").write_text(page, encoding="utf-8")
print("OK", len(page), "bytes")
