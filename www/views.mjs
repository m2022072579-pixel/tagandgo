import { shops, orderCancelReasons } from "./core.mjs";
import { campaignTypes } from "./campaigns.mjs";
import { rankStampBooks, filterBenefits, selectHomeDeals } from "./customer.mjs";
import { autoDealNames, autoDealRewards, autoDealConditions, prepaidTitle, goldenCareMessage } from "./merchant-tools.mjs";

const paths = {
  mark: '<path d="M4 9h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a2 2 0 0 1 0 4h-2M4 22h14M9 3c-2 1-2 3 0 4m4-5c-2 1-2 3 0 4"/>',
  home: '<path d="m3 11 9-7 9 7M6 10v10h12V10m-8 10v-6h4v6"/>',
  map: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v2m0 2v2m0 2v2"/>',
  scan: '<path d="M8 4H4v4m12-4h4v4m0 8v4h-4M4 16v4h4M8 8h3v3H8zm5 0h3v3h-3zm-5 5h3v3H8zm5 0h3v3h-3z"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2z"/>',
  bell: '<path d="M5 16h14l-2-3V9a5 5 0 0 0-10 0v4zm5 3a2 2 0 0 0 4 0"/>',
  arrow: '<path d="M5 12h13m-5-5 5 5-5 5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  bag: '<path d="M5 8h14l1 12H4zm4 2V7a3 3 0 0 1 6 0v3"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>',
  heart: '<path d="M20.8 8.7c0 4.4-8.8 10-8.8 10s-8.8-5.6-8.8-10C3.2 4.4 8.5 3.2 12 7c3.5-3.8 8.8-2.6 8.8 1.7Z"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  pos: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  tag: '<path d="M7 5h8l5 5-9 9-7-7z"/><circle cx="10" cy="9" r="1"/><path d="M17 3a5 5 0 0 1 4 4"/>',
  note: '<path d="M6 4h12v16l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  bread: '<path d="M4.4 13.4c0-3.1 3.4-5.4 7.6-5.4s7.6 2.3 7.6 5.4c0 2.4-3 4-7.6 4s-7.6-1.6-7.6-4Z"/><path d="M8 10.3c.9 1 1.4 2.1 1.5 3.4m2.5-4c.5 1.4.6 2.8.4 4.2m2.9-3.6c-.8 1-1.3 2.1-1.4 3.4"/>',
  bean: '<ellipse cx="12" cy="12" rx="6" ry="8.4" transform="rotate(36 12 12)"/><path d="M8.4 8.2c2.6 2 4.2 5.2 4.6 9.6"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11.5" rx="2.2"/><path d="M2.5 9.2h19M12 9.2v11.3"/><path d="M12 9.1C10.6 6.3 8.8 5.2 7.6 5.7c-1.6.7-1.4 2.9.7 3.4M12 9.1c1.4-2.8 3.2-3.9 4.4-3.4 1.6.7 1.4 2.9-.7 3.4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.9h.01"/>',
};
export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
// 시안용 인라인 일러스트: 아이스 라떼 컵 (원형 배경 위에 얹어 씁니다)
const latteArt = (id = "latte") => `<svg class="art-latte" viewBox="0 0 100 100" role="img" aria-label="아이스 라떼 한 잔" focusable="false">
  <defs>
    <linearGradient id="taggo-${id}-latte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f3411"/><stop offset=".3" stop-color="#a55f2c"/><stop offset=".52" stop-color="#d79f6e"/><stop offset=".74" stop-color="#f2dfc6"/><stop offset="1" stop-color="#fbf4e9"/></linearGradient>
    <clipPath id="taggo-${id}-cup"><path d="M17 25h66l-7.4 65.6a9 9 0 0 1-9 8H33.4a9 9 0 0 1-9-8Z"/></clipPath>
  </defs>
  <ellipse cx="50" cy="97" rx="23" ry="3.4" fill="#0046c7" opacity=".10"/>
  <path d="M68 2 60.5 31" stroke="#0d5ad8" stroke-width="7.5" stroke-linecap="round"/>
  <path d="M68 2 60.5 31" stroke="#ffffff" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>
  <g clip-path="url(#taggo-${id}-cup)">
    <rect x="15" y="24" width="70" height="80" fill="url(#taggo-${id}-latte)"/>
    <rect x="27" y="33" width="14" height="14" rx="4" fill="#ffffff" opacity=".40" transform="rotate(-16 34 40)"/>
    <rect x="50" y="29" width="13" height="13" rx="4" fill="#ffffff" opacity=".32" transform="rotate(18 56 35)"/>
    <rect x="55" y="49" width="12" height="12" rx="3.5" fill="#ffffff" opacity=".22" transform="rotate(8 61 55)"/>
    <path d="M18 78c9 5 15-3 23 1s13 6 19 1 10 0 13 3v17H18Z" fill="#fdf8f0" opacity=".45"/>
    <rect x="22" y="31" width="6" height="60" rx="3" fill="#ffffff" opacity=".28"/>
    <rect x="80" y="31" width="3.5" height="60" rx="1.75" fill="#ffffff" opacity=".16"/>
    <path d="M60.5 23 55 52" stroke="#0d5ad8" stroke-width="7" stroke-linecap="round" opacity=".92"/>
    <path d="M60.5 23 55 52" stroke="#ffffff" stroke-opacity=".3" stroke-width="1.8" stroke-linecap="round"/>
  </g>
  <path d="M17 25h66l-7.4 65.6a9 9 0 0 1-9 8H33.4a9 9 0 0 1-9-8Z" fill="none" stroke="#ffffff" stroke-opacity=".92" stroke-width="2.4"/>
  <ellipse cx="50" cy="25" rx="33" ry="6" fill="#8a4a22"/>
  <ellipse cx="50" cy="25" rx="33" ry="6" fill="none" stroke="#ffffff" stroke-width="2.4"/>
</svg>`;

// 시안용 인라인 일러스트: 파란 NFC 키링
const nfcKeyringArt = (id = "nfc") => `<svg class="art-nfc" viewBox="0 0 132 176" role="img" aria-label="NFC 키링" focusable="false">
  <defs>
    <linearGradient id="taggo-${id}-fob" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#4b8cff"/><stop offset=".42" stop-color="#0a52e0"/><stop offset="1" stop-color="#022f92"/></linearGradient>
    <linearGradient id="taggo-${id}-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7fafd"/><stop offset=".34" stop-color="#a9b4c3"/><stop offset=".62" stop-color="#eef2f8"/><stop offset="1" stop-color="#7d8794"/></linearGradient>
    <radialGradient id="taggo-${id}-glow" cx=".5" cy=".5" r=".5"><stop offset=".42" stop-color="#ffffff" stop-opacity=".20"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="66" cy="80" r="64" fill="url(#taggo-${id}-glow)"/>
  <circle cx="66" cy="30" r="19" fill="none" stroke="url(#taggo-${id}-ring)" stroke-width="8"/>
  <path d="M66 48v12" stroke="#8f99a7" stroke-width="6" stroke-linecap="round"/>
  <path d="M66 56c-21 0-36 12-36 29v62c0 13 16 22 36 22s36-9 36-22V85c0-17-15-29-36-29Z" fill="url(#taggo-${id}-fob)"/>
  <path d="M66 56c-21 0-36 12-36 29v62c0 13 16 22 36 22s36-9 36-22V85c0-17-15-29-36-29Z" fill="none" stroke="#7fb0ff" stroke-opacity=".55" stroke-width="1.6"/>
  <rect x="44" y="82" width="34" height="27" rx="6" fill="#ffffff"/>
  <text x="61" y="102" font-family="Pretendard, system-ui, sans-serif" font-size="19" font-weight="800" fill="#0a52e0" text-anchor="middle">N</text>
  <g fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".95"><path d="M86 89a11 11 0 0 1 0 14"/><path d="M93 84a19 19 0 0 1 0 24"/></g>
  <text x="66" y="138" font-family="Pretendard, system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing=".04em">Tag&amp;Go</text>
</svg>`;

// 시안용 인라인 일러스트: 깔끔한 상승 라인
const sparklineArt = (id = "spark") => `<svg class="gcare-spark" viewBox="0 0 96 44" aria-hidden="true" focusable="false">
  <defs><linearGradient id="taggo-${id}-spark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0046c7" stop-opacity=".24"/><stop offset="1" stop-color="#0046c7" stop-opacity="0"/></linearGradient></defs>
  <path d="M3 35 19 29 33 32 48 21 63 24 78 11 90 4V44H3Z" fill="url(#taggo-${id}-spark)"/>
  <path d="M3 35 19 29 33 32 48 21 63 24 78 11 90 4" fill="none" stroke="#0046c7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="90" cy="4" r="3.1" fill="#0046c7" stroke="#ffffff" stroke-width="1.6"/>
</svg>`;

export const html = value => String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const dateLabel = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" });
const dateTime = new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
export const won = value => value.toLocaleString("ko-KR") + "원";
export const shopById = id => shops.find(shop => shop.id === id);
export const orderLabels = { submitted: "접수 대기", preparing: "제조 중", ready: "픽업 가능", pickedUp: "픽업 완료", cancelled: "취소됨" };
const sourceLabels = { nfc: "키링 적립", qr: "QR 적립", receipt: "사후 적립", pickup: "픽업 적립", campaign: "혜택 구매 적립" };
const deadline = expiry => "D-" + Math.max(0, Math.ceil((expiry - Date.now()) / 86400000));

export const button = (label, action, kind = "", attrs = "") => `<button type="button" class="button ${kind}" data-action="${action}" ${attrs}>${label}</button>`;

// 점주 POS의 현재 구독 플랜. overview.plan 이 없으면(손님 화면 등) Pro로 그립니다.
const planOf = state => state.overview?.plan ?? { tier: "pro", name: "Tag&Go Pro", monthlyFee: 19900, badge: "Pro 이용 중", pro: true };
const planBadge = (state, kind = "") => {
  const plan = planOf(state);
  return `<button type="button" class="plan-badge ${plan.pro ? "pro" : "free"}${kind ? " " + kind : ""}" data-action="dialog" data-dialog="plan" aria-label="현재 플랜 ${plan.badge}. 구독 플랜 비교 열기">${icon(plan.pro ? "check" : "lock")}<span>${plan.badge}</span></button>`;
};
const planLockActions = () => button("Pro 플랜 보기", "dialog", "", 'data-dialog="plan"') + button("14일 무료 체험하기", "plan-trial", "secondary");
// Free 상태에서 Pro 전용 탭 자리에 세우는 잠금 안내.
const planLockSpecs = {
  care: { label: "단골 케어", title: "단골 케어는 Tag&amp;Go Pro에서 열려요", points: [
    "두 번째 방문·뜸해진 단골에게 앱 내 재방문 혜택 무제한 등록",
    "이탈 단골 레이더로 원클릭 재방문 쿠폰 발송 (문자·발송 비용 0원)",
    "첫 방문 후 48시간 골든타임 케어로 두 번째 방문 혜택 발송 (문자 비용 0원)",
    "혜택 수신에 동의한 고객에게만 발송"] },
  deals: { label: "타임딜·캠페인", title: "자동 타임딜·재방문 캠페인은 Pro에서 열려요", points: [
    "비 오는 날·한가한 시간에 자동으로 켜지는 타임딜",
    "금액 할인·스탬프 +1 중 매장에 맞는 혜택 선택",
    "재방문 캠페인 발급과 종료를 한 화면에서 관리",
    "동네 카페 연합 크로스 쿠폰 참여 스위치와 발급 현황"] },
  report: { label: "마감 리포트", title: "점주 안심 마감 리포트는 Pro에서 열려요", points: [
    "오늘 적립·쿠폰·회수권 차감·취소를 한 장으로 정리",
    "짧은 시간 연속 적립·반복 취소 같은 이상 징후 알림"] },
};
const planLock = (state, spec) => `<section class="section pos-lock" aria-label="${spec.label} 잠금 안내">
  <div class="section-title"><div><p class="eyebrow">TAG&amp;GO PRO</p><h2>${spec.title}</h2></div>${planBadge(state)}</div>
  <div class="pos-lock-body"><span class="pos-lock-icon">${icon("lock")}</span><div><p class="pos-lock-lead"><b>Tag&amp;Go Pro에서 열려요</b> · <span class="nowrap">월 19,900원으로</span> 재방문 매출 확인하기</p><p class="small muted">Free 플랜에서도 기본 적립·쿠폰 사용·픽업 주문 확인은 그대로 쓸 수 있어요.</p></div></div>
  <ul class="pos-lock-list">${spec.points.map(point => "<li>" + icon("check") + "<span>" + point + "</span></li>").join("")}</ul>
  <div class="controls pos-lock-actions">${planLockActions()}</div></section>`;
const navButton = (label, destination, kind = "") => button(label, "navigate", kind, 'data-page="' + destination + '"');
const portrait = shop => `<span class="shop-icon ${shop.tone}" aria-hidden="true">${html(shop.initials)}</span>`;
const brandPill = label => `<div class="brand-pill">${icon("mark")}<span>${html(label)}</span></div>`;
const heading = (title, detail = "") => `<header class="page-head"><h1>${html(title)}</h1>${detail ? '<p>' + html(detail) + '</p>' : ""}</header>`;
const empty = (message, action = "") => `<div class="empty card">${icon("mark")}<p>${message}</p>${action}</div>`;
const couponTitle = coupon => coupon.title ?? shopById(coupon.shop)?.reward ?? "보유 쿠폰";
const tagLabel = tag => tag ? "…" + String(tag).slice(-4) : "";
const couponTerms = coupon => {
  if (coupon.kind === "campaign") return `${html(coupon.itemName)} 1개 · 할인 전 ${won(coupon.minPurchase)} 이상 구매 · ${won(coupon.discountAmount)} 혜택 · 1인 1회${benefitSchedule(coupon) ? ' · ' + benefitSchedule(coupon) : ''}`;
  if (coupon.kind === "auto") return (coupon.stampBonus ? "방문 확인 시 스탬프 +1" : html(coupon.itemName ?? "아메리카노") + " " + won(coupon.discountAmount) + " 할인") + " · 1회 사용";
  if (coupon.kind === "return") return `할인 전 ${won(coupon.minPurchase)} 이상 구매 · ${won(coupon.discountAmount)} 할인 · 1회 사용 · 추가 비용 0원`;
  if (coupon.kind === "golden") return `첫 방문 48시간 골든타임 · ${coupon.goldenReward === "discount500" ? won(coupon.discountAmount) + " 할인" : "두 번째 방문 시 무료 사이즈업"} · 매장 카운터에서 1회 사용`;
  if (coupon.kind === "cross") return `동네 카페 연합 크로스 쿠폰 · ${won(coupon.discountAmount)} 할인 · 매장 카운터에서 1회 사용`;
  return "발급 매장에서 " + html(shopById(coupon.shop)?.reward ?? "음료 1잔") + " 교환 · 1회 사용";
};
const campaignsFor = state => state.profile?.campaigns ?? state.campaigns ?? [];

function benefitSchedule(terms) {
  const days = terms.weekdays?.length ? terms.weekdays.map(day => ["일", "월", "화", "수", "목", "금", "토"][day]).join("·") + "요일" : "";
  const clock = minute => String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
  return [days, terms.dailyStart !== null && terms.dailyStart !== undefined ? clock(terms.dailyStart) + "–" + clock(terms.dailyEnd) + " (한국 시간)" : ""].filter(Boolean).join(" · ");
}

