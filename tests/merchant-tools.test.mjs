import test from "node:test";
import assert from "node:assert/strict";
import { newState, createMember, memberAction, posAction, newReference, demoState, shops, seedDemoRetention, seedDemoRoi } from "../www/core.mjs";
import { autoDealFeed, autoDealStatus, closingReport, lapsedRadar } from "../www/merchant-tools.mjs";
import { shell } from "../www/views.mjs";
import { bundleAndroidPage } from "../tools/android-bundle.mjs";

const day = 86400000;
const shop = shops[0];

function fixture(name = "단골 손님") {
  const state = newState();
  const account = createMember(state, name);
  const member = state.members[account.token];
  const profile = () => memberAction(state, account.token, "profile", {});
  return { state, account, member, profile };
}

function visit(state, member, at, qty = 1, key = "v" + Math.random()) {
  state.transactions[key] = { shop: shop.id, member: member.code, source: "nfc", time: at, qty };
  member.stamps[shop.id] = (member.stamps[shop.id] ?? 0) + qty;
}

const posView = (state, changes = {}) => shell({ page: "pos", staff: { shop: shop.id }, server: false, selectedTag: "",
  receipt: null, posNote: "", catalog: {}, overview: posAction(state, shop.id, "overview", {}), issued: null,
  soundEnabled: true, profile: null, reminder: 7, native: false, features: [], ...changes });

test("점주가 발급한 10잔 회수권은 태깅 때 한 잔씩 차감되고 손님 화면에도 남은 잔수가 보인다", () => {
  const f = fixture();
  posAction(f.state, shop.id, "register", { tag: "PASS0001", code: f.member.code });
  const reference = newReference();
  const issued = posAction(f.state, shop.id, "prepaidIssue", { tag: "PASS0001", reference });
  assert.equal(issued.total, 10);
  assert.equal(issued.remaining, 10);
  assert.equal(issued.price, 30000);
  // 같은 요청을 다시 보내도 회수권이 하나만 생긴다.
  assert.equal(posAction(f.state, shop.id, "prepaidIssue", { tag: "PASS0001", reference }).id, issued.id);
  assert.equal(Object.keys(f.state.prepaidPasses).length, 1);

  const used = posAction(f.state, shop.id, "prepaidUse", { tag: "PASS0001", qty: 1, reference: newReference() });
  assert.equal(used.remaining, 9);
  assert.equal(f.profile().prepaidPasses[0].remaining, 9);
  assert.equal(f.profile().prepaidPasses[0].shop, shop.id);
  assert.ok(f.state.prepaidPasses[issued.id].history.some(entry => entry.type === "use"));

  // 잔수보다 많이 차감할 수 없고, 다른 매장에서는 이 회수권을 쓸 수 없다.
  assert.throws(() => posAction(f.state, shop.id, "prepaidUse", { tag: "PASS0001", qty: 10, reference: newReference() }), /남은 잔수/);
  assert.throws(() => posAction(f.state, "dict", "prepaidUse", { tag: "PASS0001", qty: 1, reference: newReference() }), /회수권이 없어요/);
  assert.throws(() => posAction(f.state, shop.id, "prepaidIssue", { tag: "PASS0001", reference: "short" }), /다시 확인/);

  for (let index = 0; index < 9; index += 1) posAction(f.state, shop.id, "prepaidUse", { tag: "PASS0001", qty: 1, reference: newReference() });
  assert.equal(f.state.prepaidPasses[issued.id].status, "done");
  assert.equal(f.profile().prepaidPasses.length, 0);
  assert.throws(() => posAction(f.state, shop.id, "prepaidUse", { tag: "PASS0001", qty: 1, reference: newReference() }), /사용 기간|없어요/);

  const overview = posAction(f.state, shop.id, "overview", {}).prepaid;
  assert.equal(overview.active, 0);
  assert.equal(overview.usedToday, 10);
  assert.equal(overview.issuedToday, 1);
});

