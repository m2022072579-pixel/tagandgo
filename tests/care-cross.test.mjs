import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { newState, createMember, memberAction, posAction, newReference, demoState, shops } from "../www/core.mjs";
import { setStoreConsent } from "../www/retention.mjs";
import { shell } from "../www/views.mjs";

const hour = 3600000, day = 86400000;
const shop = shops[0];
// 한국 시간 기준 날짜를 고정해 "어제/오늘" 문구와 방문일 구분을 실행 시각과 무관하게 만든다.
function kstTime(now, dayOffset, clockHour = 14) {
  const local = new Date(now + 9 * hour);
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + dayOffset, clockHour) - 9 * hour;
}

function fixture(name = "골든타임 손님") {
  const state = newState();
  const account = createMember(state, name);
  const member = state.members[account.token];
  const profile = () => memberAction(state, account.token, "profile", {});
  const visit = (shopId, at, qty = 1) => {
    state.transactions[shopId + ":" + at + ":" + Math.random()] = { shop: shopId, member: member.code, source: "nfc", time: at, qty };
    member.activity.unshift({ shop: shopId, source: "nfc", type: "stamp", time: at, qty });
  };
  return { state, account, token: account.token, member, profile, visit };
}

function posView(state, changes = {}) {
  return shell({ page: "pos", staff: { shop: shop.id }, server: false, selectedTag: "", receipt: null, posNote: "",
    catalog: {}, overview: posAction(state, shop.id, "overview", {}), issued: null, soundEnabled: true, profile: null,
    reminder: 7, native: false, features: [], ...changes });
}

const homeView = (profile, changes = {}) => shell({ page: "home", profile, reminder: 7, server: false, favorites: [],
  catalog: {}, autoDeals: [], features: ["pickup-coupons-v1", "saved-menus-v1", "retention-v1", "golden-care-v1", "cross-club-v1"],
  featuredDeal: "", posEntry: false, query: "", cafesView: "shops", benefitFilter: "all", benefitEligible: true,
  benefitFavorites: false, cafeFilter: "all", mapMode: false, shop: "", cart: {}, orderNotes: {}, historyFilter: "", ...changes });

// ── 48시간 골든타임 케어 ──────────────────────────────────────────────────

test("첫 방문 48시간 안의 고객만 골든타임 대상이 되고, 점주가 켠 혜택이 미리보기와 쿠폰에 그대로 적용된다", () => {
  const f = fixture();
  const now = Date.now();
  const first = kstTime(now, -1);
  f.visit(shop.id, first);
  setStoreConsent(f.member, shop.id, { enabled: true }, first + 1000);
  const stale = createMember(f.state, "오래된 손님"), daysAgo = { member: f.state.members[stale.token] };
  f.state.transactions["stale:1"] = { shop: shop.id, member: daysAgo.member.code, source: "nfc", time: now - 60 * hour, qty: 1 };
  setStoreConsent(daysAgo.member, shop.id, { enabled: true }, now - 60 * hour + 1000);

  const before = posAction(f.state, shop.id, "overview", {}).goldenCare;
  assert.equal(before.enabled, false);
  assert.equal(before.reward, "sizeup");
  assert.deepEqual(before.targets.map(row => row.name), ["골든타임 손님"]);

  const on = posAction(f.state, shop.id, "goldenSet", { enabled: true });
  assert.equal(on.enabled, true);
  assert.equal(on.rewardLabel, "무료 사이즈업");
  assert.match(on.message, /어제 드신 아메리카노, 오늘 두 번째 방문 시 무료 사이즈업/);
  assert.equal(on.targets[0].code, f.member.code);
  assert.ok(on.targets[0].hoursLeft > 0 && on.targets[0].hoursLeft <= 18);
  assert.equal(on.consented, 1);

  const changed = posAction(f.state, shop.id, "goldenSet", { reward: "discount500" });
  assert.equal(changed.rewardLabel, "500원 할인");
  assert.match(changed.message, /500원 할인/);
  assert.throws(() => posAction(f.state, shop.id, "goldenSet", { reward: "free-drink" }), /혜택을 다시 선택/);
  assert.throws(() => posAction(f.state, shop.id, "goldenSet", { enabled: "true" }), /스위치 상태/);

  const reference = newReference();
  const issued = posAction(f.state, shop.id, "goldenIssue", { member: f.member.code, reference });
  assert.equal(issued.coupon.discountAmount, 500);
  assert.equal(issued.duplicate, false);
  // 같은 요청이 다시 와도 쿠폰은 한 장만 생긴다.
  assert.equal(posAction(f.state, shop.id, "goldenIssue", { member: f.member.code, reference }).duplicate, true);
  assert.equal(f.state.members[f.account.token].coupons.filter(coupon => coupon.kind === "golden").length, 1);
  assert.equal(f.profile().goldenCare[0].coupon.id, issued.coupon.id);

  // 대상이 아닌 고객과 다른 매장에는 보낼 수 없다.
  assert.throws(() => posAction(f.state, shop.id, "goldenIssue", { member: daysAgo.member.code, reference: newReference() }), /골든타임 케어 대상/);
  assert.throws(() => posAction(f.state, "dict", "goldenIssue", { member: f.member.code, reference: newReference() }), /골든타임 케어가 꺼져/);
});