function retentionPanel(state) {
  const report = state.overview.retention;
  if (!report) return "";
  const active = report.trial.status === "active";
  return `<section class="section retention-panel" aria-label="재방문 관리"><div class="retention-heading"><div><div class="retention-brand"><span class="retention-logo">${icon("mark")}</span><p class="eyebrow">Tag&amp;Go Pro · FOR CAFE</p><span class="pill ${active ? "green" : "warn"}">${active ? "유료 파일럿 이용 중" : "유료 파일럿 필요"}</span></div><h2>오늘의 고객 관리</h2><p class="small muted">첫 만남이 다음 방문으로 이어지도록.</p></div>${button(active ? "유료 파일럿 관리" : "유료 파일럿 시작", "dialog", active ? "secondary" : "", 'data-dialog="retention-trial"')}</div>
    ${!state.server ? '<p class="small muted">체험용 시연 고객이 포함돼요. 실제 매장 서버에는 만들지 않습니다.</p>' : ''}<div class="retention-summary"><span>기록된 이용 고객 <b>${report.customers}명</b></span><span>다른 날 다시 이용 <b>${report.returned}명</b></span><span>앱 내 혜택 수신 동의 <b>${report.consented}명</b></span></div>
    <div class="retention-actions">${report.segments.map(segment => `<article class="retention-action"><div><span class="eyebrow">${segment.id === "second" ? "SECOND VISIT" : "WELCOME BACK"}</span><h3>${segment.id === "second" ? "두 번째 방문을 기다려요" : "단골의 안부를 물어보세요"}</h3><p class="small muted">${segment.id === "second" ? "이용일 1일 · 마지막 이용 후 7일 이상" : "이용일 2일 이상 · 마지막 이용 후 21일 이상"}</p></div><div class="retention-action-foot"><p><strong>${segment.count}</strong>명 <small>혜택 안내 가능 ${segment.eligible}명</small></p>${button("재방문 혜택 만들기", "retention-campaign", active ? "" : "secondary", 'data-value="' + segment.id + '"' + (!active ? " disabled" : ""))}</div><p class="small muted">${!active ? "유료 파일럿을 시작하면 재방문 혜택을 만들 수 있어요." : segment.eligible ? "지금 바로 " + segment.eligible + "명에게 앱 내 재방문 혜택을 보낼 수 있어요." : "현재 조건에 맞는 고객은 0명이에요. 혜택을 먼저 설정해 둘 수 있어요."}</p></article>`).join("")}</div>
    ${active ? `<p class="small muted pilot-note">Tag&amp;Go Pro 유료 파일럿 이용 중 · ${dateLabel.format(report.trial.endsAt)}까지 · 재방문 혜택 생성 가능</p>` : '<p class="small muted pilot-note">Tag&amp;Go Pro 유료 파일럿을 활성화하면 두 번째 방문·단골 재방문 혜택을 바로 만들 수 있어요.</p>'}
    <details class="retention-details"><summary>집계 기준과 고객 보기</summary><p class="small muted">이 매장의 Tag&amp;Go 적립·혜택 사용·픽업 완료 기록 기준입니다. 한국 시간 같은 날의 기록은 1일로 합쳐요. 실제 첫 방문이나 추가 매출을 증명하지 않아요.</p>
    ${active && report.rows.length ? '<div class="retention-customers">' + report.rows.slice(0, 30).map(row => '<div class="row"><div><b>' + html(row.name) + '</b><small>확인된 이용 ' + row.days + '일 · 마지막 이용 ' + row.absentDays + '일 전</small></div><span class="small">' + (row.consent ? "앱 내 혜택 수신" : "수신 동의 없음") + '</span></div>').join("") + '</div>' : '<p class="small muted">유료 파일럿 이용 중 이 매장의 이용 기록이 있는 고객만 표시해요.</p>'}</details></section>`;
}

function customerInvitations(state) {
  const list = campaignsFor(state).filter(campaign => campaign.type === "return" && !campaign.reason && campaign.remaining > 0).slice(0, 2);
  if (!list.length) return "";
  return `<section class="section return-invitations" aria-label="내 카페의 초대"><div class="section-title"><h2>내 카페의 초대</h2></div><p class="small muted">혜택 수신을 선택한 카페가 준비했어요.</p>${list.map(campaign => `<article class="return-invitation"><div><p class="benefit-shop">${html(shopById(campaign.shop)?.name)}</p><h3>${html(campaign.title)}</h3><p>${won(campaign.discountAmount)} 할인 · ${html(campaign.itemName)}</p><p class="small muted">할인 전 ${won(campaign.minPurchase)} 이상 · ${dateLabel.format(campaign.endsAt)}까지</p>${benefitSchedule(campaign) ? '<p class="small muted">' + benefitSchedule(campaign) + '</p>' : ""}</div>${button("초대 쿠폰 받기", "claim-campaign", "secondary", 'data-id="' + campaign.id + '"')}</article>`).join("")}</section>`;
}

function dailyDealBanner(state) {
  const deals = selectHomeDeals(campaignsFor(state).filter(campaign => campaign.type !== "return"), shops, state.profile, Date.now(), state.catalog);
  if (!deals.length) return "";
  const selected = deals.find(campaign => campaign.id === state.featuredDeal) ?? deals[0];
  const cafe = shopById(selected.shop);
  const expires = selected.coupon ? state.profile.coupons.find(coupon => coupon.id === selected.coupon)?.expires ?? selected.endsAt : selected.endsAt;
  return `<section class="daily-deals" aria-label="오늘의 카페 혜택">
    <div class="daily-deals-head"><h1 class="deal-brand">${icon("mark")}<span>Tag&amp;Go 오늘의 카페 혜택</span></h1>${button("전체 혜택 " + icon("chevron"), "all-benefits", "text")}</div>
    <article class="daily-deal" aria-label="${html(cafe.name)} ${html(selected.itemName)} 혜택">
      <div class="daily-deal-copy"><p class="daily-deal-shop">${html(cafe.name)} · ${html(cafe.area)} · ${campaignTypes[selected.type]}</p>
        <h2>${html(selected.itemName)}<br><strong>${won(selected.discountAmount)} ${selected.type === "sponsor" ? "지원" : "할인"}</strong></h2>
        <p class="daily-deal-price"><del>${won(selected.price)}</del><span>${won(selected.price - selected.discountAmount)}</span></p>
        <p class="daily-deal-terms">할인 전 ${won(selected.minPurchase)} 이상 구매 · 대상 메뉴 1개${selected.type === "first" ? "<br>첫 방문 고객 한정 · 매장에서 확인" : selected.type === "sponsor" ? "<br>주최 기관 참여 코드 필요" : ""}</p>
        <p class="daily-deal-period">${dateTime.format(expires)}까지${selected.coupon ? " · 보유 쿠폰" : " · 남은 " + selected.remaining + "장"}</p>
        ${benefitSchedule(selected) ? '<p class="daily-deal-period">' + benefitSchedule(selected) + '</p>' : ''}
        ${selected.coupon ? button("보유 쿠폰 보기 " + icon("arrow"), "shop-wallet", "daily-deal-cta", 'data-id="' + selected.shop + '"') : state.profile ? button("쿠폰 받기 " + icon("arrow"), "claim-campaign", "daily-deal-cta", 'data-id="' + html(selected.id) + '"') : button("혜택 모아보기 " + icon("arrow"), "all-benefits", "daily-deal-cta")}</div>
      <div class="hero-image daily-deal-image" aria-hidden="true"></div>
    </article>
    ${deals.length > 1 ? '<div class="daily-deal-tabs" role="group" aria-label="다른 카페 혜택">' + deals.map(campaign => button(html(shopById(campaign.shop).name), "featured-deal", "", 'data-id="' + html(campaign.id) + '" aria-label="' + html(shopById(campaign.shop).name) + ' 혜택 보기" aria-pressed="' + (campaign.id === selected.id) + '"')).join("") + '</div>' : ""}
    <p class="daily-deal-caption">Tag&amp;Go 제휴 카페의 현재 혜택 · 1인 1회 · ${state.server ? "표시된 구매 조건에 따라 매장에서 사용해요." : "체험용 시연 혜택이에요."}</p>
  </section>`;
}

function timeDealBanner(state) {
  const deals = state.autoDeals ?? [];
  if (!deals.length) return "";
  return `<section class="time-deal-banner" aria-label="지금 열린 자동 타임딜">
    <div class="time-deal-head"><span class="time-deal-icon">${icon("clock")}</span><div><p class="eyebrow">AUTO TIME DEAL</p><h2>지금 열린 타임딜</h2></div><span class="pill green">자동 적용</span></div>
    <div class="time-deal-rows">${deals.map(deal => {
      const cafe = shopById(deal.shop);
      if (!cafe) return "";
      const owned = (state.profile?.coupons ?? []).some(coupon => coupon.autoDeal?.startsWith(deal.shop + ":" + deal.rule + ":"));
      return `<article class="time-deal-row"><div><p class="benefit-shop">${html(cafe.name)} · ${html(cafe.area)}</p><h3>${html(deal.title)}</h3>
        <p class="small muted">${html(deal.rewardLabel)} · ${html(deal.condition)}${deal.preview ? " · 점주 미리보기" : ""}</p></div>
        ${owned ? '<span class="pill green">쿠폰함에 있음</span>' : state.profile ? button("혜택 받기", "claim-auto-deal", "secondary", 'data-id="' + html(deal.shop) + '" data-value="' + deal.rule + '" aria-label="' + html(cafe.name) + " " + html(deal.title) + ' 혜택 받기"') : button("카페 보기", "shop", "secondary", 'data-id="' + html(deal.shop) + '"')}</article>`;
    }).join("")}</div>
    <p class="time-deal-note">바쁜 시간은 피하고 한가한 시간에만 열려요. 받은 쿠폰은 매장 QR로 사용해요.${state.server ? "" : " · 시연 매장 기준"}</p></section>`;
}

function prepaidSection(state) {
  const passes = state.profile?.prepaidPasses ?? [];
  if (!passes.length) return "";
  return `<section class="section prepaid-section" aria-label="선불 회수권"><div class="section-title"><h2>선불 회수권</h2><small>방문할 때 1잔씩 차감</small></div>
    <div class="prepaid-cards">${passes.map(pass => {
      const cafe = shopById(pass.shop);
      return `<article class="card prepaid-card"><div><p class="benefit-shop">${html(cafe?.name ?? "이전 매장")}</p><h3>${pass.remaining}잔 남았어요</h3><p class="small muted">${html(pass.title ?? prepaidTitle)} · 전체 ${pass.total}잔</p></div><span class="pill green">${dateLabel.format(pass.expires)}까지</span></article>`;
    }).join("")}</div></section>`;
}

function benefits(state, shopId = "", preview = false) {
  const list = campaignsFor(state).filter(campaign => (!shopId || campaign.shop === shopId) && (!preview || campaign.type !== "return"));
  const filtered = filterBenefits(list, shops, {
    type: preview ? "all" : state.benefitFilter,
    eligibleOnly: preview || state.benefitEligible,
    favoritesOnly: !preview && state.benefitFavorites,
    favorites: state.favorites,
    query: state.page === "cafes" && !preview ? state.query : "",
  });
  if (preview && !filtered.length) return "";
  if (shopId && !list.length) return "";
  const visible = preview ? filtered.slice(0, 2) : filtered;
  return `<section class="section benefits-list" aria-label="오늘의 혜택"><div class="section-title"><h2>오늘의 혜택</h2>${preview ? button("모든 혜택 " + icon("chevron"), "all-benefits", "text") : '<small>매장 결제 시 사용</small>'}</div>
    ${preview ? '<p class="small muted">지금 받을 수 있는 혜택을 모았어요.</p>' : `<div class="segmented benefit-filters" aria-label="혜택 종류">${[["all", "전체"], ...Object.entries(campaignTypes)].map(([type, label]) => button(label, "benefit-filter", state.benefitFilter === type ? "selected" : "", 'data-value="' + type + '" aria-pressed="' + (state.benefitFilter === type) + '"')).join("")}</div>
    <div class="benefit-options"><label><input id="benefit-eligible" type="checkbox" ${state.benefitEligible ? "checked" : ""}>받을 수 있는 혜택만</label><label><input id="benefit-favorites" type="checkbox" ${state.benefitFavorites ? "checked" : ""}>즐겨찾는 카페만</label></div>`}
    <div class="benefit-rows">${visible.length ? visible.map(campaign => `<article class="benefit-row">
      <div><p class="benefit-shop">${html(shopById(campaign.shop)?.name)} · ${campaignTypes[campaign.type]}</p><h3>${html(campaign.title)}</h3>
      <p class="benefit-value"><span class="original-price">${won(campaign.price)}</span> ${won(campaign.price - campaign.discountAmount)}<span class="benefit-saving">${won(campaign.discountAmount)} ${campaign.type === "sponsor" ? "지원" : "할인"}</span></p>
      <p class="small muted">${html(campaign.itemName)} · 할인 전 ${won(campaign.minPurchase)} 이상 구매${campaign.sponsor ? " · " + html(campaign.sponsor) : ""}${campaign.type === "first" ? " · Tag&amp;Go 기록 및 매장 확인 기준 첫 방문" : ""}</p>
      ${campaign.type === "sponsor" ? '<p class="small muted">주최 기관의 참여 코드가 필요해요.</p>' : ""}
      <p class="small muted">${dateTime.format(campaign.startsAt)} ~ ${dateTime.format(campaign.endsAt)} · 남은 수량 ${campaign.remaining}장</p>
      ${benefitSchedule(campaign) ? '<p class="small muted">' + benefitSchedule(campaign) + '</p>' : ""}</div>
      ${campaign.coupon ? button("쿠폰함 보기", "shop-wallet", "secondary", 'data-id="' + campaign.shop + '"') : button(campaign.reason || "쿠폰 받기", "claim-campaign", "secondary", 'data-id="' + html(campaign.id) + '"' + (campaign.reason ? " disabled" : ""))}</article>`).join("") : '<div class="benefit-empty"><p>조건에 맞는 혜택이 없어요.</p><p class="small muted">종류나 즐겨찾기 조건을 바꾸면 다른 혜택을 볼 수 있어요.</p></div>'}</div></section>`;
}

function campaignPanel(state) {
  const list = state.managedCampaigns ?? [];
  return `<section class="section campaign-management"><div class="section-title"><h2>캠페인 관리</h2>${button("캠페인 등록", "new-campaign")}</div>
    <p class="small muted">구매 확인 후 사용한 쿠폰을 기준으로 수수료를 산정해요. 금액은 계약 확인 전 산정액이며, 청구·정산은 별도로 진행합니다.</p>
    <div class="campaign-rows">${list.length ? list.map(campaign => {
      const stats = campaign.stats;
      const ended = campaign.status === "ended" || campaign.endsAt <= Date.now();
      return `<article class="campaign-report"><div class="section-title"><div><p class="benefit-shop">${campaignTypes[campaign.type]} · ${ended ? "발급 종료" : campaign.startsAt > Date.now() ? "시작 전" : "진행 중"}</p><h3>${html(campaign.title)}</h3></div>
        <div class="controls">${!ended ? button("수정", "edit-campaign", "secondary", 'data-id="' + campaign.id + '"') + button("발급 종료", "end-campaign", "text", 'data-id="' + campaign.id + '"') : ""}</div></div>
      <p class="small muted">${dateTime.format(campaign.startsAt)} ~ ${dateTime.format(campaign.endsAt)} · ${html(shopById(campaign.shop).menu[campaign.item][0])}</p>
      ${benefitSchedule(campaign) ? '<p class="small">' + benefitSchedule(campaign) + '</p>' : ""}
      <p class="small muted">${campaign.dailyLimit ? '하루 발급 최대 ' + campaign.dailyLimit + '장 · ' : ''}추가 발급 가능 예산 ${won(Math.max(0, campaign.budget - stats.committed))}${campaign.type === "return" ? ' · 수신 동의 대상 ' + campaign.recipients.length + '명 · 유입 수수료 없음' : ''}</p>
      ${stats.contributionPerUse !== null && stats.contributionPerUse !== undefined ? '<p class="contribution-note">대상 메뉴 잔당 공헌이익 추정 <b>' + won(stats.contributionPerUse) + '</b> · 사용분 합계 ' + won(stats.observedContribution) + '<small>입력한 변동비와 할인·수수료 기준. 고정비·세금 등 미반영, 추가 매출·순이익과 달라요.' + (campaign.type === "sponsor" ? ' 지원금 수령을 가정한 값이며 실제 입금 내역은 아니에요.' : '') + '</small></p>' : ''}
      ${campaign.type === "sponsor" ? '<p class="small">' + html(campaign.sponsor) + ' · 참여 코드 <b class="invite-code">' + html(campaign.inviteCode) + '</b></p>' : ""}
      <dl class="campaign-metrics"><div><dt>발급 / 한도</dt><dd>${stats.issued} / ${campaign.quantity}장</dd></div><div><dt>사용 / 사용률</dt><dd>${stats.used}장 / ${stats.conversion}%</dd></div><div><dt>이용 고객</dt><dd>${stats.customers}명</dd></div><div><dt>첫 방문 / 후속 이용</dt><dd>${stats.newCustomers} / ${stats.returning}명</dd></div><div><dt>확보 예산 / 총예산</dt><dd>${won(stats.committed)} / ${won(campaign.budget)}</dd></div><div><dt>사용 비용</dt><dd>${won(stats.spent)}</dd></div><div><dt>대상 메뉴 결제 산정액</dt><dd>${won(stats.customerPaid)}</dd></div><div><dt>수수료 산정액</dt><dd>${won(stats.fees)}</dd></div></dl></article>`;
    }).join("") : '<p class="empty">진행할 혜택을 등록하면 발급·사용 성과가 여기에 표시돼요.</p>'}</div></section>`;
}