test("자동 타임딜 스위치·미리보기·오늘 비 설정이 손님 홈 배너와 하루 한 장 쿠폰으로 이어진다", () => {
  const f = fixture();
  const now = Date.now();
  // 처음에는 닫혀 있고 손님 홈에도 배너가 없다.
  assert.equal(autoDealFeed(f.state, shops, now).length, 0);
  posAction(f.state, shop.id, "autoDealSet", { rule: "offPeak", enabled: true, reward: "discount" });
  // 평일 오후가 아니어도 점주가 누른 미리보기는 30분 동안 손님 화면에 열린다.
  const preview = posAction(f.state, shop.id, "autoDealPreview", { rule: "offPeak" });
  assert.equal(preview.preview.rule, "offPeak");
  assert.equal(preview.rules.find(rule => rule.rule === "offPeak").preview, true);
  const feed = autoDealFeed(f.state, shops, now);
  assert.equal(feed.length, 1);
  assert.equal(feed[0].preview, true);
  assert.equal(feed[0].rewardLabel, "아메리카노 500원 할인");

  const claimed = memberAction(f.state, f.account.token, "claimAutoDeal", { shop: shop.id, rule: "offPeak" });
  const coupon = claimed.coupons.at(-1);
  assert.equal(coupon.kind, "auto");
  assert.equal(coupon.discountAmount, 500);
  assert.equal(coupon.stampBonus, 0);
  assert.ok(coupon.expires > now && coupon.expires <= now + day);
  assert.throws(() => memberAction(f.state, f.account.token, "claimAutoDeal", { shop: shop.id, rule: "offPeak" }), /이미 받았어요/);
  // 타임딜 쿠폰은 무료 음료 교환권이 아니라서 픽업 주문에 자동 적용되지 않는다.
  const quote = memberAction(f.state, f.account.token, "quoteOrder", { shop: shop.id, lines: [{ item: 0, qty: 1 }] });
  assert.equal(quote.coupon, null);
  assert.equal(quote.total, shop.menu[0][1]);

  // 미리보기를 끄고 스위치를 내리면 더 이상 열리지 않는다.
  posAction(f.state, shop.id, "autoDealPreview", { rule: "" });
  posAction(f.state, shop.id, "autoDealSet", { rule: "offPeak", enabled: false });
  assert.equal(autoDealStatus(f.state, shop.id, now).length, 0);
  assert.throws(() => memberAction(f.state, f.account.token, "claimAutoDeal", { shop: shop.id, rule: "offPeak" }), /열려 있지 않아요/);

  // 비 오는 날 규칙은 점주가 오늘 비 소식을 켜야 자동으로 열린다.
  posAction(f.state, shop.id, "autoDealSet", { rule: "rain", enabled: true, reward: "stamp" });
  assert.equal(autoDealStatus(f.state, shop.id, now).length, 0);
  posAction(f.state, shop.id, "autoDealRainDay", { rainy: true });
  const rain = autoDealStatus(f.state, shop.id, now);
  assert.equal(rain.length, 1);
  assert.equal(rain[0].rule, "rain");
  assert.equal(rain[0].rewardLabel, "스탬프 +1");
  assert.equal(memberAction(f.state, f.account.token, "claimAutoDeal", { shop: shop.id, rule: "rain" }).coupons.at(-1).stampBonus, 1);

  // 매장에서 확인하면 스탬프 +1이 실제로 쌓인다.
  posAction(f.state, shop.id, "register", { tag: "DEAL0001", code: f.member.code });
  const identified = posAction(f.state, shop.id, "identify", { tag: "DEAL0001" });
  const stampCoupon = identified.coupons.find(entry => entry.stampBonus);
  assert.ok(stampCoupon);
  const redeemed = posAction(f.state, shop.id, "redeem", { tag: "DEAL0001", coupon: stampCoupon.id, reference: newReference() });
  assert.equal(redeemed.stampEarned, true);
  assert.equal(f.profile().stamps[shop.id], 1);
  assert.throws(() => posAction(f.state, shop.id, "autoDealSet", { rule: "lunch", enabled: true }), /종류/);
  assert.throws(() => posAction(f.state, shop.id, "autoDealSet", { rule: "rain", enabled: "yes" }), /스위치/);
  assert.throws(() => posAction(f.state, shop.id, "autoDealSet", { rule: "rain", reward: "cash" }), /혜택/);
});