test("골든타임 쿠폰은 수신 동의 고객에게만 발급되고, 카운터 사용 뒤 같은 첫 방문으로 다시 발급되지 않는다", () => {
  const f = fixture();
  const now = Date.now();
  f.visit(shop.id, kstTime(now, -1));
  posAction(f.state, shop.id, "goldenSet", { enabled: true, reward: "discount500" });

  assert.throws(() => posAction(f.state, shop.id, "goldenIssue", { member: f.member.code, reference: newReference() }), /수신에 동의/);
  assert.throws(() => memberAction(f.state, f.token, "claimGolden", { shop: shop.id }), /수신에 동의/);
  setStoreConsent(f.member, shop.id, { enabled: true }, kstTime(now, -1));
  posAction(f.state, shop.id, "register", { tag: "GOLDEN01", code: f.member.code });

  const claimed = memberAction(f.state, f.token, "claimGolden", { shop: shop.id });
  assert.equal(claimed.goldenCare[0].coupon.discountAmount, 500);
  assert.match(claimed.goldenCare[0].message, /어제 드신 아메리카노/);
  // 손님이 한 번 더 눌러도 쿠폰은 한 장이다.
  assert.equal(memberAction(f.state, f.token, "claimGolden", { shop: shop.id }).coupons.filter(coupon => coupon.kind === "golden").length, 1);

  const coupon = claimed.coupons.find(entry => entry.kind === "golden");
  const identified = posAction(f.state, shop.id, "identify", { tag: "GOLDEN01" });
  assert.ok(identified.coupons.some(entry => entry.id === coupon.id));
  const used = posAction(f.state, shop.id, "redeem", { tag: "GOLDEN01", coupon: coupon.id, reference: newReference() });
  assert.equal(used.used, true);
  assert.equal(f.profile().coupons.find(entry => entry.id === coupon.id).used > 0, true);
  // 사용한 뒤에는 손님 홈의 골든타임 배너도 내려간다.
  assert.equal(f.profile().goldenCare.length, 0);
  assert.throws(() => posAction(f.state, shop.id, "goldenIssue", { member: f.member.code, reference: newReference() }), /이미 사용/);

  // 두 번째 방문이 기록되면 골든타임 대상에서 내려간다.
  f.visit(shop.id, now);
  assert.equal(f.profile().goldenCare.length, 0);
});

test("Free 플랜에서는 골든타임 케어 스위치·쿠폰 발급이 Pro 잠금으로 거절된다", () => {
  const f = fixture();
  f.visit(shop.id, Date.now() - 5 * hour);
  setStoreConsent(f.member, shop.id, { enabled: true });
  posAction(f.state, shop.id, "planSet", { tier: "free" });
  assert.throws(() => posAction(f.state, shop.id, "goldenSet", { enabled: true }), /Tag&Go Pro/);
  assert.throws(() => posAction(f.state, shop.id, "goldenIssue", { member: f.member.code, reference: newReference() }), /Tag&Go Pro/);
  assert.equal(posAction(f.state, shop.id, "overview", {}).goldenCare.enabled, false);
});

// ── 동네 카페 연합 크로스 쿠폰 ────────────────────────────────────────────

