import test from "node:test";
import assert from "node:assert/strict";
import { newState, createMember, posAction, newReference, shops, demoState, seedDemoRetention, seedDemoRoi, shopPlan } from "../www/core.mjs";
import { shell, dialogContent } from "../www/views.mjs";

const day = 86400000;
const shop = shops[0];

function posPage(state, changes = {}) {
  return shell({ page: "pos", staff: { shop: shop.id }, server: false, selectedTag: "", receipt: null, posNote: "",
    catalog: {}, overview: posAction(state, shop.id, "overview", {}), issued: null, soundEnabled: true, profile: null,
    reminder: 7, native: false, features: [], ...changes });
}

test("점주 POS 플랜은 저장된 선택이 없으면 Pro로 시작하고 overview.plan에 담긴다", () => {
  const state = newState();
  const plan = shopPlan(state, shop.id);
  assert.equal(plan.tier, "pro");
  assert.equal(plan.badge, "Pro 이용 중");
  assert.equal(plan.monthlyFee, 19900);
  assert.equal(plan.pro, true);
  // 조회만으로는 매장 상태를 바꾸지 않는다. (저장된 값이 없으면 기본값 Pro)
  assert.deepEqual(state.plans, {});
  const overview = posAction(state, shop.id, "overview", {});
  assert.equal(overview.plan.tier, "pro");
  assert.equal(overview.plan.name, "Tag&Go Pro");
});

test("Free로 전환하면 Pro 전용 기능이 잠기고 기본 적립·픽업 주문 확인은 그대로 쓴다", () => {
  const demo = demoState();
  const member = demo.state.members[createMember(demo.state, "무료 플랜 손님").token];
  const free = posAction(demo.state, shop.id, "planSet", { tier: "free" });
  assert.equal(free.tier, "free");
  assert.equal(free.badge, "Free 체험");
  assert.equal(free.pro, false);
  assert.equal(posAction(demo.state, shop.id, "plan", {}).pro, false);
  assert.equal(posAction(demo.state, shop.id, "overview", {}).plan.pro, false);

  // Pro 전용: 재방문 ROI·선불 회수권·자동 타임딜·이탈 단골 쿠폰·캠페인
  const proOnly = [
    () => posAction(demo.state, shop.id, "prepaidIssue", { tag: member.tag ?? "TAGNONE", reference: "free-plan-1" }),
    () => posAction(demo.state, shop.id, "prepaidUse", { tag: member.tag ?? "TAGNONE", qty: 1, reference: "free-plan-2" }),
    () => posAction(demo.state, shop.id, "autoDealSet", { rule: "offPeak", enabled: true }),
    () => posAction(demo.state, shop.id, "autoDealRainDay", { rainy: true }),
    () => posAction(demo.state, shop.id, "lapsedCoupon", { member: member.code, reference: "free-plan-3" }),
    () => posAction(demo.state, shop.id, "campaignCreate", { reference: "free-plan-4" }),
  ];
  for (const call of proOnly) assert.throws(call, /Tag&Go Pro/);

  // Free에서도 기본 적립·쿠폰·주문 확인은 그대로 동작한다.
  assert.equal(posAction(demo.state, shop.id, "availability", { item: 0, soldOut: true }).soldOut[0], true);
  assert.match(posAction(demo.state, shop.id, "issueReceipt", { qty: 1, reference: newReference() }).code, /^RC-/);

  // 다시 Pro로 돌아오면 잠금이 풀린다.
  assert.equal(posAction(demo.state, shop.id, "planSet", { tier: "pro" }).tier, "pro");
  assert.equal(posAction(demo.state, shop.id, "overview", {}).plan.pro, true);
});