test("이탈 단골 레이더는 평소 주기보다 오래 안 온 동의 고객만 골라 추가 비용 0원 쿠폰을 보낸다", () => {
  const state = newState();
  const now = Date.UTC(2026, 11, 5, 7, 30); // 2026-12-05 16:30 KST
  const make = (name, days) => {
    const account = createMember(state, name);
    const member = state.members[account.token];
    days.forEach((ago, index) => visit(state, member, now - ago * day, 1, name + index));
    return member;
  };
  const steady = make("꾸준한 단골", [12, 9, 6, 3]);
  const lapsed = make("뜸한 단골", [40, 30]);
  const noConsent = make("동의 없는 단골", [35, 25]);
  make("첫 방문", [8]);
  for (const member of [steady, lapsed]) member.storeConsents = { [shop.id]: { enabled: true, updatedAt: now } };

  const radar = lapsedRadar(state, shop.id, now);
  assert.equal(radar.total, 2);
  assert.equal(radar.eligible, 1);
  assert.equal(radar.fee, 0);
  assert.deepEqual(radar.rows.map(row => row.name), ["뜸한 단골", "동의 없는 단골"]);
  const row = radar.rows[0];
  assert.equal(row.averageDays, 10);
  assert.equal(row.gapDays, 30);
  assert.equal(row.overdueDays, 20);

  // 동의한 고객에게는 500원 재방문 쿠폰이 바로 담기고, 다시 눌러도 중복 발급하지 않는다.
  const first = posAction(state, shop.id, "lapsedCoupon", { member: lapsed.code, reference: newReference() });
  assert.equal(first.duplicate, false);
  assert.equal(first.coupon.discountAmount, 500);
  const coupon = state.members[Object.keys(state.members).find(token => state.members[token].code === lapsed.code)].coupons.at(-1);
  assert.equal(coupon.kind, "return");
  assert.equal(coupon.fee, 0);
  const again = posAction(state, shop.id, "lapsedCoupon", { member: lapsed.code, reference: newReference() });
  assert.equal(again.duplicate, true);
  assert.equal(state.members[Object.keys(state.members).find(token => state.members[token].code === lapsed.code)].coupons.length, 1);
  // 수신 미동의·조건 미해당 고객에게는 보내지 않는다.
  assert.throws(() => posAction(state, shop.id, "lapsedCoupon", { member: noConsent.code, reference: newReference() }), /동의한 고객/);
  assert.throws(() => posAction(state, shop.id, "lapsedCoupon", { member: steady.code, reference: newReference() }), /조건에 맞지/);
});

test("마감 리포트가 오늘 적립·쿠폰·회수권·취소를 세고 연속 적립과 반복 취소를 경고한다", () => {
  const f = fixture("리포트 고객");
  const now = Date.now();
  // 정상 적립 1건과 10분 안 3회 적립을 만든다.
  visit(f.state, f.member, now - 5 * 3600000, 1, "normal");
  for (let index = 0; index < 3; index += 1) visit(f.state, f.member, now - 40 * 60000 + index * 3 * 60000, 1, "rapid" + index);
  // 오늘 같은 고객의 적립 취소 2건.
  visit(f.state, f.member, now - 3 * 3600000, 1, "reverse1");
  visit(f.state, f.member, now - 150 * 60000, 1, "reverse2");
  f.state.transactions.normal.cancelled = now - 4 * 3600000;
  f.state.transactions.reverse1.cancelled = now - 2 * 3600000;
  f.state.transactions.reverse2.cancelled = now - 3600000;

  f.member.coupons.push({ id: newReference(), shop: shop.id, kind: "reward", title: "아메리카노 1잔", used: now - 3 * 3600000, expires: now + day });
  f.member.activity.unshift({ shop: shop.id, time: now - 3 * 3600000, type: "coupon", value: 3000 });
  posAction(f.state, shop.id, "register", { tag: "CLOSE001", code: f.member.code });
  posAction(f.state, shop.id, "prepaidIssue", { tag: "CLOSE001", reference: newReference() });
  posAction(f.state, shop.id, "prepaidUse", { tag: "CLOSE001", qty: 1, reference: newReference() });

  const report = closingReport(f.state, shop.id);
  assert.equal(report.stamps, 3);
  assert.equal(report.cancelled, 3);
  assert.equal(report.coupons, 1);
  assert.equal(report.couponValue, 3000);
  assert.equal(report.prepaidUsed, 1);
  assert.equal(report.prepaidIssued, 1);
  assert.equal(report.prepaidSold, 30000);
  assert.equal(report.healthy, false);
  assert.ok(report.anomalies.some(item => item.type === "rapid" && item.count >= 3));
  assert.ok(report.anomalies.some(item => item.type === "reverse" && item.count >= 2));

  // 기록이 없으면 0건·이상 없음으로 시작한다.
  const empty = closingReport(newState(), shop.id);
  assert.equal(empty.stamps, 0);
  assert.equal(empty.healthy, true);
  assert.deepEqual(empty.anomalies, []);
});