test("참여를 켠 매장끼리만 크로스 쿠폰이 이어지고, 스탬프를 적립한 고객이 옆 매장 할인 쿠폰을 받는다", async () => {
  const f = fixture("연합 손님");
  const now = Date.now();
  f.visit(shop.id, now - 2 * hour);
  posAction(f.state, shop.id, "register", { tag: "CROSS001", code: f.member.code });

  // 한 곳만 켜면 이어지지 않는다.
  assert.equal(f.profile().crossClub, null);
  posAction(f.state, shop.id, "crossSet", { enabled: true });
  assert.equal(f.profile().crossClub, null);

  posAction(f.state, "dict", "crossSet", { enabled: true });
  const feed = f.profile().crossClub;
  assert.equal(feed.shops.length, 2);
  assert.equal(feed.from, "pando");
  assert.equal(feed.to, "dict");
  assert.equal(feed.eligible, true);
  assert.match(feed.condition, /팬도로시에서 스탬프 1개 적립하면 딕셔너리 1,000원 할인 쿠폰/);

  const claimed = memberAction(f.state, f.token, "claimCross", { shop: "pando" });
  const coupon = claimed.coupons.find(entry => entry.kind === "cross");
  assert.equal(coupon.shop, "dict");
  assert.equal(coupon.fromShop, "pando");
  assert.equal(coupon.discountAmount, 1000);
  assert.equal(claimed.crossClub.coupon.id, coupon.id);
  // 사용 전에는 같은 쿠폰을 돌려주고 새로 만들지 않는다.
  assert.equal(memberAction(f.state, f.token, "claimCross", { shop: "pando" }).coupons.filter(entry => entry.kind === "cross").length, 1);
  // 다른 매장의 크로스 쿠폰은 쓸 수 없다.
  assert.equal(posAction(f.state, "pando", "identify", { tag: "CROSS001" }).coupons.some(entry => entry.id === coupon.id), false);

  // 키링은 계정에 하나이므로 같은 태그로 옆 매장에서도 조회·사용한다.
  assert.equal(posAction(f.state, "dict", "redeem", { tag: "CROSS001", coupon: coupon.id, reference: newReference() }).used, true);
  assert.equal(f.profile().coupons.find(entry => entry.id === coupon.id).used > 0, true);
  // 새 스탬프 없이 다시 받을 수는 없다.
  assert.throws(() => memberAction(f.state, f.token, "claimCross", { shop: "pando" }), /새로 스탬프/);
  // 쿠폰을 받은 뒤 새로 적립해야 다시 받을 수 있다.
  await new Promise(resolve => setTimeout(resolve, 10));
  f.visit(shop.id, Date.now());
  const again = memberAction(f.state, f.token, "claimCross", { shop: "pando" });
  assert.equal(again.coupons.filter(entry => entry.kind === "cross" && !entry.used).length, 1);

  const overview = posAction(f.state, "pando", "overview", {}).crossClub;
  assert.equal(overview.enabled, true);
  assert.equal(overview.issued, 2);
  assert.equal(overview.partner.id, "dict");
  assert.equal(posAction(f.state, "dict", "overview", {}).crossClub.used, 1);
  assert.throws(() => posAction(f.state, "dict", "crossSet", { enabled: "on" }), /스위치 상태/);
});

test("크로스 쿠폰 참여 스위치는 Free 플랜에서 켤 수 없고, 참여 매장이 없으면 손님 카드도 사라진다", () => {
  const f = fixture("연합 무료");
  posAction(f.state, shop.id, "planSet", { tier: "free" });
  assert.throws(() => posAction(f.state, shop.id, "crossSet", { enabled: true }), /Tag&Go Pro/);
  posAction(f.state, shop.id, "planSet", { tier: "pro" });
  posAction(f.state, shop.id, "crossSet", { enabled: true });
  assert.equal(f.profile().crossClub, null);
  posAction(f.state, shop.id, "crossSet", { enabled: false });
  assert.equal(f.profile().crossClub, null);
});

// ── 화면 렌더 ────────────────────────────────────────────────────────────

test("체험 모드 손님 홈은 골든타임 배너와 크로스 쿠폰 카드를, 점주 POS는 단골 케어·타임딜 탭에 설정 패널을 보여 준다", () => {
  const demo = demoState();
  const profile = memberAction(demo.state, demo.secret, "profile", {});
  const home = homeView(profile);
  assert.match(home, /golden-care-banner/);
  assert.match(home, /48시간 첫 방문 골든타임/);
  assert.match(home, /어제 드신 아메리카노, 오늘 두 번째 방문 시 무료 사이즈업/);
  assert.match(home, /골든타임 쿠폰 받기/);
  assert.match(home, /cross-club/);
  assert.match(home, /동네 카페 연합/);
  assert.match(home, /팬도로시 스탬프 적립하고/);
  assert.match(home, /딕셔너리 1,000원 할인 쿠폰 받기/);
  assert.match(home, /cross-reward/);

  const care = posView(demo.state, { posTab: "care" });
  assert.match(care, /class="section pos-golden"/);
  assert.match(care, /48시간 첫 방문 골든타임 케어/);
  assert.match(care, /고객 알림 미리보기/);
  assert.match(care, /시연 · 골든타임 서연/);
  assert.match(care, /발급 완료/);
  assert.match(care, /switch on/);

  const deals = posView(demo.state, { posTab: "deals" });
  assert.match(deals, /class="section pos-cross"/);
  assert.match(deals, /동네 카페 연합 크로스 쿠폰/);
  assert.match(deals, /cross-club-strip/);
  assert.match(deals, /보낸 쿠폰/);
});

