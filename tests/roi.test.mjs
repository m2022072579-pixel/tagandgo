import test from "node:test";
import assert from "node:assert/strict";
import { newState, createMember, posAction, newReference, shops, seedDemoRetention, seedDemoRoi } from "../www/core.mjs";
import { retentionRoi, retentionMonthKey, startRetentionTrial, setStoreConsent } from "../www/retention.mjs";
import { manageCampaign, claimCampaign, redeemCampaign } from "../www/campaigns.mjs";
import { shell } from "../www/views.mjs";

const day = 86400000;
const now = Date.UTC(2026, 10, 23, 5); // 2026-11-23 14:00 KST
const shop = shops[0];
function fixture() {
  const state = newState();
  const account = createMember(state, "재방문 고객");
  const member = state.members[account.token];
  state.transactions.old = { shop: shop.id, member: member.code, source: "nfc", time: now - 8 * day, qty: 1 };
  member.stamps[shop.id] = 1;
  setStoreConsent(member, shop.id, { enabled: true }, now - day);
  startRetentionTrial(state, shop.id, { accepted: true }, now - day);
  return { state, member };
}
function offer(state, changes = {}) {
  return manageCampaign(state, shop, "create", { reference: newReference(), type: "return", segment: "second", title: "다시 만나는 커피",
    item: 0, discountAmount: 500, minPurchase: shop.menu[0][1], quantity: 10, budget: 5000, fee: 0,
    startsAt: now - 1000, endsAt: now + 40 * day, ...changes }, now);
}
function use(state, member, campaign, receipt, time, changes = {}) {
  claimCampaign(state, member, shops, { id: campaign.id }, time);
  const coupon = member.coupons.filter(entry => entry.campaign === campaign.id && !entry.used).at(-1);
  return redeemCampaign(state, member, shop, coupon, { item: campaign.item, purchaseAmount: shop.menu[campaign.item][1],
    receiptNumber: receipt, purchaseConfirmed: true, ...changes }, "qr", time);
}

test("이번 달 다시 방문 혜택 사용만 재방문 ROI로 집계하고 공헌이익·구독료 배수를 계산한다", () => {
  const { state, member } = fixture();
  const campaign = offer(state, { variableCost: 1200 });
  use(state, member, campaign, "20261123-A", now, { purchaseAmount: 6000 });
  const roi = retentionRoi(state, shop.id, now);
  assert.equal(roi.month, "2026-11");
  assert.equal(roi.customers, 1);
  assert.equal(roi.uses, 1);
  assert.equal(roi.purchase, 6000);
  assert.equal(roi.discount, 500);
  assert.equal(roi.revenue, 2500); // 대상 메뉴 3,000원 - 할인 500원
  assert.equal(roi.variableCost, 1200);
  assert.equal(roi.contribution, 1300); // 2,500 - 변동비 1,200 - 수수료 0
  assert.equal(roi.monthlyFee, 19900);
  assert.equal(roi.multiple, 0.1);
  // POS 개요는 지금 시각 기준이라 이 고정 날짜 사용 기록은 이번 달 성과에 들어가지 않는다.
  assert.equal(JSON.stringify(posAction(state, shop.id, "overview", {}).roi).includes('"uses":1'), false);
});

test("지난달 사용·다른 유형 혜택·변동비 미입력은 ROI에서 구분한다", () => {
  const { state, member } = fixture();
  const campaign = offer(state, { variableCost: 1200 });
  // 변동비가 비어 있는 혜택도 대상 고객 조건이 남아 있을 때 먼저 만든다.
  const open = offer(state, { discountAmount: 300, variableCost: null });
  use(state, member, campaign, "20261123-A", now);
  // 지난달 사용 기록은 이번 달 성과에 넣지 않는다.
  state.campaignRedemptions.lastMonth = { campaign: campaign.id, member: member.code, shop: shop.id, source: "qr",
    receiptNumber: "LAST", purchaseAmount: 3000, discountAmount: 500, feeAmount: 0, netAmount: 2500, time: now - 24 * day };
  assert.equal(retentionRoi(state, shop.id, now).uses, 1);
  // 다시 방문이 아닌 혜택 사용은 세지 않는다.
  state.campaigns.firstDemo = { id: "firstDemo", shop: shop.id, type: "first", price: 3000, discountAmount: 1000, variableCost: 1000, fee: 0, feeMode: "fixed" };
  state.campaignRedemptions.first = { campaign: "firstDemo", member: member.code, shop: shop.id, source: "qr",
    receiptNumber: "FIRST", purchaseAmount: 3000, discountAmount: 1000, feeAmount: 0, netAmount: 2000, time: now };
  assert.equal(retentionRoi(state, shop.id, now).uses, 1);
  // 변동비가 비어 있으면 공헌이익을 지어내지 않고 결제 금액만 보여 준다.
  use(state, member, open, "20261123-B", now);
  const roi = retentionRoi(state, shop.id, now);
  assert.equal(roi.uses, 2);
  assert.equal(roi.revenue, 2500 + 2700);
  assert.equal(roi.contribution, null);
  assert.equal(roi.variableCost, null);
  assert.equal(roi.multiple, null);
});

test("체험 모드 점주 POS는 이번 달 재방문 ROI 시연 수치를 한 번만 만든다", () => {
  const state = newState();
  seedDemoRetention(state);
  const roi = seedDemoRoi(state);
  assert.equal(roi.month, retentionMonthKey(Date.now()));
  assert.equal(roi.customers, 10);
  assert.equal(roi.uses, 10);
  assert.equal(roi.contribution, 22000);
  assert.equal(roi.multiple, 1.1);
  const snapshot = JSON.stringify(state);
  seedDemoRoi(state);
  assert.equal(JSON.stringify(state), snapshot);
  assert.equal(posAction(state, shop.id, "overview", {}).roi.uses, 10);
  assert.ok(Object.values(state.members).every(member => member.name.startsWith("시연 ·")));
});

function posView(state, overview) {
  return shell({ page: "pos", staff: { shop: shop.id }, server: false, selectedTag: "", receipt: null, posNote: "",
    catalog: state.soldOut, overview, issued: null, soundEnabled: true, profile: null, reminder: 7, native: false,
    features: ["retention-v1"] });
}

test("점주 POS 상단 카드가 재방문 순매출·고객 수·구독료 배수와 추정 안내를 보여 준다", () => {
  const state = newState();
  seedDemoRetention(state);
  seedDemoRoi(state);
  const markup = posView(state, posAction(state, shop.id, "overview", {}));
  assert.match(markup, /class="pos-roi"/);
  assert.match(markup, /재방문 순매출\(추정\)/);
  assert.match(markup, /22,000원/);
  assert.match(markup, /재방문 매출\(할인 후\) 34,200원 · 할인 6,200원/);
  assert.match(markup, /돌아온 고객/);
  assert.match(markup, /10<i>명<\/i>/);
  assert.match(markup, /10<i>건<\/i>/);
  assert.match(markup, /약 1\.1배/);
  assert.match(markup, /월 19,900원/);
  assert.match(markup, /실제 추가 매출이나 순이익이 아닙니다/);
  assert.match(markup, /2026년 12월 성과/);
});

test("이번 달 사용 기록이 없으면 0원 대신 안내 카드를 보여 준다", () => {
  const state = newState();
  const markup = posView(state, posAction(state, shop.id, "overview", {}));
  assert.match(markup, /pos-roi pos-roi-empty/);
  assert.match(markup, /아직 이번 달 다시 방문 혜택 사용 기록이 없어요/);
  assert.doesNotMatch(markup, /재방문 순매출\(추정\)/);
});