test("점주 POS는 카운터·단골 케어·타임딜·마감 리포트 탭에서 4종 기능을 보여 준다", () => {
  const demo = demoState();
  seedDemoRetention(demo.state);
  seedDemoRoi(demo.state);
  const counter = posView(demo.state);
  for (const label of ["카운터", "단골 케어", "타임딜·캠페인", "마감 리포트"]) assert.match(counter, new RegExp(label));
  assert.match(counter, /고객 조회 · NFC 태그/);
  assert.match(counter, /단골 10잔 회수권/);
  assert.match(counter, /선불/);
  assert.match(counter, /class="pos-roi"/);
  assert.doesNotMatch(counter, /이탈 단골 레이더/);

  const care = posView(demo.state, { posTab: "care" });
  assert.match(care, /이탈 단골 레이더/);
  assert.match(care, /추가 비용 0원/);
  assert.match(care, /시연 · 오랜 단골/);
  assert.match(care, /재방문 쿠폰 보내기/);
  assert.match(care, /오늘의 고객 관리/);

  const deals = posView(demo.state, { posTab: "deals" });
  assert.match(deals, /자동 타임딜 스위치/);
  assert.match(deals, /평일 오후 2~5시 한가한 시간/);
  assert.match(deals, /비 오는 날/);
  assert.match(deals, /아메리카노 500원 할인/);
  assert.match(deals, /스탬프 \+1/);
  assert.match(deals, /캠페인 관리/);

  const report = posView(demo.state, { posTab: "report" });
  assert.match(report, /점주 안심 마감 리포트/);
  assert.match(report, /회수권 차감/);
  assert.match(report, /이상 없음|확인 필요/);
});

test("손님 홈은 보유 회수권 잔수와 지금 열린 타임딜 배너를 보여 주고 점주 메뉴는 감춘다", () => {
  const demo = demoState();
  const member = demo.state.members[demo.secret];
  const profile = memberAction(demo.state, demo.secret, "profile", {});
  assert.equal(profile.prepaidPasses[0].remaining, 6);
  const markup = shell({ page: "home", profile, reminder: 7, server: false, favorites: [], catalog: {},
    autoDeals: autoDealFeed(demo.state, shops), features: ["pickup-coupons-v1", "saved-menus-v1", "retention-v1", "prepaid-v1"],
    featuredDeal: "", posEntry: false, query: "", cafesView: "shops", benefitFilter: "all", benefitEligible: true,
    benefitFavorites: false, cafeFilter: "all", mapMode: false, shop: "", cart: {}, orderNotes: {}, historyFilter: "" });
  assert.match(markup, /선불 회수권/);
  assert.match(markup, /6잔 남았어요/);
  assert.match(markup, /지금 열린 타임딜/);
  assert.match(markup, /비 오는 날 타임딜/);
  assert.match(markup, /스탬프 \+1/);
  assert.match(markup, /혜택 받기/);
  // 손님 화면에는 점주 POS 진입이 없다.
  assert.doesNotMatch(markup, /data-page="pos"/);
  assert.doesNotMatch(markup, /href="\/pos"/);

  const wallet = shell({ page: "coupons", profile, reminder: 7, server: false, couponTab: "active", walletShop: "", walletKind: "all", favorites: [], catalog: {} });
  assert.match(wallet, /선불 회수권/);
  assert.match(wallet, /6잔 남았어요/);
  assert.equal(member.prepaidPasses, undefined);
});

test("두 Android 번들 모두 새 점주 기능을 담고 모듈 문법 없이 조립된다", () => {
  for (const role of ["customer", "merchant"]) {
    const page = bundleAndroidPage({ role });
    assert.match(page, /단골 10잔 회수권/, role);
    assert.match(page, /이탈 단골 레이더/, role);
    assert.match(page, /점주 안심 마감 리포트/, role);
    assert.match(page, /claimAutoDeal/, role);
    assert.doesNotMatch(page, /^import \{/m, role);
    assert.doesNotMatch(page, /^export (?:const|function) /m, role);
  }
});