test("14일 무료 체험은 Pro를 열고 체험 기간을 14일로 잡는다", () => {
  const state = newState();
  posAction(state, shop.id, "planSet", { tier: "free" });
  const trial = posAction(state, shop.id, "planSet", { tier: "pro", source: "trial" });
  assert.equal(trial.pro, true);
  assert.equal(trial.source, "trial");
  assert.equal(trial.badge, "Pro 이용 중");
  const left = trial.trialEndsAt - Date.now();
  assert.ok(left > 13.9 * day, String(left));
  assert.ok(left <= 14 * day, String(left));
  assert.throws(() => posAction(state, shop.id, "planSet", { tier: "enterprise" }), /플랜을 다시 선택/);
});

test("Free 플랜 POS는 Pro 전용 영역에 잠금 안내와 업그레이드 버튼을 보여 준다", () => {
  const demo = demoState();
  seedDemoRetention(demo.state);
  seedDemoRoi(demo.state);

  const pro = posPage(demo.state);
  assert.match(pro, /Pro 이용 중/);
  assert.match(pro, /22,000원/);
  assert.match(pro, /단골 10잔 회수권/);

  posAction(demo.state, shop.id, "planSet", { tier: "free" });
  const free = posPage(demo.state);
  assert.match(free, /Free 체험/);
  assert.match(free, /Tag&amp;Go Pro에서 열려요/);
  assert.match(free, /월 19,900원으로 재방문 매출 확인하기/);
  assert.match(free, /Pro 플랜 보기/);
  assert.match(free, /14일 무료 체험하기/);
  // 잠긴 동안에는 ROI 숫자와 회수권 지표를 보여 주지 않는다.
  assert.doesNotMatch(free, /22,000원/);
  assert.doesNotMatch(free, /보유 회수권/);

  const care = posPage(demo.state, { posTab: "care" });
  assert.match(care, /단골 케어 잠금 안내/);
  assert.doesNotMatch(care, /class="section pos-radar"/);
  const deals = posPage(demo.state, { posTab: "deals" });
  assert.match(deals, /타임딜·캠페인 잠금 안내/);
  assert.doesNotMatch(deals, /pos-auto-deal/);
  const report = posPage(demo.state, { posTab: "report" });
  assert.match(report, /마감 리포트 잠금 안내/);
  assert.doesNotMatch(report, /class="section pos-report"/);

  // 카운터 탭은 잠금 안내와 함께 Free에서도 쓰는 기본 패널을 남긴다.
  assert.match(free, /고객 조회 · NFC 태그/);
});

test("구독 플랜 화면은 Free 0원과 Tag&Go Pro 월 19,900원을 추천 배지와 함께 비교한다", () => {
  const state = newState();
  const base = { page: "pos", staff: { shop: shop.id }, server: false, selectedTag: "", receipt: null, posNote: "",
    catalog: {}, issued: null, soundEnabled: true, profile: null, reminder: 7, native: false, features: [],
    overview: posAction(state, shop.id, "overview", {}), dialog: { kind: "plan", id: "" } };
  const [title, content] = dialogContent(base);
  assert.equal(title, "구독 플랜");
  assert.match(content, /class="plan-card pro/);
  assert.match(content, /추천/);
  assert.match(content, /0원/);
  assert.match(content, /월 19,900원/);
  assert.match(content, /14일 무료 체험 · 언제든 해지/);
  for (const feature of ["이번 달 재방문 순매출 ROI", "단골 10잔 선불 회수권", "자동 타임딜", "이탈 단골 레이더", "점주 안심 마감 리포트"]) {
    assert.match(content, new RegExp(feature));
  }
  assert.match(content, /현재 이용 중/);
  assert.match(content, /Free로 전환/);

  posAction(state, shop.id, "planSet", { tier: "free" });
  const [, freeContent] = dialogContent({ ...base, overview: posAction(state, shop.id, "overview", {}) });
  assert.match(freeContent, /14일 무료 체험 시작/);
  assert.match(freeContent, /바로 Pro로 전환/);
  assert.match(freeContent, /현재 이용 중/);
  assert.match(freeContent, /시연 가격/);
});