test("Free 플랜 POS의 단골 케어·타임딜 탭은 골든타임·크로스 패널 대신 Pro 잠금 안내를 보여 준다", () => {
  const demo = demoState();
  posAction(demo.state, shop.id, "planSet", { tier: "free" });
  const care = posView(demo.state, { posTab: "care" });
  assert.doesNotMatch(care, /pos-golden/);
  assert.match(care, /단골 케어 잠금 안내/);
  const deals = posView(demo.state, { posTab: "deals" });
  assert.doesNotMatch(deals, /pos-cross/);
  assert.match(deals, /타임딜·캠페인 잠금 안내/);
});

// ── 서버 API ─────────────────────────────────────────────────────────────

async function startServer(database) {
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const child = spawn(process.execPath, ["server.mjs"], {
    cwd: new URL("..", import.meta.url),
    env: { ...process.env, TAGGO_HOST: "127.0.0.1", TAGGO_PORT: String(port), TAGGO_PIN: "672510", MOA_DATABASE: database, TAGGO_DATA: database + ".legacy.json" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("server startup timed out")), 10000);
    child.stdout.on("data", data => { if (data.toString().includes("서버가 시작됐습니다")) { clearTimeout(timeout); resolve(); } });
    child.once("exit", code => { clearTimeout(timeout); reject(new Error("server exited " + code)); });
  });
  return { child, origin: "http://127.0.0.1:" + port };
}

async function api(server, path, data, token = "") {
  const response = await fetch(server.origin + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(data) });
  return { status: response.status, body: await response.json() };
}

test("서버 API에서도 골든타임 케어와 크로스 쿠폰을 켜고 손님이 받아 쓸 수 있다", { timeout: 30000 }, async () => {
  const directory = mkdtempSync(join(tmpdir(), "taggo-care-cross-"));
  const server = await startServer(join(directory, "state.sqlite"));
  try {
    const catalog = await api(server, "/api/catalog", {});
    assert.ok(catalog.body.features.includes("golden-care-v1"));
    assert.ok(catalog.body.features.includes("cross-club-v1"));

    const owner = await api(server, "/api/pos", { shop: "pando", pin: "672510" });
    const joined = await api(server, "/api/join", { name: "서버 골든 손님" });
    const token = joined.body.token;
    const code = joined.body.profile.code;
    await api(server, "/api/member", { action: "registerTag", tag: "SRVGOLD01" }, token);
    await api(server, "/api/member", { action: "storeConsent", shop: "pando", enabled: true }, token);
    // 첫 방문: 카운터 적립 1잔
    const stamped = await api(server, "/api/counter", { action: "stamp", tag: "SRVGOLD01", qty: 1, reference: newReference() }, owner.body.token);
    assert.equal(stamped.body.stamps, 1);

    assert.equal((await api(server, "/api/counter", { action: "goldenSet", enabled: true, reward: "discount500" }, owner.body.token)).body.enabled, true);
    const overview = await api(server, "/api/counter", { action: "overview" }, owner.body.token);
    assert.equal(overview.body.goldenCare.reward, "discount500");
    assert.equal(overview.body.goldenCare.targets[0].code, code);

    const issue = await api(server, "/api/counter", { action: "goldenIssue", member: code, reference: newReference() }, owner.body.token);
    assert.equal(issue.status, 200);
    assert.equal(issue.body.coupon.discountAmount, 500);
    const goldenProfile = await api(server, "/api/member", { action: "profile" }, token);
    assert.ok(goldenProfile.body.goldenCare[0].coupon);

    assert.equal((await api(server, "/api/counter", { action: "crossSet", enabled: true }, owner.body.token)).body.enabled, true);
    const other = await api(server, "/api/pos", { shop: "dict", pin: "672510" });
    assert.equal((await api(server, "/api/counter", { action: "crossSet", enabled: true }, other.body.token)).body.enabled, true);
    const claim = await api(server, "/api/member", { action: "claimCross", shop: "pando" }, token);
    assert.equal(claim.status, 200);
    const cross = claim.body.coupons.find(coupon => coupon.kind === "cross");
    assert.equal(cross.shop, "dict");
    assert.equal(cross.discountAmount, 1000);
    assert.equal(claim.body.crossClub.coupon.id, cross.id);

    // Free 플랜에서는 서버도 새 기능을 잠근다.
    await api(server, "/api/counter", { action: "planSet", tier: "free" }, owner.body.token);
    assert.equal((await api(server, "/api/counter", { action: "goldenSet", enabled: false }, owner.body.token)).status, 400);
    assert.equal((await api(server, "/api/counter", { action: "crossSet", enabled: false }, owner.body.token)).status, 400);
  } finally {
    server.child.kill();
  }
});