function campaignForm(state) {
  const campaign = state.campaignFormValues ?? state.campaignDraft;
  const shop = shopById(state.staff.shop);
  const fixed = (campaign?.stats?.issued ?? 0) > 0;
  const disabled = fixed ? " disabled" : "";
  const kind = campaign?.type ?? state.campaignType ?? "first";
  const now = Date.now();
  const localDate = value => { const date = new Date(value); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  return `<form class="form campaign-form" data-form="campaign">
    <label>혜택 종류<select name="type" id="campaign-type" aria-label="혜택 종류"${disabled}>${Object.entries(campaignTypes).map(([value, label]) => '<option value="' + value + '"' + (value === kind ? " selected" : "") + '>' + label + '</option>').join("")}</select></label>
    <label>캠페인 제목<input name="title" maxlength="60" required value="${html(campaign?.title)}" placeholder="예: 오후의 커피 1,000원 할인"></label>
    <label>안내 내용<input name="description" maxlength="200" value="${html(campaign?.description)}" placeholder="사용할 때 알아야 할 내용을 적어주세요"></label>
    ${kind === "sponsor" ? '<label>지원 기관명<input name="sponsor" maxlength="60" required value="' + html(campaign?.sponsor) + '"' + disabled + '></label><p class="small muted">참여 코드는 등록 후 표시돼요. 지급 대상자에게 직접 전달하세요.</p>' : ""}
    ${kind === "return" ? '<label>재방문 대상<select name="segment"' + (state.campaignDraft ? ' disabled' : '') + '><option value="second"' + ((campaign?.segment ?? state.retentionSegment) === "second" ? ' selected' : '') + '>두 번째 방문 · 이용일 1일, 7일 이상 미방문</option><option value="lapsed"' + ((campaign?.segment ?? state.retentionSegment) === "lapsed" ? ' selected' : '') + '>뜸해진 단골 · 이용일 2일 이상, 21일 이상 미방문</option></select></label><p class="small muted">Tag&amp;Go Pro 유료 파일럿 전용 혜택이에요. 조건에 맞고 이 매장의 앱 내 혜택 수신에 동의한 고객에게 제공되며 유입 수수료는 0원입니다.</p>' : ''}
    <label>대상 메뉴<select name="item" aria-label="대상 메뉴"${disabled}>${shop.menu.map(([name, price], index) => '<option value="' + index + '"' + (index === (campaign?.item ?? 0) ? " selected" : "") + '>' + html(name) + ' · ' + won(price) + '</option>').join("")}</select></label>
    <div class="form-pair"><label>할인·지원 금액<input name="discountAmount" type="number" min="1" required value="${campaign?.discountAmount ?? 1000}"${disabled}></label>
    <label>할인 전 최소 구매금액<input name="minPurchase" type="number" min="1" required value="${campaign?.minPurchase ?? shop.menu[0][1]}"${disabled}></label></div>
    <label>시작 일시<input name="startsAt" type="datetime-local" required value="${localDate(campaign?.startsAt ?? now)}"${disabled}></label>
    <label>종료 일시<input name="endsAt" type="datetime-local" required value="${localDate(campaign?.endsAt ?? now + 86400000)}"></label>
    <div class="form-pair"><label>총 발급 수량<input name="quantity" type="number" min="${campaign?.stats?.issued || 1}" max="100000" required value="${campaign?.quantity ?? 20}"></label>
    <label>총예산<input name="budget" type="number" min="1" required value="${campaign?.budget ?? 100000}"></label></div>
    ${kind !== "return" ? `<label>${kind === "time" ? "사용한 대상 메뉴의 할인 후 금액 대비 수수료율 (%)" : "사용 1건당 수수료 (원)"}<input name="fee" type="number" min="0" step="${kind === "time" ? "0.01" : "1"}" required value="${campaign ? (kind === "time" ? campaign.fee / 100 : campaign.fee) : kind === "time" ? 7 : kind === "sponsor" ? 300 : 500}"${disabled}></label>` : ''}
    <fieldset class="campaign-controls"><legend>운영 시간과 비용</legend><label>사용 요일<select name="weekdays"${disabled}><option value="all">매일</option><option value="weekdays"${JSON.stringify(campaign?.weekdays) === '[1,2,3,4,5]' ? ' selected' : ''}>평일</option><option value="weekend"${JSON.stringify(campaign?.weekdays) === '[0,6]' ? ' selected' : ''}>주말</option></select></label>
    <div class="form-pair"><label>매일 시작 시간<input name="dailyStart" type="time" value="${campaign?.dailyStart != null ? String(Math.floor(campaign.dailyStart / 60)).padStart(2, '0') + ':' + String(campaign.dailyStart % 60).padStart(2, '0') : ''}"${disabled}></label><label>매일 종료 시간<input name="dailyEnd" type="time" value="${campaign?.dailyEnd != null ? String(Math.floor(campaign.dailyEnd / 60)).padStart(2, '0') + ':' + String(campaign.dailyEnd % 60).padStart(2, '0') : ''}"${disabled}></label></div>
    <p class="small muted">시간 미입력 시 종일 · 한국 시간 · 픽업은 요청 시각 기준으로 적용해요.</p>
    <label>하루 발급 한도 (0은 별도 제한 없음)<input name="dailyLimit" type="number" min="0" max="100000" value="${campaign?.dailyLimit ?? 0}"${disabled}></label>
    <div class="form-pair"><label>대상 메뉴 변동비 (선택)<input name="variableCost" type="number" min="0" max="1000000" placeholder="재료·포장·결제비 등" value="${campaign?.variableCost ?? ''}"${disabled}></label><label>잔당 최소 공헌이익<input name="minContribution" type="number" min="0" max="1000000" value="${campaign?.minContribution ?? 0}"${disabled}></label></div>
    <p id="campaign-estimate" class="contribution-note" role="status">변동비를 입력하면 등록 전 잔당 금액을 확인할 수 있어요.</p></fieldset>
    <p class="small muted">예산은 할인·지원금과 수수료를 포함해 발급 시 확보합니다. 1인 1장, 기간 내 매장 사용이 가능해요.${fixed ? " 발급된 쿠폰의 메뉴·금액·시작 일시는 고정되며 종료 일시를 연장할 수 있어요." : ""}</p>
    <button class="button" type="submit">${state.campaignDraft ? "캠페인 수정 저장" : "캠페인 등록하기"}</button></form>`;
}

function couponStatus(coupon) {
  if (coupon.voided) return "발급 취소";
  if (coupon.used) return "사용 완료";
  if (coupon.reservedOrder) return "픽업 주문에 적용";
  if (coupon.startsAt > Date.now()) return "사용 시작 전";
  return coupon.expires <= Date.now() ? "기간 만료" : "사용 가능";
}

export function usableCoupons(profile) {
  return (profile?.coupons ?? []).filter(coupon => couponStatus(coupon) === "사용 가능").sort((a, b) => a.expires - b.expires);
}

function activityRows(profile, limit, filter = "") {
  const entries = (profile?.activity ?? []).filter(entry => !filter || entry.shop === filter).slice(0, limit);
  return entries.map(entry => {
    const shop = shopById(entry.shop);
    if (!shop) return "";
    const label = { stamp: sourceLabels[entry.source] ?? "스탬프 적립", cancel: "적립 취소", coupon: "쿠폰 사용" }[entry.type];
    const amount = entry.type === "coupon" ? (entry.value ? won(entry.value) + " 절약" : "쿠폰 1장") : (entry.type === "cancel" ? "−" : "+") + entry.qty + "개";
    return `<div class="activity-row"><span class="activity-icon">${icon(entry.type === "coupon" ? "ticket" : "note")}</span>
      <div><b>${html(shop.name)}</b><small>${dateTime.format(entry.time)} · ${label}</small></div><strong class="${entry.type === "cancel" ? "negative" : ""}">${amount}</strong></div>`;
  }).join("");
}

function stampCard(shop, profile, linked = false) {
  const count = profile?.stamps[shop.id] ?? 0;
  return `<article class="card stamp-card${shop.goal - count === 1 ? " almost-complete" : ""}">
      <div class="shop-head">${portrait(shop)}<div><h3>${html(shop.name)}</h3><small>${html(shop.area)}</small></div>
      <div class="stamp-count"><strong>${count}</strong> / ${shop.goal}</div></div>
      <div class="stamp-grid" role="img" aria-label="스탬프 ${count}개, 쿠폰 기준 ${shop.goal}개">${Array.from({ length: shop.goal }, (_, index) => '<span class="stamp-slot' + (index < count ? ' filled' : '') + '" aria-hidden="true">' + (index < count ? icon("check") : "") + '</span>').join("")}</div>
      <small>${shop.goal - count}개 더 모으면 ${html(shop.reward)}</small>
      ${linked ? button("메뉴 보기 " + icon("arrow"), "shop", "text stamp-shop-link", 'data-id="' + shop.id + '"') : ""}
    </article>`;
}

function savedMenuSection(state, shopId = "", manage = false, compact = false) {
  const menus = (state.profile?.savedMenus ?? []).filter(menu => !shopId || menu.shop === shopId);
  if (!manage && !menus.length) return "";
  return `<section class="section saved-menus"><div class="section-title"><h2>나의 메뉴</h2>${compact ? navButton("전체 보기 " + icon("chevron"), "account", "text") : '<small>자주 마시는 커피</small>'}</div>
    ${menus.length ? '<div class="saved-menu-list">' + (compact ? menus.slice(0, 2) : menus).map(menu => {
      const shop = shopById(menu.shop);
      return `<article class="saved-menu-row"><span class="saved-menu-icon" aria-hidden="true">${icon("mark")}</span><div><h3>${html(menu.title)}</h3><p class="small muted">${html(shop?.name ?? "이전 매장")} · ${menu.lines.map(line => html(line.name) + ' × ' + line.qty).join(" · ")}</p>${menu.note ? '<p class="small muted">' + html(menu.note) + '</p>' : ""}</div><div class="saved-menu-actions">${shop ? button("담기", "load-saved-menu", "secondary", 'data-id="' + html(menu.id) + '" aria-label="' + html(menu.title) + ' 담기"') : ""}${manage ? button("삭제", "confirm-delete-menu", "text", 'data-id="' + html(menu.id) + '" aria-label="' + html(menu.title) + ' 삭제"') : ""}</div></article>`;
    }).join("") + '</div>' : '<p class="small muted saved-menu-empty">매장 메뉴를 담거나 완료한 주문에서 나의 메뉴로 저장하세요. 다음에는 요청사항까지 함께 담을 수 있어요.</p>'}</section>`;
}

function checkoutPriceLines(quote) {
  return `<dl class="checkout-prices"><div><dt>메뉴 금액</dt><dd>${won(quote.subtotal ?? quote.total)}</dd></div>
    ${quote.discountAmount ? '<div class="price-discount"><dt>쿠폰 할인</dt><dd>−' + won(quote.discountAmount) + '</dd></div>' : ""}
    <div class="price-total"><dt>매장 결제 금액</dt><dd>${won(quote.total)}</dd></div></dl>`;
}

// 첫 방문 48시간 골든타임: 점주가 켠 혜택을 그 손님에게만 보여 주고 바로 받게 한다.
function goldenCareBanner(state) {
  const item = (state.profile?.goldenCare ?? [])[0];
  if (!item) return "";
  const cafe = shopById(item.shop);
  const shopName = cafe?.name ?? item.shopName;
  return `<section class="golden-care-banner" aria-label="48시간 골든타임 케어">
    <div class="golden-care-head"><span class="golden-care-icon">${icon("clock")}</span><div><p class="eyebrow">골든타임 케어</p><h2>48시간 첫 방문 골든타임</h2></div><span class="pill warn">${item.hoursLeft}시간 남음</span></div>
    <div class="golden-care-body">
      <span class="golden-care-art" aria-hidden="true">${latteArt("customer")}</span>
      <div class="golden-care-copy"><p class="golden-care-shop">${html(shopName)} · ${html(item.area ?? cafe?.area ?? "")}</p><p class="golden-care-message">${html(item.message)}</p></div>
    </div>
    ${item.coupon ? '<p class="golden-care-status"><span class="pill green">쿠폰함에 담김</span></p>' : ""}
    <div class="golden-care-actions">${item.coupon
      ? button(icon("ticket") + " 쿠폰함에서 사용 " + icon("arrow"), "shop-wallet", "golden-care-cta", 'data-id="' + html(item.shop) + '"')
      : button(icon("bell") + " 골든타임 쿠폰 받기 " + icon("arrow"), "claim-golden", "golden-care-cta", 'data-id="' + html(item.shop) + '"')}</div>
    <p class="golden-care-note">${item.coupon ? "첫 방문 후 48시간 안에만 쓸 수 있어요." : "받은 쿠폰은 오늘 두 번째 방문 때 매장 카운터에서 사용해요."}</p>
  </section>`;
}

// 동네 카페 연합 크로스 쿠폰: 참여 매장을 잇고, 스탬프를 적립한 손님이 옆 매장 할인 쿠폰을 받는다.
function crossClubSection(state) {
  const club = state.profile?.crossClub;
  if (!club) return "";
  const owned = club.coupon;
  const status = owned ? "쿠폰함에서 바로 사용할 수 있어요."
    : club.eligible ? "스탬프 적립 조건을 채웠어요. 지금 쿠폰을 받아 두세요."
    : html(club.fromName) + "에서 스탬프 1개를 적립하면 받을 수 있어요.";
  const action = owned
    ? button(icon("ticket") + " 쿠폰함에서 사용 " + icon("arrow"), "shop-wallet", "cross-reward-cta", 'data-id="' + html(owned.shop) + '"')
    : club.eligible
      ? button(icon("mark") + " 크로스 쿠폰 받기 " + icon("arrow"), "claim-cross", "cross-reward-cta", 'data-id="' + html(club.from) + '"')
      : button(icon("mark") + " 스탬프 적립하고 받기", "claim-cross", "cross-reward-cta", 'data-id="' + html(club.from) + '" disabled');
  const art = ["mark", "bread", "bean"];
  return `<section class="cross-club" aria-label="동네 카페 연합 크로스 쿠폰">
    <div class="cross-club-hero">
      <div class="cross-club-hero-copy">
        <p class="eyebrow">NEIGHBORHOOD CLUB</p>
        <h2>동네 카페 연합<br>크로스 쿠폰</h2>
        <p class="cross-club-lead">${club.shops.length}개 가게를 연결하고<br>더 많은 혜택을 받으세요!</p>
      </div>
      <div class="cross-club-hero-art" aria-hidden="true">${nfcKeyringArt("customer")}<span class="cross-club-chip"><i></i>NFC 연결됨</span></div>
    </div>
    <div class="cross-club-card">
      <h3 class="cross-club-card-title">연결된 동네 가게</h3>
      <div class="cross-club-shops">${club.shops.map((cafe, index) => `<div class="cross-club-shop${cafe.id === club.from ? " current" : ""}"><span class="cross-club-shop-icon">${icon(art[index % art.length])}<i class="cross-club-check">${icon("check")}</i></span><b>${html(cafe.name)}</b><small>${html(cafe.area)}</small>${cafe.id === club.from ? "<em>최근 적립</em>" : ""}</div>`).join('<span class="cross-club-link" aria-hidden="true"></span>')}</div>
    </div>
    <article class="cross-reward">
      <div class="cross-reward-head"><span class="cross-reward-gift">${icon("gift")}</span>오늘의 리워드</div>
      <div class="cross-reward-body">
        <div class="cross-reward-copy"><h3>${html(club.fromName)} 스탬프 적립하고<br>${html(club.toName)} ${won(club.discount)} 할인 쿠폰 받기</h3></div>
        <div class="cross-ticket" aria-hidden="true"><span class="cross-ticket-head">COUPON</span><span class="cross-ticket-body"><strong>${won(club.discount)}</strong><em>할인</em></span></div>
      </div>
      <p class="cross-reward-status">${icon("info")}<span>${status}</span></p>
      ${owned ? '<p class="cross-reward-owned"><span class="pill green">쿠폰함에 있음</span></p>' : ""}
      ${action}
    </article>
    <p class="small muted cross-club-note">연결된 동네 가게에서 스탬프를 적립하면 옆 가게 할인 쿠폰이 발급돼요 · 매장 카운터에서 1회 사용</p>
  </section>`;
}

function home(state) {
  const { profile } = state;
  const dealBanner = dailyDealBanner(state);
  if (!profile) return dealBanner + brandPill("Tag&Go · 동네 카페 NFC 멤버십") + heading("내 스탬프북 만들기", "한 계정으로 동네 카페의 스탬프와 쿠폰을 모아보세요.") +
    `<section class="join"><div class="join-image"></div><form class="card form join-form" data-form="join">
      <h2>닉네임으로 시작</h2><label>닉네임<input name="name" maxlength="24" required placeholder="예: 카페러버" autocomplete="nickname"></label>
      <button class="button" type="submit">시작하기 ${icon("arrow")}</button>
      ${button("복구 키로 로그인", "dialog", "secondary", 'data-dialog="restore"')}${navButton("가입 전에 카페 둘러보기", "cafes", "text")}</form></section>`;
  const available = usableCoupons(profile);
  const stamps = Object.values(profile.stamps).reduce((sum, n) => sum + n, 0);
  const saved = profile.coupons.filter(coupon => coupon.used).reduce((sum, coupon) => sum + (coupon.savedAmount ?? coupon.discountAmount ?? shopById(coupon.shop)?.menu[0][1] ?? 0), 0);
  const estimatedSavings = profile.coupons.some(coupon => coupon.used && coupon.savedAmount === undefined && coupon.discountAmount === undefined);
  const pendingOrders = profile.orders.filter(order => ["submitted", "preparing", "ready"].includes(order.status));
  const pending = pendingOrders.find(order => order.status === "ready") ?? pendingOrders[0];
  const lastOrder = profile.orders.find(order => order.status === "pickedUp" && shopById(order.shop));
  const books = rankStampBooks(profile, shops, state.favorites).slice(0, 2);
  const expiring = available.find(coupon => coupon.expires <= Date.now() + state.reminder * 86400000);
  const recent = activityRows(profile, 3);
  return `${dealBanner ? dealBanner + '<div class="home-member-bar"><p>' + html(profile.name) + '님, 안녕하세요.</p>' + button(icon("scan") + ' 매장에 보여줄 QR', "show-pass") + '</div>' : `<section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">${brandPill("Tag&Go 스탬프북")}<p class="location">${icon("map")} ${html(state.server && shops.length === 1 ? shops[0].area : "한양대 · 왕십리")}</p>
        <h1 id="hero-title">내 스탬프북</h1><p class="greeting">${html(profile.name)}님, 안녕하세요.</p>
        <div class="hero-actions">${button(icon("scan") + " 매장에 보여줄 QR", "show-pass")}
        ${navButton("주변 카페 보기 " + icon("arrow"), "cafes", "text")}</div></div>
      <div class="hero-image" aria-hidden="true"></div>
    </section>`}
    ${goldenCareBanner(state)}
    ${timeDealBanner(state)}
    ${pending ? `<div class="callout pickup-banner" role="status">${icon("bag")}<span><b>${pending.status === "ready" ? "픽업할 커피가 준비됐어요" : "진행 중인 픽업 " + pendingOrders.length + "건"}</b><small>${html(shopById(pending.shop)?.name)} · ${orderLabels[pending.status]}</small></span>${navButton("주문 보기", "orders", "text")}</div>` : ""}
    ${crossClubSection(state)}
    <section class="benefits section" aria-label="내 혜택">
      <div class="section-title"><h2>내 혜택</h2>${navButton("쿠폰함 " + icon("chevron"), "coupons", "text")}</div>
      <div class="balance">
        <div class="balances"><div><span>사용 가능 쿠폰</span><strong>${available.length}<small>장</small></strong></div>
          <div><span>보유 스탬프</span><strong>${stamps}<small>개</small></strong></div>
          <div><span>쿠폰으로 절약</span><strong>${estimatedSavings ? "약 " : ""}${won(saved)}</strong></div></div>
        ${estimatedSavings ? '<p class="small muted">과거 교환권의 사용 금액이 없어 현재 메뉴 가격으로 추정한 금액이 포함돼요.</p>' : ""}
        ${available.length ? `<button class="reward-link" type="button" data-action="use-coupon" data-id="${html(available[0].id)}">${icon("ticket")}<span><b>${html(couponTitle(available[0]))}</b><small>${html(shopById(available[0].shop)?.name)} · ${dateLabel.format(available[0].expires)}까지${expiring ? " · 만료 임박" : ""}</small></span><strong class="coupon-quick-label">사용 QR ${icon("chevron")}</strong></button>` : ""}
      </div>
    </section>
    ${prepaidSection(state)}
    ${customerInvitations(state)}
    ${savedMenuSection(state, "", false, true)}
    <section class="section"><div class="section-title"><h2>카페별 스탬프</h2>${button("전체 스탬프 " + icon("chevron"), "stamp-wallet", "text")}</div>
    <div class="grid two">${books.map(book => stampCard(book.shop, profile)).join("")}</div></section>
    ${benefits(state, "", true)}
    ${lastOrder ? `<section class="section recent-order"><div class="section-title"><h2>최근 주문</h2>${navButton("주문 내역 " + icon("chevron"), "orders", "text")}</div><div class="repeat-row"><div><b>${html(shopById(lastOrder.shop).name)}</b><p class="small muted">${lastOrder.lines.map(line => html(line.name) + " × " + line.qty).join(" · ")}</p></div>${button("다시 담기", "repeat-order", "secondary", 'data-id="' + lastOrder.id + '"')}</div></section>` : ""}
    <section class="section shortcuts" aria-label="빠른 메뉴">
      ${navButton(icon("bag") + "<span>픽업 주문 내역</span>" + icon("chevron"), "orders", "shortcut")}
      ${button(icon("note") + "<span>사후 적립</span>" + icon("chevron"), "dialog", "shortcut", 'data-dialog="claim"')}</section>
    <section class="section"><div class="section-title"><h2>최근 활동</h2>${navButton("전체 내역 " + icon("chevron"), "history", "text")}</div>
    ${recent ? '<div class="card activity">' + recent + '</div>' : empty("첫 적립 내역이 여기에 표시돼요.")}</section>`;
}

function wallet(state) {
  const available = usableCoupons(state.profile);
  const reserved = (state.profile?.coupons ?? []).filter(coupon => couponStatus(coupon) === "픽업 주문에 적용");
  const previous = (state.profile?.coupons ?? []).filter(coupon => !["사용 가능", "픽업 주문에 적용"].includes(couponStatus(coupon)))
    .sort((a, b) => (b.used ?? b.voided ?? b.expires) - (a.used ?? a.voided ?? a.expires));
  const stampsView = state.couponTab === "stamps";
  const selected = (state.couponTab === "active" ? [...available, ...reserved] : previous).filter(coupon =>
    (!state.walletShop || coupon.shop === state.walletShop) &&
    (state.walletKind === "all" || (state.walletKind === "reward" ? coupon.kind !== "campaign" : coupon.kind === "campaign")));
  const cards = selected.map(coupon => {
    const shop = shopById(coupon.shop);
    if (!shop) return "";
    const status = couponStatus(coupon);
    return `<article class="ticket-card card"><div class="ticket-main"><div class="shop-head">${portrait(shop)}<div><small>${html(shop.name)}</small><h3>${html(couponTitle(coupon))}</h3></div>
      <span class="pill ${status === "사용 가능" ? (coupon.expires <= Date.now() + state.reminder * 86400000 ? "warn" : "green") : ""}">${status === "사용 가능" ? deadline(coupon.expires) : status}</span></div>
      <p class="small muted">${couponTerms(coupon)}</p>${coupon.startsAt ? '<p class="small muted">' + dateTime.format(coupon.startsAt) + ' ~ ' + dateTime.format(coupon.expires) + '</p>' : ""}</div>
      <div class="ticket-bottom"><span>${dateLabel.format(coupon.expires)}까지</span>
      ${status === "사용 가능" ? button("사용하기 " + icon("arrow"), "use-coupon", "text", 'data-id="' + html(coupon.id) + '"') + (!coupon.kind || coupon.kind === "reward" ? button("픽업에 쓰기", "reward-pickup", "text", 'data-id="' + html(coupon.id) + '"') : "") : status === "픽업 주문에 적용" ? navButton("주문 보기", "orders", "text") : ""}</div></article>`;
  }).join("");
  const books = rankStampBooks(state.profile, shops, state.favorites).filter(book => !state.walletShop || book.shop.id === state.walletShop);
  return heading("쿠폰함", "사용할 쿠폰과 완성에 가까운 스탬프를 모았어요.") + prepaidSection(state) +
    `<div class="segmented wallet-tabs" aria-label="쿠폰 상태">${button("사용 가능 " + available.length, "coupon-tab", state.couponTab === "active" ? "selected" : "", 'data-value="active" aria-pressed="' + (state.couponTab === "active") + '"')}${button("스탬프북", "coupon-tab", stampsView ? "selected" : "", 'data-value="stamps" aria-pressed="' + stampsView + '"')}${button("지난 쿠폰 " + previous.length, "coupon-tab", state.couponTab === "past" ? "selected" : "", 'data-value="past" aria-pressed="' + (state.couponTab === "past") + '"')}</div>
    <div class="wallet-controls">${shops.length > 1 ? `<label class="select-field">카페 선택<select id="wallet-shop" aria-label="카페 선택"><option value="">전체 카페</option>${shops.map(shop => '<option value="' + shop.id + '"' + (state.walletShop === shop.id ? " selected" : "") + '>' + html(shop.name) + '</option>').join("")}</select></label>` : ""}
    ${!stampsView ? `<label class="select-field">쿠폰 종류<select id="wallet-kind" aria-label="쿠폰 종류">${[["all", "모든 쿠폰"], ["reward", "매장 쿠폰"], ["campaign", "할인·지원 쿠폰"]].map(([value, label]) => '<option value="' + value + '"' + (state.walletKind === value ? " selected" : "") + '>' + label + '</option>').join("")}</select></label>` : ""}</div>
    ${!stampsView && state.couponTab === "active" && reserved.length ? '<p class="small muted reserved-help">픽업 주문에 적용한 쿠폰은 결제·픽업 확인 때 사용돼요. 주문을 취소하면 유효기간이 남은 쿠폰을 다시 쓸 수 있어요.</p>' : ""}
    ${stampsView ? '<div class="grid two">' + books.map(book => stampCard(book.shop, state.profile, true)).join("") + '</div>' : cards ? '<div class="grid three">' + cards + '</div>' : empty(state.walletShop || state.walletKind !== "all" ? "선택한 조건에 맞는 쿠폰이 없어요." : state.couponTab === "active" ? "사용 가능한 쿠폰이 없어요." : "지난 쿠폰이 없어요.", state.walletShop || state.walletKind !== "all" ? button("필터 초기화", "reset-wallet", "secondary") : navButton("카페 둘러보기", "cafes", "secondary"))}`;
}

export function matchingShops(state) {
  const query = state.query.trim().toLowerCase().replace(/\s/g, "");
  const owned = new Set(usableCoupons(state.profile).map(coupon => coupon.shop));
  return shops.filter(shop => (!query || (shop.name + shop.area).toLowerCase().replace(/\s/g, "").includes(query)) &&
    (state.cafeFilter === "saved" ? state.favorites.includes(shop.id) : state.cafeFilter === "benefits" ? owned.has(shop.id) : true));
}

export function cafeResults(state) {
  if (state.cafesView === "benefits") return benefits(state);
  const visible = matchingShops(state);
  if (!visible.length) return empty("조건에 맞는 카페가 없어요.");
  return (state.mapMode ? `<div class="cafe-map-wrap">
    <div id="cafe-map" class="cafe-map" aria-label="주변 제휴 카페 지도"></div>
    <p class="small muted cafe-map-hint">핀을 누르면 매장 정보와 적립 혜택을 확인하고 바로 이동할 수 있어요.</p>
  </div>` : "") +
    `<div class="grid three">${visible.map(shop => `<article class="card cafe-card">
      <div class="shop-head">${portrait(shop)}<div><h3>${html(shop.name)}</h3><small>${html(shop.area)} · ${html(shop.hours)}</small></div>
        <button class="icon-button favorite ${state.favorites.includes(shop.id) ? "hearted" : ""}" type="button" data-action="favorite" data-id="${shop.id}" aria-label="${html(shop.name)} 즐겨찾기" aria-pressed="${state.favorites.includes(shop.id)}">${icon("heart")}</button></div>
      <div class="cafe-body"><p class="reward-text">${icon("ticket")} ${shop.goal}개 적립 시 ${html(shop.reward)}</p>
      ${campaignsFor(state).some(campaign => campaign.shop === shop.id && !campaign.reason) ? '<p class="small active-benefit">오늘 받을 수 있는 혜택이 있어요</p>' : ""}
      ${button("메뉴 및 픽업 " + icon("arrow"), "shop", "secondary wide", 'data-id="' + shop.id + '"')}</div></article>`).join("")}</div>`;
}

function cafes(state) {
  const hasMappedShop = shops.some(shop => ["pando", "dict", "tiamo"].includes(shop.id) || (shop.lat && shop.lng));
  return heading("주변 카페", "매장별 메뉴와 적립 혜택을 확인하세요.") +
    `<div class="segmented cafe-view-tabs" aria-label="카페 탐색">${button("매장", "cafes-view", state.cafesView === "shops" ? "selected" : "", 'data-value="shops" aria-pressed="' + (state.cafesView === "shops") + '"')}${button("혜택 모아보기", "cafes-view", state.cafesView === "benefits" ? "selected" : "", 'data-value="benefits" aria-pressed="' + (state.cafesView === "benefits") + '"')}</div>
    <label class="search">${icon("search")}<input type="search" id="cafe-query" aria-label="매장 이름 또는 지역 검색" placeholder="${state.cafesView === "benefits" ? "카페·메뉴·혜택 검색" : "매장 이름 또는 지역 검색"}" value="${html(state.query)}"></label>
      ${state.cafesView === "shops" ? `<div class="cafe-controls"><div class="segmented">${[["all", "전체"], ["saved", "즐겨찾기"], ["benefits", "내 쿠폰 매장"]].map(([id, label]) => button(label, "cafe-filter", state.cafeFilter === id ? "selected" : "", 'data-value="' + id + '" aria-pressed="' + (state.cafeFilter === id) + '"')).join("")}</div>
      ${hasMappedShop ? button(icon("map") + (state.mapMode ? " 지도 숨기기" : " 지도 보기"), "map", "secondary", 'aria-pressed="' + state.mapMode + '"') : ""}</div>
      ` : ""}<div id="cafe-results">${cafeResults(state)}</div>`;
}

function shopPage(state) {
  const shop = shopById(state.shop);
  if (!shop) return cafes(state);
  const cart = state.cart[shop.id] ?? {};
  const count = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const total = Object.entries(cart).reduce((sum, [id, qty]) => sum + shop.menu[id][1] * qty, 0);
  const owned = usableCoupons(state.profile).filter(coupon => coupon.shop === shop.id);
  const ownedReward = owned.find(coupon => coupon.kind !== "campaign");
  return `${navButton("‹ 주변 카페", "cafes", "text back-link")}
    <div class="shop-banner ${shop.tone}">${portrait(shop)}<div><h1>${html(shop.name)}</h1><p>${html(shop.area)} · 영업시간 ${html(shop.hours)}</p></div></div>
    <div class="callout">${icon("ticket")}<span><b>스탬프 ${shop.goal}개를 모으면 ${html(shop.reward)}</b><small>해당 매장에서 적립하고 사용할 수 있어요.</small></span></div>
    ${owned.length ? `<div class="shop-owned-coupons"><span>이 매장에서 쓸 수 있는 쿠폰 <b>${owned.length}장</b></span>${button("쿠폰 보기", "shop-wallet", "text", 'data-id="' + shop.id + '"')}</div>` : ""}
    ${ownedReward ? `<div class="callout reward-ready">${icon("ticket")}<span><b>${html(couponTitle(ownedReward))} 쿠폰이 있어요</b><small>${html(shop.menu[ownedReward.item ?? 0]?.[0] ?? shop.reward)} 1잔을 무료로 받을 수 있어요.</small></span>${button("바로 담기", "reward-pickup", "secondary", 'data-id="' + html(ownedReward.id) + '"')}</div>` : ""}
    ${state.profile && state.features?.includes("retention-v1") ? '<div class="store-consent-prompt"><p class="small muted">이 카페의 재방문 혜택을 앱에서 받아볼까요?</p>' + button('혜택 수신 설정', 'dialog', 'text', 'data-dialog="store-consent"') + '</div>' : ''}
    ${savedMenuSection(state, shop.id)}
    <section class="section"><div class="section-title"><h2>메뉴</h2></div><div class="card menu-list">
    ${shop.menu.map(([name, price], index) => {
      const soldOut = state.catalog[shop.id]?.[index];
      const qty = cart[index] ?? 0;
      return `<div class="menu-row"><span class="menu-icon">${icon("mark")}</span><div><b>${html(name)}</b><small>${won(price)}</small></div>
        ${soldOut ? '<span class="pill">품절</span>' : `<div class="stepper">${button("−", "quantity", "", 'data-item="' + index + '" data-change="-1" aria-label="' + html(name) + ' 수량 줄이기"' + (qty ? "" : " disabled"))}<strong>${qty}</strong>${button("+", "quantity", "", 'data-item="' + index + '" data-change="1" aria-label="' + html(name) + ' 담기"')}</div>`}
        </div>`;
    }).join("")}</div></section>
    <div class="cart-panel"><div><small>담은 메뉴 ${count}개</small><strong>${won(total)}</strong></div>
    <div class="cart-actions">${state.profile && state.features?.includes("saved-menus-v1") && count ? button("나의 메뉴 저장", "save-cart", "text") : ""}${button("픽업 요청 " + icon("arrow"), "dialog", "", 'data-dialog="order"' + (count ? "" : " disabled"))}</div></div>${benefits(state, shop.id)}`;
}

function orders(state) {
  const entries = state.profile?.orders ?? [];
  return heading("픽업 주문 내역", "매장 접수부터 픽업까지 진행 상태를 확인하세요.") +
    (entries.length ? '<div class="grid two">' + entries.map(order => {
      const shop = shopById(order.shop);
      const stage = ["submitted", "preparing", "ready", "pickedUp"].indexOf(order.status);
      return `<article class="card order-card"><div class="shop-head">${shop ? portrait(shop) : icon("bag")}<div><h3>${html(shop?.name ?? "이전 매장")}</h3><small>${dateTime.format(order.time)} · ${order.id.slice(-5).toUpperCase()}</small></div><span class="pill green">${orderLabels[order.status]}</span></div>
      ${stage >= 0 ? '<ol class="order-progress" aria-label="주문 진행 상태">' + ["요청", "제조", "준비", "픽업"].map((label, index) => '<li class="' + (index <= stage ? "reached" : "") + '"' + (index === stage ? ' aria-current="step"' : "") + '>' + label + '</li>').join("") + '</ol>' : ""}
      ${order.lines.map(line => `<div class="row"><span>${html(line.name)} × ${line.qty}</span><b>${won(line.price * line.qty)}</b></div>`).join("")}
      ${order.note ? '<p class="order-note"><b>매장 요청</b> ' + html(order.note) + '</p>' : ""}
      ${order.status === "cancelled" && order.cancelReason ? '<p class="status warn"><b>취소 사유</b> ' + html(order.cancelReason) + (order.cancelReasonNote ? ' · ' + html(order.cancelReasonNote) : '') + '</p>' : ""}
      ${order.couponId ? '<p class="applied-coupon">' + icon("ticket") + html(order.couponTitle) + (order.status === "cancelled" ? ' · 적용 취소' : order.status === "pickedUp" ? ' · 사용 완료' : ' · 적용 예정') + '</p>' : ""}${checkoutPriceLines(order)}
      <div class="controls">${order.status === "submitted" ? button("요청 취소", "confirm-cancel-order", "secondary", 'data-id="' + order.id + '"') : ""}${order.status === "pickedUp" && shop ? button("다시 담기", "repeat-order", "secondary", 'data-id="' + order.id + '"') + (state.features?.includes("saved-menus-v1") ? button("나의 메뉴 저장", "save-order", "text", 'data-id="' + order.id + '"') : "") : ""}</div></article>`;
    }).join("") + '</div>' : empty("아직 픽업 주문이 없어요.", navButton("주변 카페 보기", "cafes", "secondary")));
}

function history(state) {
  const rows = activityRows(state.profile, 50, state.historyFilter);
  return heading("이용 내역", "스탬프 적립, 적립 취소, 쿠폰 사용을 확인할 수 있어요.") +
    `<label class="select-field">매장<select id="history-filter"><option value="">전체 매장</option>${shops.map(shop =>
      `<option value="${shop.id}" ${state.historyFilter === shop.id ? "selected" : ""}>${html(shop.name)}</option>`).join("")}</select></label>
      ${rows ? '<div class="card activity">' + rows + '</div>' : empty("표시할 이용 내역이 없어요.")}`;
}

function account(state) {
  const { profile, server } = state;
  return heading("마이", "키링과 계정, 알림 설정을 관리하세요.") +
    (profile && state.features?.includes("saved-menus-v1") ? savedMenuSection(state, "", true) : "") +
    `<div class="grid two">
    ${profile ? `<section class="card panel"><div class="section-title"><h2>내 키링</h2><span class="pill ${profile.locked ? "warn" : "green"}">${profile.hasTag ? (profile.locked ? "분실 잠금 중" : "사용 중") : "미등록"}</span></div>
    <div class="keyring-preview" role="img" aria-label="무광 로열 블루 바탕에 흰색 Tag&amp;Go 로고가 있는 키링 디자인 시안"><span class="keyring-ring" aria-hidden="true"></span><div class="keyring-fob" aria-hidden="true">${icon("mark")}<span>Tag&amp;Go</span></div></div>
    <p class="small muted">휴대폰 NFC로 키링을 대면 내 계정에 바로 등록돼요. 매장에 맡길 때는 아래 연결 코드를 보여주세요.</p><p class="code">${html(profile.code)}</p>
    ${profile.hasTag ? '<p class="small muted">등록된 키링 <b>' + html(tagLabel(profile.tag)) + '</b> · ' + (profile.locked ? '분실 잠금 중' : '사용 중') + '</p>' : ""}
    ${state.registering ? '<p class="status">키링을 휴대폰 뒷면에 대 주세요. 읽으면 바로 내 계정에 등록돼요.</p>' : ""}
    <div class="controls">${profile.hasTag ? button(profile.locked ? "분실 잠금 해제" : "분실 잠금", "lock", profile.locked ? "secondary" : "danger") : (state.native ? button(icon("tag") + " 휴대폰 NFC로 키링 등록", "nfc-register") : "")}${profile.hasTag ? button(icon("tag") + " 새 키링으로 교체", "nfc-register", "secondary", profile.locked ? "" : 'disabled aria-describedby="keyring-lock-hint"') : ""}${state.registering ? button("등록 취소", "cancel-register", "text") : ""}${button(icon("scan") + " 대신 QR 사용", "show-pass", "secondary")}</div>
    ${profile.hasTag && !profile.locked ? '<p id="keyring-lock-hint" class="small muted">키링 교체는 분실 잠금을 한 뒤에 할 수 있어요.</p>' : ""}
    <details class="keyring-manual"${state.native ? "" : " open"}><summary>키링 ID 직접 입력</summary><form class="form" data-form="register-tag"><label>키링 ID (4~48자 영문·숫자)<input name="tag" maxlength="48" required placeholder="예: 04A2B3C4" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div class="controls"><button class="button secondary" type="submit">키링 등록</button>${button("체험용 키링 만들기", "demo-tag", "text")}</div></form></details></section>` : ""}
    <section class="card panel"><h2>쿠폰 만료 안내</h2><p class="small muted">설정한 기간 안에 만료되는 쿠폰을 홈과 알림에서 확인해요.</p>
      <label class="select-field">만료까지 남은 기간 <select id="reminder">${[1, 3, 7].map(n => `<option value="${n}" ${n === state.reminder ? "selected" : ""}>${n}일 이내</option>`).join("")}</select></label></section>
    ${profile && state.features?.includes("retention-v1") ? '<section class="card panel"><h2>카페별 혜택 수신</h2><p class="small muted">선택한 카페의 재방문 혜택을 앱 안에서 받아요. 기본은 받지 않음이며 언제든 바꿀 수 있어요.</p>' + button('수신 설정 관리', 'dialog', 'secondary', 'data-dialog="store-consent"') + '</section>' : ''}
    ${server && profile ? `<section class="card panel"><h2>계정 복구</h2>
      <p class="small muted">같은 서버에서 새 기기로 바꿀 때 복구 키로 적립과 쿠폰을 가져올 수 있어요.</p>
      ${button(profile.hasRecovery ? "복구 키 다시 발급" : "복구 키 발급", "dialog", "secondary", 'data-dialog="recover-key"')}</section>` : ""}
    <section class="card panel"><h2>이용 내역</h2><div class="controls">${navButton("적립 · 사용 내역", "history", "secondary")}${navButton("픽업 주문 내역", "orders", "secondary")}${profile ? button("사후 적립", "dialog", "secondary", 'data-dialog="claim"') : ""}</div></section>
    ${state.posEntry ? '<section class="card panel"><h2>매장 운영</h2><p class="small muted">점주와 직원은 매장 화면에서 태그 조회와 적립을 처리할 수 있어요.</p><a class="button secondary" href="/pos">' + icon("pos") + ' 점주 POS</a></section>' : ""}
    <details class="card settings"><summary>테스트 서버 연결</summary>
      <p class="small muted">${server ? "연결 주소 · " + html(server) : "체험 데이터는 이 기기에 저장돼요."}</p>
      <form class="form" data-form="server"><label>서버 주소<input name="url" type="url" value="${html(server)}" placeholder="http://192.168.0.10:8787" required></label>
      <button class="button" type="submit">서버 연결</button></form>${server ? button("체험 모드로 돌아가기", "demo", "secondary") : ""}</details></div>`;
}

function roiCard(state) {
  const roi = state.overview?.roi;
  if (!roi) return "";
  const [year, month] = String(roi.month ?? "").split("-");
  const monthLabel = year && month ? Number(year) + "년 " + Number(month) + "월" : "이번 달";
  const settled = roi.contribution !== null && roi.contribution !== undefined;
  const head = (title, badge = '<span class="pos-roi-badge">추정</span>') => '<div class="pos-roi-head"><div><p class="pos-roi-eyebrow">TAG&amp;GO PRO · ' + monthLabel + ' 성과</p><h2>' + title + '</h2></div>' + badge + '</div>';
  if (!planOf(state).pro) return '<section class="pos-roi pos-roi-locked" aria-label="이번 달 재방문 성과">' + head("Tag&amp;Go로 다시 온 손님", '<span class="pos-roi-locked-tag">Pro 전용</span>') +
    '<div class="pos-roi-lock"><span class="pos-roi-lock-icon">' + icon("lock") + '</span><div><b>Tag&amp;Go Pro에서 열려요</b><span>월 19,900원으로 재방문 매출 확인하기</span></div></div>' +
    '<div class="controls pos-roi-lock-actions">' + planLockActions() + '</div></section>';
  if (!roi.uses) return '<section class="pos-roi pos-roi-empty" aria-label="이번 달 재방문 성과">' + head("이번 달 재방문 성과") +
    '<p class="pos-roi-note">아직 이번 달 다시 방문 혜택 사용 기록이 없어요. 아래 <b>오늘의 고객 관리</b>에서 재방문 혜택을 만들면, 직원이 확인한 사용 기록으로 매달 성과를 계산해 드려요.</p></section>';
  const multiple = roi.multiple === null || roi.multiple === undefined ? "—" : roi.multiple > 0 ? "약 " + roi.multiple + "배" : "아직 회수 전";
  return '<section class="pos-roi" aria-label="이번 달 재방문 성과">' + head("Tag&amp;Go로 다시 온 손님") +
    '<div class="pos-roi-main"><div class="pos-roi-hero"><small>' + (settled ? "재방문 순매출(추정)" : "재방문 결제(추정)") + '</small><strong>' + won(settled ? roi.contribution : roi.revenue) +
    '</strong><span>재방문 매출(할인 후) ' + won(roi.revenue) + ' · 할인 ' + won(roi.discount) + '</span></div>' +
    '<div class="pos-roi-chips"><div><small>돌아온 고객</small><b>' + roi.customers + '<i>명</i></b></div><div><small>재방문 혜택 사용</small><b>' + roi.uses + '<i>건</i></b></div>' +
    '<div><small>구독료 대비</small><b>' + multiple + '</b><em>월 ' + won(roi.monthlyFee) + '</em></div></div></div>' +
    '<p class="pos-roi-note">' + (settled
      ? "직원이 확인한 다시 방문 혜택 사용 기록에 대상 메뉴 정가·할인·변동비를 적용한 추정치예요. 실제 추가 매출이나 순이익이 아닙니다."
      : "직원이 확인한 다시 방문 혜택 사용 기록으로 계산한 추정치예요. 혜택에 메뉴 변동비를 입력하면 공헌이익(순매출)까지 보여 드려요.") +
    ' 비교 기준은 Tag&amp;Go Pro 월 ' + won(roi.monthlyFee) + '(시연 가격)이며 실제 청구와 무관해요.</p></section>';
}

function posPrepaidPanel(state) {
  const prepaid = state.overview?.prepaid ?? {};
  const passes = prepaid.passes ?? [];
  const identified = state.found?.status === "ready" && Boolean(state.receipt);
  if (!planOf(state).pro) return `<section class="card panel pos-prepaid pos-prepaid-locked" id="pos-prepaid">
    <div class="section-title"><h2>단골 10잔 회수권</h2><span class="pill warn">Pro 전용</span></div>
    <div class="pos-lock-body"><span class="pos-lock-icon">${icon("lock")}</span><div><p class="pos-lock-lead"><b>Tag&amp;Go Pro에서 열려요</b> · <span class="nowrap">월 19,900원으로</span> 재방문 매출 확인하기</p><p class="small muted">선불 판매금은 그 자리에서 매장 매출로 남고, 차감은 적립과 별도로 관리해요.</p></div></div>
    <div class="controls pos-lock-actions">${planLockActions()}</div></section>`;
  return `<section class="card panel pos-prepaid" id="pos-prepaid">
    <div class="section-title"><h2>단골 10잔 회수권</h2><span class="pill ${(prepaid.active ?? 0) ? "green" : ""}">선불</span></div>
    <p class="small muted">10잔 선불권을 발급하고 방문할 때 1잔씩 차감해요. 판매 금액은 그 자리에서 매장 매출로 남고, 회수권 차감은 스탬프 적립과 별도예요.</p>
    <div class="pos-prepaid-metrics"><div><small>보유 회수권</small><strong>${prepaid.active ?? 0}<i>장</i></strong></div><div><small>남은 잔수</small><strong>${prepaid.remaining ?? 0}<i>잔</i></strong></div><div><small>오늘 차감</small><strong>${prepaid.usedToday ?? 0}<i>잔</i></strong></div><div><small>오늘 판매</small><strong>${won(prepaid.soldToday ?? 0)}</strong></div></div>
    ${identified ? `<div class="prepaid-actions">${button("10잔 회수권 발급", "prepaid-issue", "")}${button("회수권 1잔 차감", "prepaid-use", "secondary")}</div><p class="small muted">${html(state.found.name)} 고객에게 바로 발급·차감해요.</p>` : '<p class="small muted">위에서 고객 키링이나 QR을 조회하면 발급·차감 버튼이 열려요.</p>'}
    ${passes.length ? '<div class="pos-prepaid-list">' + passes.map(pass => `<div class="row"><div><b>${html(pass.name)}</b><small>${pass.remaining} / ${pass.total}잔 · ${dateLabel.format(pass.expires)}까지</small></div><span class="pill ${pass.remaining <= 2 ? "warn" : "green"}">${pass.remaining}잔</span></div>`).join("") + "</div>" : '<p class="small muted">사용 중인 회수권이 아직 없어요.</p>'}
  </section>`;
}

function posRadarPanel(state) {
  const radar = state.overview?.radar ?? { rows: [], total: 0, eligible: 0 };
  return `<section class="section pos-radar" aria-label="이탈 단골 레이더">
    <div class="section-title"><div><p class="eyebrow">LAPSED REGULARS</p><h2>이탈 단골 레이더</h2></div><span class="pill green">추가 비용 0원</span></div>
    <p class="small muted">평소 방문 주기보다 오래 안 온 단골이에요. 앱 내 재방문 쿠폰이라 문자·발송 비용이 들지 않아요.</p>
    <div class="radar-summary"><span>대상 단골 <b>${radar.total}명</b></span><span>혜택 수신 동의 <b>${radar.eligible}명</b></span><span>발송 비용 <b>0원</b></span></div>
    ${radar.rows.length ? '<div class="radar-rows">' + radar.rows.map(row => `<article class="radar-row"><div><b>${html(row.name)}</b><small>평균 ${row.averageDays}일 주기 · ${row.gapDays}일째 미방문 (${row.overdueDays}일 초과)</small></div><div class="radar-actions"><span class="pill ${row.consent ? "green" : ""}">${row.consent ? "수신 동의" : "수신 미동의"}</span>${button(row.consent ? "재방문 쿠폰 보내기" : "동의 필요", "lapsed-coupon", "secondary", 'data-id="' + html(row.code) + '"' + (row.consent ? "" : " disabled"))}</div></article>`).join("") + "</div>" : '<p class="small muted">지금은 평소보다 오래 안 온 단골이 없어요.</p>'}
    <p class="small muted">재방문 쿠폰은 500원 할인·14일 유효이며 유입 수수료가 0원이에요. 앱 내 혜택 수신에 동의한 고객에게만 보낼 수 있어요.</p>
  </section>`;
}

function posAutoDealPanel(state) {
  const config = state.overview?.autoDeal;
  const rules = config?.rules ?? Object.entries(autoDealNames).map(([rule, label]) => ({ rule, label, conditions: autoDealConditions[rule], enabled: false, reward: "discount", active: false, preview: false }));
  const rainDay = config?.rainDay === true;
  const preview = config?.preview;
  return `<section class="section auto-deal-panel" aria-label="자동 타임딜">
    <div class="section-title"><div><p class="eyebrow">AUTO TIME DEAL</p><h2>자동 타임딜 스위치</h2></div><span class="pill ${rules.some(rule => rule.active) ? "green" : ""}">${rules.some(rule => rule.active) ? "지금 적용 중" : "대기"}</span></div>
    <p class="small muted">바쁜 점심시간은 건드리지 않고, 한가한 시간에만 손님 홈에 혜택 배너가 열려요. 배너에서 받은 쿠폰은 매장에서 사용해요.</p>
    ${preview ? `<p class="status green">미리보기 30분 동안 손님 홈에 배너가 표시돼요. ${button("미리보기 끄기", "auto-deal-preview", "text", 'data-value=""')}</p>` : ""}
    <div class="auto-deal-rows">${rules.map(rule => `<article class="auto-deal-row ${rule.enabled ? "on" : ""}">
      <div class="auto-deal-copy"><b>${html(rule.label)}</b><small>${html(rule.conditions)}</small>
        <div class="auto-deal-rewards" role="group" aria-label="${html(rule.label)} 혜택">${Object.entries(autoDealRewards).map(([kind, label]) => button(label, "auto-deal-reward", rule.reward === kind ? "selected" : "", 'data-value="' + rule.rule + '" data-item="' + kind + '" aria-pressed="' + (rule.reward === kind) + '"')).join("")}</div>
        ${rule.rule === "rain" ? `<p class="small muted">오늘 비 소식: ${rainDay ? "비 오는 날로 설정됨" : "아직 설정 안 됨"} ${button(rainDay ? "오늘 비 아님으로" : "오늘 비 오는 날로", "rain-day", "text", 'data-change="' + (!rainDay) + '"')}</p>` : ""}
      </div>
      <div class="auto-deal-actions"><span class="pill ${rule.active ? "green" : rule.preview ? "warn" : ""}">${rule.active ? "지금 적용 중" : rule.preview ? "미리보기 중" : rule.enabled ? "조건 대기" : "꺼짐"}</span>
        ${button(rule.enabled ? "스위치 끄기" : "스위치 켜기", "auto-deal-toggle", rule.enabled ? "secondary" : "", 'data-value="' + rule.rule + '" data-change="' + (!rule.enabled) + '" aria-pressed="' + rule.enabled + '"')}
        ${button("지금 미리보기", "auto-deal-preview", "text", 'data-value="' + rule.rule + '"')}
      </div></article>`).join("")}</div>
    <p class="small muted">비 오는 날 규칙은 점주가 오늘 비 소식을 확인해 켜면 그날 자동으로 적용돼요.</p></section>`;
}

function posReportPanel(state) {
  const report = state.overview?.report;
  if (!report) return `<section class="section pos-report"><div class="section-title"><div><p class="eyebrow">DAILY CLOSE</p><h2>점주 안심 마감 리포트</h2></div></div><p class="small muted">마감 리포트를 불러오지 못했어요. 새로고침해 주세요.</p></section>`;
  const anomalies = report.anomalies ?? [];
  return `<section class="section pos-report" aria-label="오늘 마감 리포트">
    <div class="section-title"><div><p class="eyebrow">DAILY CLOSE</p><h2>점주 안심 마감 리포트</h2></div><span class="pill ${report.healthy ? "green" : "warn"}">${report.healthy ? "이상 없음" : "확인 필요 " + anomalies.length + "건"}</span></div>
    <p class="small muted">오늘 적립·쿠폰·회수권·취소를 한눈에 정리했어요. 자리를 비운 사이의 이상 적립도 함께 확인하세요.</p>
    <div class="report-metrics"><div><small>적립</small><strong>${report.stamps}<i>잔</i></strong><em>${report.stampCount}건</em></div><div><small>쿠폰 사용</small><strong>${report.coupons}<i>건</i></strong><em>${won(report.couponValue ?? 0)}</em></div><div><small>회수권 차감</small><strong>${report.prepaidUsed}<i>잔</i></strong><em>발급 ${report.prepaidIssued}장</em></div><div><small>적립 취소</small><strong>${report.cancelled}<i>건</i></strong><em>픽업 완료 ${report.pickedUp}건</em></div></div>
    ${anomalies.length ? '<div class="report-alerts">' + anomalies.map(item => `<div class="report-alert"><span class="report-alert-icon">${icon("bell")}</span><div><b>${html(item.member)}</b><small>${html(item.message)}</small></div><span class="pill warn">이상 징후</span></div>`).join("") + "</div>" : '<p class="status green">짧은 시간 연속 적립·반복 취소 같은 이상 징후가 없었어요.</p>'}
    <p class="small muted">10분 안 같은 고객 적립 3회 이상, 같은 고객 적립 취소 2회 이상을 표시해요. 실제 부정 여부는 영수증과 함께 확인해 주세요.</p></section>`;
}

const toggleSwitch = (action, on, label, attrs = "") => `<button type="button" class="switch ${on ? "on" : ""}" data-action="${action}" data-change="${!on}" aria-pressed="${on}" aria-label="${label} ${on ? "끄기" : "켜기"}" ${attrs}><span aria-hidden="true"></span><b>${on ? "ON" : "OFF"}</b></button>`;

// 미리보기 문구의 두 번째 문장(혜택 부분)을 로열 블루로 강조한다.
const goldenPreviewMessage = message => {
  const text = String(message ?? "");
  const index = text.indexOf(", ");
  if (index < 0) return "<strong>" + html(text) + "</strong>";
  return html(text.slice(0, index + 1)) + "<br><strong>" + html(text.slice(index + 2)) + "</strong>";
};

function posGoldenPanel(state) {
  const golden = state.overview?.goldenCare;
  if (!golden) return "";
  const on = golden.enabled;
  const cafe = shopById(state.staff?.shop);
  const sendable = golden.targets.filter(row => row.consent && !row.coupon && !row.usedAt);
  const preview = sendable[0] ?? golden.targets.find(row => row.consent) ?? golden.targets[0];
  const canSend = on && Boolean(preview) && sendable.includes(preview);
  // 미리보기는 실제로 보낼 고객의 문구를 서버와 같은 규칙으로 계산해 보여 준다.
  const message = preview && cafe ? goldenCareMessage(cafe, golden.reward, preview.firstAt, Date.now()) : golden.message;
  const note = !on ? "스위치를 켜면 알림을 보낼 수 있어요."
    : !preview ? "지금은 첫 방문 후 48시간 안에 있는 고객이 없어요."
    : !canSend ? html(preview.name) + "님은 이미 알림을 받았어요. 새 첫 방문 고객이 생기면 바로 보낼 수 있어요."
    : "실제 고객 앱에 표시되는 메시지예요.";
  return `<section class="section pos-golden" aria-label="48시간 첫 방문 골든타임 케어">
    <article class="gcare-card">
      <div class="gcare-top">
        <div class="gcare-copy"><p class="gcare-eyebrow">골든타임 케어</p><h2 class="gcare-title">48시간 첫 방문 골든타임 케어&nbsp;<b class="gcare-state">${on ? "ON" : "OFF"}</b></h2></div>
        ${toggleSwitch("golden-toggle", on, "48시간 첫 방문 골든타임 케어")}
      </div>
      <p class="gcare-lead">첫 방문 후 48시간 안에 다시 오도록 두 번째 방문 혜택을 앱으로 보내요. 문자·발송 비용은 0원이에요.</p>
      <div class="gcare-main">
        <div class="gcare-stats">
          <div class="gcare-stats-head"><p>이번 골든타임 케어 현황</p>${sparklineArt("golden")}</div>
          <div class="gcare-metrics">
            <div><small>대상 고객</small><strong>${golden.targetCount}<i>명</i></strong></div>
            <div><small>보낸 쿠폰</small><strong>${golden.issued}<i>장</i></strong></div>
            <div class="gcare-metric-hero"><small>사용</small><strong>${golden.used}<i>건</i></strong></div>
          </div>
        </div>
        <div class="gcare-rewards" role="group" aria-label="골든타임 혜택">${golden.rewards.map(reward => button(reward.label, "golden-reward", golden.reward === reward.key ? "selected" : "", 'data-value="' + reward.key + '" aria-pressed="' + (golden.reward === reward.key) + '"')).join("")}</div>
      </div>
      <div class="gcare-preview">
        <div class="gcare-preview-head"><span class="gcare-bell">${icon("bell")}</span><b>고객 알림 미리보기</b><span class="gcare-preview-state">${on ? (canSend ? "발송 대기" : "확인") : "꺼짐"}</span></div>
        <div class="gcare-preview-body">
          <span class="gcare-preview-art" aria-hidden="true">${latteArt("golden")}</span>
          <div class="gcare-preview-text">
            <p class="gcare-preview-to">${preview ? "받는 고객 · <b>" + html(preview.name) + "</b> · " + preview.hoursLeft + "시간 남음" : "받는 고객 없음"}</p>
            <p class="gcare-preview-message">${goldenPreviewMessage(message)}</p>
          </div>
        </div>
        ${button(icon("bell") + " 알림 보내기", "golden-issue", "gcare-preview-cta", canSend ? 'data-id="' + html(preview.code) + '"' : "disabled")}
        <p class="gcare-preview-note">${note}</p>
      </div>
      ${golden.targets.length ? '<div class="golden-targets">' + golden.targets.map(row => `<div class="golden-target"><div><b>${html(row.name)}</b><small>${row.hoursLeft}시간 남음 · 앱 내 혜택 ${row.consent ? "수신 동의" : "미동의"}</small></div><div class="golden-target-actions">${row.coupon ? '<span class="pill green">발급 완료</span>' : row.usedAt ? '<span class="pill">사용 완료</span>' : button(row.consent ? "쿠폰 보내기" : "동의 필요", "golden-issue", "secondary", 'data-id="' + html(row.code) + '"' + (row.consent && on ? "" : " disabled") + ' aria-label="' + html(row.name) + ' 골든타임 쿠폰 보내기"')}</div></div>`).join("") + "</div>" : '<p class="small muted">지금은 첫 방문 후 48시간 안에 있는 고객이 없어요. 켜 두면 새 첫 방문 고객이 자동으로 올라와요.</p>'}
    </article>
  </section>`;
}

function posCrossPanel(state) {
  const cross = state.overview?.crossClub;
  if (!cross) return "";
  const on = cross.enabled;
  const art = ["mark", "bread", "bean"];
  return `<section class="section pos-cross" aria-label="동네 카페 연합 크로스 쿠폰">
    <article class="gcare-card">
      <div class="gcare-top">
        <div class="gcare-copy"><p class="gcare-eyebrow">동네 카페 연합</p><h2 class="gcare-title">동네 카페 연합 크로스 쿠폰&nbsp;<b class="gcare-state">${on ? "ON" : "OFF"}</b></h2></div>
        ${toggleSwitch("cross-toggle", on, "동네 카페 연합 크로스 쿠폰 참여")}
      </div>
      <p class="gcare-lead">우리 매장에서 스탬프를 적립한 고객에게 제휴 매장 ${won(cross.discount)} 할인 쿠폰을 이어 줘요. 참여 매장끼리만 발급되고, 우리 매장 적립·쿠폰 사용은 그대로예요.</p>
      <div class="gcare-main">
        <div class="cross-club-strip" aria-label="연합 참여 매장">${cross.shops.map((cafe, index) => `<div class="cross-club-shop${cafe.enabled ? "" : " off"}${cafe.ours ? " ours" : ""}"><span class="cross-club-shop-icon">${icon(art[index % art.length])}${cafe.enabled ? '<i class="cross-club-check">' + icon("check") + "</i>" : ""}</span><b>${html(cafe.name)}</b><small>${html(cafe.area)}</small><em>${cafe.ours ? "우리 매장" : cafe.enabled ? "참여 중" : "미참여"}</em></div>`).join('<span class="cross-club-link" aria-hidden="true"></span>')}</div>
        <div class="gcare-stats">
          <div class="gcare-stats-head"><p>크로스 쿠폰 발급 현황</p>${sparklineArt("cross")}</div>
          <div class="gcare-metrics four">
            <div><small>보낸 쿠폰</small><strong>${cross.issued}<i>장</i></strong></div>
            <div><small>오늘 발급</small><strong>${cross.issuedToday}<i>장</i></strong></div>
            <div><small>우리 매장 사용</small><strong>${cross.used}<i>건</i></strong></div>
            <div class="gcare-metric-hero"><small>오늘 사용</small><strong>${cross.usedToday}<i>건</i></strong></div>
          </div>
        </div>
      </div>
      <div class="gcare-partner"><span class="cross-ticket" aria-hidden="true"><span class="cross-ticket-head">COUPON</span><span class="cross-ticket-body"><strong>${won(cross.discount)}</strong><em>할인</em></span></span><p>${cross.partner ? html(cross.partner.name) + "(" + html(cross.partner.area) + ") 매장과 이어져 있어요." : "다른 매장이 참여를 켜면 이어집니다."} 손님 홈의 <b>동네 카페 연합 크로스 쿠폰</b> 카드에서 바로 받아요.</p></div>
    </article>
  </section>`;
}

function pos(state) {
  const { staff, found, server, selectedTag, receipt, posNote, catalog, overview, issued, soundEnabled } = state;
  const shop = shopById(staff?.shop);
  if (!shop) return brandPill("Tag&Go FOR CAFE POS") + heading("Tag&Go 점주 POS", server ? "카운터의 매장과 POS PIN을 선택하세요." : "매장을 선택하고 적립을 체험하세요.") +
    `<form class="card form form-narrow" data-form="pos"><label>매장<select name="shop">${shops.map(shop => '<option value="' + shop.id + '">' + html(shop.name) + '</option>').join("")}</select></label>
      ${server ? '<label>POS PIN<input name="pin" type="password" inputmode="numeric" required autocomplete="off"></label>' : ""}
      <button class="button" type="submit">POS 열기</button>${state.posEntry ? button("체험 모드로 점주 화면 열기", "pos-demo", "secondary") : ""}</form>${state.posEntry ? '<p class="small muted">웹 체험판에서는 PIN 없이 시연 매장으로 점주 화면을 열 수 있어요.</p>' : ""}`;
  const scanPanel = `<section class="card panel">
    <div class="section-title"><h2>고객 조회 · NFC 태그</h2>${button("새 조회", "clear-scan", "text")}</div>
    <p class="small muted">키링을 리더기에 대거나 고객 QR을 스캔하세요. 코드 입력도 가능해요.</p>
    <form class="inline-form" data-form="tag"><label>키링 ID 또는 QR 코드<input name="tag" maxlength="64" value="${html(selectedTag)}" required autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button type="submit" class="button secondary">조회</button></form>
    ${!server || state.native ? `<div class="controls">${server ? "" : button("체험 키링 태그", "sample", "secondary")}${state.native ? button("휴대폰 NFC로 읽기", "native-scan", "secondary") : ""}</div>` : ""}
    ${posNote ? '<p class="status green">' + html(posNote) + '</p>' : ""}
    ${found?.status === "unregistered" ? `<form class="form" data-form="register"><p class="status">등록되지 않은 키링이에요.</p><label>고객 연결 코드<input name="code" maxlength="10" minlength="10" required autocomplete="off"></label><button type="submit" class="button">키링 등록</button></form>` : ""}
    ${found?.status === "locked" ? '<p class="status warn">분실 잠금 중인 키링이에요. 고객 QR을 받아 주세요.</p>' : ""}
    ${found?.status === "ready" ? `<div class="status green"><b>${html(found.name)}</b><small>${html(shop.name)} 스탬프 ${found.stamps} / ${shop.goal}</small></div>
      ${!found.selectedCoupon ? `<form class="inline-form" data-form="stamp"><label>음료 수량<input name="qty" type="number" min="1" max="20" inputmode="numeric" required value="${receipt?.qty ?? 1}"></label><button id="pos-stamp-submit" class="button" type="submit">적립 승인</button></form>` : '<p class="small active-benefit">고객이 QR에서 선택한 쿠폰을 확인해 주세요.</p>'}
      ${found.coupons.filter(coupon => !found.selectedCoupon || coupon.id === found.selectedCoupon).map(coupon => button((coupon.kind && coupon.kind !== "reward" ? html(coupon.title) : "쿠폰 사용") + " · " + dateLabel.format(coupon.expires) + "까지", "confirm-redeem", "secondary", 'data-id="' + html(coupon.id) + '"')).join("")}` : ""}
    </section>`;
  const waiting = (overview.orders ?? []).filter(order => order.status === "submitted");
  const nextStep = { submitted: ["preparing", "접수하기"], preparing: ["ready", "픽업 준비 완료"], ready: ["pickedUp", "결제·픽업 확인"] };
  const orderRows = (overview.orders ?? []).map(order => {
    const [next, label] = nextStep[order.status];
    return `<div class="pos-order"><div><b>${html(order.name)}</b><small>${order.id.slice(-5).toUpperCase()} · ${orderLabels[order.status]}</small></div>
      <p>${order.lines.map(line => html(line.name) + ' × ' + line.qty).join(" · ")}</p>
      ${order.couponId ? '<p class="applied-coupon">' + icon("ticket") + html(order.couponTitle) + ' · −' + won(order.discountAmount) + '</p><p class="small">매장 결제 ' + won(order.total) + '</p>' : ""}
      ${order.note ? '<p class="order-note"><b>매장 요청</b> ' + html(order.note) + '</p>' : ""}
      <div class="controls">${button(label, "order-step", "", 'data-id="' + order.id + '" data-value="' + next + '"')}${button("거절", "order-step", "secondary", 'data-id="' + order.id + '" data-value="cancelled"')}</div></div>`;
  }).join("");
  const sales = (overview.sales ?? []).map(sale => `<div class="row"><div><b>${html(sale.name)} · ${sale.qty}개</b><small>${dateTime.format(sale.time)} · ${sale.cancelled ? "취소됨" : sourceLabels[sale.source]}</small></div>
    ${sale.reversible ? button("적립 취소", "confirm-reverse", "secondary", 'data-id="' + html(sale.id) + '"') : ""}</div>`).join("");
  const tab = ["counter", "care", "deals", "report"].includes(state.posTab) ? state.posTab : "counter";
  const tabButton = (id, label) => button(label, "pos-tab", tab === id ? "selected" : "", 'data-value="' + id + '" aria-pressed="' + (tab === id) + '"');
  const plan = planOf(state);
  const planBar = `<div class="pos-plan-bar ${plan.pro ? "pro" : "free"}">${planBadge(state)}<span class="small">${plan.pro ? "재방문 매출 기능 7종을 모두 쓰고 있어요." : "기본 적립·쿠폰·픽업 주문 확인만 쓰는 중이에요."}</span>${button(plan.pro ? "플랜 보기" : "Pro로 업그레이드", "dialog", "text", 'data-dialog="plan"')}</div>`;
  return brandPill("Tag&Go FOR CAFE POS") + heading(shop.name + " POS", "키링 태그로 적립하거나 픽업 주문을 바로 처리하세요.") +
    `<div class="controls pos-shortcuts">${button(icon("scan") + " 고객 조회 입력", "counter-focus", "secondary")}${button(icon("bell") + (soundEnabled ? " 주문 알림음 켜짐" : " 주문 알림음 꺼짐"), "toggle-sound", "secondary", 'aria-pressed="' + soundEnabled + '"')}</div>` +
    `${waiting.length ? '<div class="pos-order-alert" role="alert" aria-live="assertive"><span class="pos-order-alert-icon">' + icon("bell") + '</span><span><b>새 픽업 주문 ' + waiting.length + '건</b><small>접수 대기 중이에요. 새 주문이 들어오면 알림음과 배지로 알려 드려요.</small></span>' + button("접수 대기 보기", "focus-orders", "secondary") + '</div>' : ""}${roiCard(state)}` +
    `<div class="pos-metrics">${[["적립 고객", overview.customers ?? 0, "명"], ["재적립 고객", overview.returning ?? 0, "명"], ["사용 쿠폰", overview.usedCoupons ?? 0, "장"]].map(([label, count, unit]) => `<div class="card"><small>${label}</small><strong>${count}<small>${unit}</small></strong></div>`).join("")}</div>
    <div class="segmented pos-tabs" role="tablist" aria-label="점주 POS 메뉴">${tabButton("counter", "카운터")}${tabButton("care", "단골 케어")}${tabButton("deals", "타임딜·캠페인")}${tabButton("report", "마감 리포트")}</div>${planBar}
    ${tab === "counter" ? `<div class="grid two pos-panels">${scanPanel}
    <section class="card panel" id="pos-orders"><div class="section-title"><h2>픽업 주문${waiting.length ? " " + waiting.length : ""}</h2>${button("새로고침", "refresh", "text")}</div>
      ${orderRows || '<p class="muted small">처리할 픽업 주문이 없어요.</p>'}</section>
    <section class="card panel"><h2>사후 적립 코드 발행</h2><p class="small muted">누락된 적립의 결제 내역을 확인한 뒤 발행하세요.</p>
      <form class="inline-form" data-form="issue"><label>적립 음료 수량<input name="qty" type="number" min="1" max="20" required value="1"></label><button class="button secondary" type="submit">코드 발행</button></form>
      ${issued ? `<p class="code">${html(issued.code)}</p><small>${dateLabel.format(issued.expires)}까지 1회 사용</small>` : ""}</section>
    <section class="card panel"><h2>최근 적립</h2>${sales || '<p class="muted small">최근 적립 거래가 여기에 표시돼요.</p>'}</section>
    <section class="card panel"><h2>메뉴 품절 관리</h2><div>${shop.menu.map(([name], index) => {
      const sold = catalog[shop.id]?.[index];
      return `<div class="row"><div><b>${html(name)}</b><small>${sold ? "품절" : "판매 중"}</small></div>${button(sold ? "판매 재개" : "품절 처리", "availability", "secondary", 'data-item="' + index + '"')}</div>`;
    }).join("")}</div>${button("POS 로그아웃", "logout", "secondary")}</section></div>${posPrepaidPanel(state)}` : !plan.pro ? planLock(state, planLockSpecs[tab] ?? planLockSpecs.care) : tab === "care" ? `${posGoldenPanel(state)}${retentionPanel(state)}${posRadarPanel(state)}` : tab === "deals" ? `${posAutoDealPanel(state)}${posCrossPanel(state)}${campaignPanel(state)}` : posReportPanel(state)}`;
}

function posShell(state) {
  return `<header class="site-header pos-header"><div class="topbar">
    <span class="brand"><span class="brand-mark">${icon("mark")}</span><span class="brand-copy"><span class="brand-name">Tag&amp;Go</span><span class="brand-tag">FOR CAFE POS</span></span></span>
    <div class="top-actions">${planBadge(state, "header")}<span class="mode">점주 전용 화면</span></div></div></header><main id="main">${pos(state)}</main>
    <footer class="site-footer"><span class="footer-brand">${icon("mark")}Tag&amp;Go POS</span><span>카운터 전용 화면</span></footer>`;
}

export function shell(state) {
  const { page, profile, reminder, server } = state;
  // 점주 POS로 열렸을 때는 손님용 탭·헤더 없이 POS 전용 화면만 그립니다.
  if (page === "pos") return posShell(state);
  const views = { home, cafes, coupons: wallet, account, shop: shopPage, orders, history, pos };
  const tabs = [["home", "home", "홈"], ["cafes", "map", "주변 카페"], ["coupons", "ticket", "쿠폰함"], ["account", "user", "마이"]];
  const active = page === "shop" ? "cafes" : ["history", "orders"].includes(page) ? "account" : page;
  const alerts = usableCoupons(profile).filter(coupon => coupon.expires <= Date.now() + reminder * 86400000).length;
  const nav = `<nav class="nav" aria-label="주 메뉴">${tabs.map(([id, symbol, label]) => button(icon(symbol) + "<span>" + label + "</span>", "navigate", "nav-item", 'data-page="' + id + '"' + (active === id ? ' aria-current="page"' : ""))).join("")}</nav>`;
  return `<header class="site-header"><div class="topbar">
    <button class="brand" type="button" data-action="navigate" data-page="home" aria-label="Tag&amp;Go 홈"><span class="brand-mark">${icon("mark")}</span><span class="brand-copy"><span class="brand-name">Tag&amp;Go</span><span class="brand-tag">${page === "pos" ? "FOR CAFE POS" : "CAFE MEMBERSHIP"}</span></span></button>
    ${nav}<div class="top-actions">${!server ? '<span class="mode">체험 모드</span>' : ""}
      <button type="button" class="icon-button has-alert" data-action="dialog" data-dialog="alerts" aria-label="알림${alerts ? ' ' + alerts + '건' : ''}">${icon("bell")}${alerts ? "<i></i>" : ""}</button></div>
    </div></header><main id="main">${views[page](state)}</main>
    <footer class="site-footer"><span class="footer-brand">${icon("mark")}Tag&amp;Go</span><span>동네 카페 NFC 스탬프 · 픽업 멤버십</span></footer>`;
}

export function dialogContent(state) {
  const dialog = state.dialog;
  const shop = shopById(state.shop);
  const coupon = state.profile?.coupons.find(entry => entry.id === dialog.id);
  switch (dialog.kind) {
    case "plan": {
      const plan = planOf(state);
      const freePoints = ["NFC·QR 스탬프 적립과 쿠폰 사용", "카운터 픽업 주문 확인·처리", "메뉴 품절 관리와 사후 적립 코드", "최근 적립·방문 고객 수 확인"];
      const proPoints = [
        ["이번 달 재방문 순매출 ROI", "혜택 사용 기록으로 순매출과 구독료 대비 배수를 계산해요."],
        ["단골 10잔 선불 회수권", "선불 판매금은 그 자리에서 매출로, 차감은 적립과 별도로 관리해요."],
        ["자동 타임딜", "비 오는 날·한가한 시간에 손님 홈 배너와 쿠폰이 자동으로 켜져요."],
        ["이탈 단골 레이더", "오래 안 온 단골에게 앱 내 재방문 쿠폰을 원클릭으로 보내요."],
        ["점주 안심 마감 리포트", "적립·쿠폰·회수권·취소와 이상 징후를 하루 마감에 정리해요."],
        ["48시간 골든타임 케어", "첫 방문 후 48시간 안에 두 번째 방문 혜택을 앱으로 보내요."],
        ["동네 카페 연합 크로스 쿠폰", "이웃 매장과 스탬프를 이어 1,000원 할인 쿠폰을 주고받아요."],
      ];
      const planCta = tier => plan.tier === tier ? '<p class="plan-current">' + icon("check") + ' 현재 이용 중</p>'
        : tier === "pro" ? button("14일 무료 체험 시작", "plan-trial", "wide") + button("바로 Pro로 전환", "plan-set", "text wide", 'data-value="pro"')
        : button("Free로 전환", "plan-set", "secondary wide", 'data-value="free"');
      return ["구독 플랜", `<div class="plan-compare">
        <article class="plan-card${plan.pro ? "" : " current"}"><p class="plan-name">Free</p><p class="plan-price">0원</p><p class="plan-detail">평생 무료 · 기본 적립과 픽업 확인</p>
          <ul class="plan-list">${freePoints.map(point => "<li>" + icon("check") + "<span>" + point + "</span></li>").join("")}</ul>${planCta("free")}</article>
        <article class="plan-card pro${plan.pro ? " current" : ""}"><span class="plan-recommend">추천</span><p class="plan-name">Tag&amp;Go Pro</p><p class="plan-price">월 19,900원</p><p class="plan-detail">14일 무료 체험 · 언제든 해지</p>
          <ul class="plan-list pro">${proPoints.map(([title, detail]) => "<li>" + icon("check") + "<span><b>" + title + "</b><small>" + detail + "</small></span></li>").join("")}</ul>${planCta("pro")}</article></div>
        <p class="small muted plan-note">지금은 <b>${plan.badge}</b> 상태예요. 이 화면에서 Free ↔ Pro를 버튼 한 번으로 오가며 잠금 화면과 해금 화면을 모두 확인할 수 있어요. 19,900원은 시연 가격이고 실제 청구는 없어요.</p>`];
    }
    case "retention-trial": {
      const trial = state.overview.retention?.trial;
      return ["Tag&Go Pro 유료 파일럿", `<div class="pilot-plan-box"><div class="retention-brand"><span class="retention-logo">${icon("mark")}</span><strong>Tag&amp;Go Pro</strong><span class="pill green">월 19,900원</span></div><p class="small muted">두 번째 방문·단골 재방문 혜택을 직접 만들고 성과를 확인할 수 있는 점주 전용 플랜이에요.</p><ul class="pilot-benefits"><li>두 번째 방문 / 뜸해진 단골 재방문 혜택 무제한 등록</li><li>재방문 혜택 유입 수수료 0원</li><li>매장 이용 고객·재방문 현황 실시간 조회</li></ul></div><p class="small muted">현재 파일럿 테스트 환경에서는 실제 카드 청구 없이 확인 후 즉시 활성화되며, 종료 후에도 기본 적립과 기존 발급 쿠폰은 유지돼요.</p>` + (trial?.status === 'available' ? '<form class="form" data-form="retention-trial"><label class="checkbox-label"><input name="accepted" type="checkbox" required>Tag&amp;Go Pro 유료 파일럿 이용 조건을 확인했습니다</label><button class="button" type="submit">유료 파일럿 시작하기</button></form>' : '<p class="status green">' + (trial?.status === 'active' ? 'Tag&amp;Go Pro 유료 파일럿을 이용 중이에요. ' + dateTime.format(trial.endsAt) + '까지 재방문 혜택을 만들 수 있어요.' : '유료 파일럿 이용 기간이 종료됐어요.') + '</p>')];
    }
    case "store-consent": return ["카페별 혜택 수신", '<p class="small muted">선택한 카페의 맞춤 혜택을 앱 안에서 표시하는 데 동의합니다. 문자·카카오톡 수신 동의와는 별개이며, 다른 카페에 내 이용 내역을 제공하지 않아요. 받지 않아도 적립·기존 쿠폰을 이용할 수 있어요.</p><div class="consent-list">' + shops.map(cafe => {
      const enabled = state.profile.storeConsents?.[cafe.id]?.enabled === true;
      return '<div class="consent-row"><div><b>' + html(cafe.name) + '</b><small>' + (enabled ? '앱 내 혜택 받는 중' : '받지 않음') + '</small></div>' + button(enabled ? '받지 않기' : '혜택 받기', 'store-consent', 'secondary', 'data-id="' + cafe.id + '" data-value="' + (!enabled) + '" aria-label="' + html(cafe.name) + (enabled ? ' 혜택 받지 않기' : ' 혜택 받기') + '"') + '</div>';
    }).join('') + '</div>'];
    case "pass": {
      const usable = state.pass && state.pass.expires > Date.now();
      const selected = state.profile?.coupons.find(entry => entry.id === (state.pass?.coupon || state.pass?.requestedCoupon));
      return [selected ? "쿠폰 사용 QR" : "매장에 보여줄 QR", `${selected ? '<div class="selected-coupon"><p class="benefit-shop">' + html(shopById(selected.shop)?.name) + '</p><h3>' + html(couponTitle(selected)) + '</h3><p class="small muted">' + couponTerms(selected) + '</p><p class="small muted">' + dateTime.format(selected.expires) + '까지</p></div>' : '<p class="muted">적립할 때 직원에게 QR 또는 아래 코드를 보여주세요.</p>'}
        ${selected && !state.pass.coupon ? '<p class="small muted">직원에게 이 쿠폰을 사용한다고 함께 알려주세요.</p>' : ""}
        ${usable ? `<div class="qr-box"><canvas id="pass-qr" width="232" height="232" role="img" aria-label="${selected ? "쿠폰 사용 QR 코드" : "적립용 QR 코드"}"></canvas></div>
          <p class="code qr-code">${html(state.pass.code)}</p><p class="small muted">한 번 사용하거나 <b id="qr-timer"></b>이 지나면 만료돼요.</p>` : '<p class="status warn">새 QR을 발급해 주세요.</p>'}
        ${button("새 QR 발급", "show-pass", "secondary wide", selected ? 'data-coupon="' + html(selected.id) + '"' : "")}`];
    }
    case "coupon": {
      const cafe = shopById(coupon?.shop);
      return ["쿠폰 사용 안내", `<p><b>${html(cafe.name)} · ${html(couponTitle(coupon))}</b></p><p class="muted">${couponTerms(coupon)}</p><p class="muted">매장에서 키링을 태그하거나 QR을 보여주세요. 직원이 확인하면 쿠폰이 1회 차감돼요.</p>
        ${button(icon("scan") + " QR 보여주기", "show-pass", "wide")}`];
    }
    case "alerts": {
      const list = usableCoupons(state.profile).filter(entry => entry.expires <= Date.now() + state.reminder * 86400000);
      return ["쿠폰 만료 알림", list.length ? list.map(entry => `<div class="row"><div><b>${html(shopById(entry.shop).name)}</b><small>${dateLabel.format(entry.expires)}까지</small></div><span class="pill warn">${deadline(entry.expires)}</span></div>`).join("") + navButton("쿠폰함 보기", "coupons", "wide") : '<p class="muted">설정한 기간 안에 만료되는 쿠폰이 없어요.</p>'];
    }
    case "claim": return ["사후 적립", `<p class="muted">결제한 매장에서 받은 코드를 입력하세요. 발행일로부터 7일 안에 한 번 사용할 수 있어요.</p>
      <form class="form" data-form="claim"><label>사후 적립 코드<input name="code" placeholder="RC-…" maxlength="32" required autocomplete="off" autocapitalize="characters"></label><button class="button" type="submit">적립하기</button></form>`];
    case "restore": return ["복구 키로 로그인", `<p class="muted">원래 사용하던 테스트 서버에 연결한 상태에서 복구 키를 입력하세요.</p>
      <form class="form" data-form="restore"><label>복구 키<input name="key" maxlength="64" required autocomplete="off" autocapitalize="characters"></label><button class="button" type="submit">계정 복구</button></form>`];
    case "recover-key": return ["계정 복구 키", state.recoveryKey ? `<p class="muted">새 기기에서 이 키로 로그인할 수 있어요. 본인만 볼 수 있는 곳에 보관하세요.</p><label class="form">복구 키<input class="code" readonly value="${html(state.recoveryKey)}"></label>`
      : `<p class="muted">${state.profile?.hasRecovery ? "새 키를 발급하면 이전 키가 만료돼요." : "기기를 바꿔도 스탬프와 쿠폰을 복원할 수 있어요."}</p>${button("복구 키 발급", "recover-key", "wide")}`];
    case "lock": return [state.profile.locked ? "분실 잠금 해제" : "키링 분실 잠금", `<p class="muted">${state.profile.locked ? "이 키링으로 다시 적립하고 쿠폰을 사용할 수 있어요." : "키링 사용이 중지돼요. 적립과 쿠폰은 계정에 보관됩니다."}</p>${button(state.profile.locked ? "잠금 해제하기" : "잠그기", "lock", "wide")}`];
    case "order": {
      const quote = state.orderQuote;
      return ["픽업 요청 확인", `<p><b>${html(shop.name)} · 매장 결제</b></p>
        ${quote.lines.map(line => `<div class="row"><span>${html(line.name)} × ${line.qty}</span><b>${won(line.price * line.qty)}</b></div>`).join("")}
        ${state.features?.includes("pickup-coupons-v1") ? `<section class="checkout-coupon"><label for="order-coupon">쿠폰 적용</label><select id="order-coupon" aria-label="쿠폰 적용"><option value="">쿠폰 사용 안 함</option>${quote.candidates.map(coupon => '<option value="' + html(coupon.id) + '"' + (quote.coupon?.id === coupon.id ? ' selected' : '') + (coupon.reason ? ' disabled' : '') + '>' + html(coupon.title) + ' · ' + (coupon.reason ? html(coupon.reason) : '−' + won(coupon.discountAmount)) + '</option>').join("")}</select><p class="small muted">${quote.coupon ? html(shop.menu[quote.coupon.item][0]) + " 1개" + (quote.coupon.minPurchase ? " · 할인 전 " + won(quote.coupon.minPurchase) + " 이상 구매" : " 교환") + " · 1장 적용" : "담은 메뉴와 구매 조건에 맞는 보유 쿠폰을 선택하세요."}</p>${quote.coupon ? '<details class="checkout-terms"><summary>쿠폰 사용·취소 안내</summary><p class="small muted">사용 가능한 보유 쿠폰 중 할인 금액이 가장 큰 쿠폰을 먼저 제안해요. 주문 요청 때 유효한 쿠폰은 진행 중인 이 주문에만 적용하고, 직원의 결제·픽업 확인 뒤 사용 처리해요. 취소하면 유효기간이 남은 쿠폰을 다시 쓸 수 있어요.</p></details>' + (quote.coupon.campaignType === "first" ? '<p class="small muted">첫 방문 여부를 매장에서 다시 확인해요.</p>' : '') : ""}</section>` : '<p class="small muted">이 매장은 앱 주문 시 쿠폰 적용을 지원하지 않아요. 쿠폰함의 매장 QR 사용을 이용해 주세요.</p>'}
        ${checkoutPriceLines(quote)}<p class="small muted checkout-stamps">결제·픽업 확인 후 유상 음료 ${quote.stampQty}개 적립 예정</p>
        <label class="form">매장 요청사항 (선택)<textarea id="order-note" aria-label="매장 요청사항 (선택)" maxlength="100" placeholder="예: 일회용 빨대는 빼 주세요">${html(state.orderNotes[shop.id] ?? "")}</textarea></label><p class="small muted">요청 가능 여부는 매장에서 확인해요.</p><p class="muted">매장 접수 후 제조가 시작돼요. 픽업할 때 결제해 주세요.</p>${button("픽업 요청 보내기", "place-order", "wide checkout-submit")}`];
    }
    case "repeat-order": {
      const quote = state.repeatQuote;
      const cafe = shopById(quote.shop);
      return [quote.saved ? "나의 메뉴 담기" : "이전 메뉴 다시 담기", `<p><b>${html(cafe.name)}</b></p>${quote.lines.map(line => '<div class="row"><span>' + html(line.name) + ' × ' + line.qty + '</span><b>' + won(line.price * line.qty) + '</b></div>').join("")}<div class="row"><b>현재 메뉴 금액</b><strong>${won(quote.total)}</strong></div>
      ${quote.skipped.length ? '<p class="small muted">현재 없는 메뉴·품절 메뉴는 제외했어요. ' + quote.skipped.map(html).join(", ") + '</p>' : ""}${quote.priceChanged ? '<p class="small muted">이전 주문과 가격이 달라 현재 가격으로 표시했어요.</p>' : ""}${quote.note ? '<p class="small muted">함께 전달할 요청 · ' + html(quote.note) + '</p>' : ""}
      ${Object.keys(state.cart[quote.shop] ?? {}).length ? '<p class="small muted">이 매장에 담아 둔 메뉴를 위 구성으로 바꿔요.</p>' : ""}<p class="muted">담은 뒤 메뉴 화면에서 수량을 바꾸고 쿠폰을 확인해 픽업을 요청할 수 있어요.</p>${button("담고 메뉴 보기", "confirm-repeat-order", "wide")}`];
    }
    case "save-menu": return ["나의 메뉴로 저장", `<p class="muted">매장과 수량·요청사항을 함께 저장해요. 담을 때 현재 가격과 품절 상태를 다시 확인합니다.</p><form class="form" data-form="save-menu"><label>나의 메뉴 이름<input name="title" maxlength="24" required placeholder="예: 아침의 아메리카노" autocomplete="off"></label><button class="button" type="submit">저장하기</button></form>`];
    case "delete-menu": return ["저장한 메뉴를 삭제할까요?", '<p class="muted">기존 주문과 적립 내역은 그대로 보관돼요.</p>' + button("나의 메뉴 삭제", "delete-menu", "danger wide")];
    case "complete-pickup": {
      const order = state.overview.orders.find(entry => entry.id === dialog.id);
      return ["결제·쿠폰·픽업 확인", `<p><b>${html(order.name)} · ${html(order.couponTitle)}</b></p><p class="small muted">${order.lines.map(line => html(line.name) + ' × ' + line.qty).join(" · ")}</p>${checkoutPriceLines(order)}<form class="form" data-form="complete-pickup">
        ${order.couponType ? '<label>영수증 번호<input name="receiptNumber" required minlength="4" maxlength="64" placeholder="예: 20261119-0012" autocomplete="off"></label>' : ""}
        <label class="checkbox-label"><input name="purchaseConfirmed" type="checkbox" required>메뉴 제공과 표시된 매장 결제를 확인했습니다</label>
        ${order.couponType === "first" ? '<label class="checkbox-label"><input name="firstVisitConfirmed" type="checkbox" required>매장 기준 첫 방문 고객임을 확인했습니다</label>' : ""}
        <p class="small muted">확인하면 쿠폰 사용과 픽업 완료를 함께 기록하고 유상 음료를 적립해요.</p><button class="button" type="submit">결제·쿠폰 사용·픽업 완료</button></form>`];
    }
    case "campaign": return [state.campaignDraft ? "캠페인 수정" : "새 캠페인", campaignForm(state)];
    case "claim-campaign": {
      const campaign = campaignsFor(state).find(entry => entry.id === dialog.id);
      if (!campaign) return ["혜택 안내", '<p>혜택이 종료됐어요. 화면을 새로고침해 주세요.</p>'];
      return [campaign.title, `<p>${html(campaign.itemName)} · ${won(campaign.discountAmount)} 혜택</p><p class="muted">할인 전 ${won(campaign.minPurchase)} 이상 구매, 1인 1회. ${dateTime.format(campaign.endsAt)}까지 매장에서 사용하세요.</p>${benefitSchedule(campaign) ? '<p class="status">' + benefitSchedule(campaign) + '</p>' : ''}${campaign.description ? '<p>' + html(campaign.description) + '</p>' : ""}<form class="form" data-form="claim-campaign">${campaign.type === "sponsor" ? '<label>기관 참여 코드<input name="code" required maxlength="20" autocomplete="off" autocapitalize="characters"></label>' : ""}<button class="button" type="submit">혜택 쿠폰 받기</button></form>`];
    }
    case "end-campaign": return ["쿠폰 발급을 종료할까요?", `<p class="muted">이미 발급된 쿠폰은 표시된 유효기간까지 사용할 수 있어요.</p>${button("발급 종료 확인", "confirm-end-campaign", "wide")}`];
    case "redeem": {
      const selected = state.found?.coupons.find(entry => entry.id === dialog.id);
      if (selected?.kind !== "campaign") return ["쿠폰을 사용할까요?", `<p class="muted">고객과 메뉴를 확인한 뒤 승인하세요.</p>${button("쿠폰 사용 승인", "redeem", "wide")}`];
      return ["혜택 사용·구매 확인", `<p><b>${html(selected.title)}</b></p><p class="muted">${couponTerms(selected)}</p><p class="small muted">대상 음료의 할인 후 금액은 ${won(selected.price - selected.discountAmount)}입니다.${selected.price > selected.discountAmount && shopById(selected.shop).menu[selected.item][2] !== "food" ? " 사용 승인과 함께 음료 1잔이 적립돼요." : ""}</p>
        <form class="form" data-form="redeem-campaign"><label>영수증 번호<input name="receiptNumber" required minlength="4" maxlength="64" placeholder="예: 20261119-0012" autocomplete="off"></label>
        <label>할인 전 구매금액<input name="purchaseAmount" type="number" required min="${selected.minPurchase}" value="${selected.minPurchase}"></label>
        <label class="checkbox-label"><input name="purchaseConfirmed" type="checkbox" required>대상 메뉴 제공과 실제 영수증을 확인했습니다</label>${selected.campaignType === "first" ? '<label class="checkbox-label"><input name="firstVisitConfirmed" type="checkbox" required>매장 기준 첫 방문 고객임을 확인했습니다</label>' : ""}<button class="button" type="submit">구매 확인·혜택 사용 승인</button></form>`];
    }
    case "reverse": return ["적립을 취소할까요?", `<p class="muted">이 거래의 스탬프와 발행된 쿠폰이 회수돼요.</p>${button("적립 취소 승인", "reverse", "danger wide")}`];
    case "cancel-order": return ["픽업 요청을 취소할까요?", button("주문 취소", "cancel-order", "danger wide")];
    case "reject-order": {
      const order = (state.overview.orders ?? []).find(entry => entry.id === dialog.id);
      return ["픽업 주문 거절", '<p><b>' + html(order?.name ?? "고객") + '</b>' + (order ? ' · ' + html(order.lines.map(line => line.name + " × " + line.qty).join(", ")) : "") + '</p><p class="small muted">고른 사유는 손님의 주문 상태 화면에 그대로 표시돼요.</p><form class="form" data-form="reject-order"><label>거절 사유<select name="reason" required><option value="">사유를 선택하세요</option>' + Object.entries(orderCancelReasons).map(([code, label]) => '<option value="' + code + '">' + html(label) + '</option>').join("") + '</select></label><label>추가 안내 (선택)<input name="reasonNote" maxlength="60" placeholder="예: 오늘 원두가 다 떨어졌어요" autocomplete="off"></label><button class="button danger" type="submit">주문 거절</button></form>'];
    }
    case "reward-earned": {
      const earned = state.profile?.coupons.find(entry => entry.id === dialog.id);
      const cafe = shopById(earned?.shop);
      return ["무료 음료 쿠폰이 도착했어요", '<p><b>' + html(cafe?.name ?? "") + ' · ' + html(couponTitle(earned)) + '</b></p><p class="small muted">스탬프 ' + (earned?.stampGoal ?? cafe?.goal ?? 0) + '개를 채워 ' + html(cafe?.reward ?? "음료 1잔") + ' 교환권이 쿠폰함에 바로 담겼어요. ' + (earned ? dateLabel.format(earned.expires) + '까지 사용할 수 있어요.' : "") + '</p>' + button("바로 픽업에 쓰기", "reward-pickup", "wide", 'data-id="' + html(earned?.id ?? "") + '"') + navButton("쿠폰함 보기", "coupons", "secondary")];
    }
    default: return ["", ""];
  }
}