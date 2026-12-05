import test from "node:test";
import assert from "node:assert/strict";
import { newState, createMember, memberAction, posAction, newReference, orderCancelReasons } from "../www/core.mjs";

function fixture(name = "키링 테스트") {
  const state = newState();
  const account = createMember(state, name);
  const member = state.members[account.token];
  const request = (action, data = {}) => memberAction(state, account.token, action, data);
  return { state, account, member, request };
}

const order = (request, extra = {}) => request("order", { shop: "pando", lines: [{ item: 0, qty: 1 }], reference: newReference(), ...extra }).orders[0];

test("손님이 휴대폰으로 읽은 키링을 내 계정에 직접 등록하고 원터치로 분실 잠금한다", () => {
  const f = fixture();
  const registered = f.request("registerTag", { tag: "04a2b3c4" });
  assert.equal(registered.hasTag, true);
  assert.equal(registered.tag, "04A2B3C4");
  assert.equal(registered.locked, false);
  assert.equal(f.state.tags["04A2B3C4"], f.account.token);

  // 이미 다른 계정에 등록된 키링은 가져올 수 없다.
  const other = createMember(f.state, "다른 손님");
  assert.throws(() => memberAction(f.state, other.token, "registerTag", { tag: "04A2B3C4" }), /다른 계정에 등록된/);
  assert.throws(() => f.request("registerTag", { tag: "!!" }), /태그 ID/);

  // 원터치 잠금은 매장 조회에서 곧바로 분실 키링으로 보이게 한다.
  assert.equal(posAction(f.state, "pando", "identify", { tag: "04A2B3C4" }).status, "ready");
  const locked = f.request("lock", { locked: true });
  assert.equal(locked.locked, true);
  assert.equal(posAction(f.state, "pando", "identify", { tag: "04A2B3C4" }).status, "locked");
  assert.equal(f.request("lock", { locked: false }).locked, false);
  assert.equal(posAction(f.state, "pando", "identify", { tag: "04A2B3C4" }).status, "ready");

  // 잠금 상태를 보내지 않거나 모양이 다르면 서버가 거절한다.
  assert.throws(() => f.request("lock", {}), /잠금 상태/);
  assert.throws(() => f.request("lock", { locked: "true" }), /잠금 상태/);

  // 사용 중인 키링은 분실 잠금을 거친 뒤에만 새 키링으로 바꿀 수 있다.
  assert.throws(() => f.request("registerTag", { tag: "NEWKEY01" }), /분실 잠금/);
  f.request("lock", { locked: true });
  const replaced = f.request("registerTag", { tag: "NEWKEY01" });
  assert.equal(replaced.tag, "NEWKEY01");
  assert.equal(replaced.locked, false);
  assert.equal(f.state.tags["04A2B3C4"], undefined);
  assert.equal(f.state.tags.NEWKEY01, f.account.token);

  // 같은 키링을 다시 읽어도 그대로 등록 상태를 돌려준다.
  assert.equal(f.request("registerTag", { tag: "NEWKEY01" }).tag, "NEWKEY01");
});

test("키링이 없는 계정은 잠글 수 없고 키링 ID 형식을 지켜야 한다", () => {
  const f = fixture("키링 미등록");
  assert.equal(f.request("profile").hasTag, false);
  assert.throws(() => f.request("lock", { locked: true }), /먼저 키링을 등록/);
  assert.throws(() => f.request("registerTag", {}), /태그 ID/);
  assert.equal(f.state.tags && Object.keys(f.state.tags).length, 0);
});

test("점주가 고른 거절 사유가 손님 주문 상태 화면까지 전달된다", () => {
  const f = fixture();
  const first = order(f.request);
  assert.equal(first.status, "submitted");
  posAction(f.state, "pando", "orderStatus", { id: first.id, status: "cancelled", reason: "soldOut", reasonNote: "원두가 다 떨어졌어요" });
  const cancelled = f.request("profile").orders.find(entry => entry.id === first.id);
  assert.equal(cancelled.status, "cancelled");
  assert.equal(cancelled.cancelReason, orderCancelReasons.soldOut);
  assert.equal(cancelled.cancelReason, "품절");
  assert.equal(cancelled.cancelReasonCode, "soldOut");
  assert.equal(cancelled.cancelReasonNote, "원두가 다 떨어졌어요");
  assert.equal(cancelled.cancelledBy, "shop");
  assert.ok(cancelled.cancelledAt);
  // 거절된 주문은 매장의 접수 대기 목록에서 사라진다.
  assert.equal(posAction(f.state, "pando", "overview", {}).orders.some(entry => entry.id === first.id), false);

  // 제조 중인 주문도 사유와 함께 거절할 수 있다.
  const second = order(f.request);
  posAction(f.state, "pando", "orderStatus", { id: second.id, status: "preparing" });
  posAction(f.state, "pando", "orderStatus", { id: second.id, status: "cancelled", reason: "ingredients" });
  assert.equal(f.request("profile").orders.find(entry => entry.id === second.id).cancelReason, "재료 소진");

  // 정해진 사유가 아니거나 너무 긴 안내는 거절한다.
  const third = order(f.request);
  assert.throws(() => posAction(f.state, "pando", "orderStatus", { id: third.id, status: "cancelled", reason: "마음대로" }), /취소 사유/);
  assert.throws(() => posAction(f.state, "pando", "orderStatus", { id: third.id, status: "cancelled", reason: "other", reasonNote: "가".repeat(61) }), /60자/);
  assert.equal(f.request("profile").orders.find(entry => entry.id === third.id).status, "submitted");

  // 손님이 직접 취소한 경우도 사유가 남는다.
  f.request("cancelOrder", { id: third.id });
  const byMember = f.request("profile").orders.find(entry => entry.id === third.id);
  assert.equal(byMember.cancelledBy, "member");
  assert.equal(byMember.cancelReason, "고객이 직접 취소했어요");
});

test("스탬프 기준을 채우면 무료 음료 쿠폰이 바로 발급되고 다음 픽업에 자동 적용된다", () => {
  const f = fixture();
  posAction(f.state, "pando", "register", { tag: "GOAL1001", code: f.member.code });
  const result = posAction(f.state, "pando", "stamp", { tag: "GOAL1001", qty: 8, reference: newReference() });
  assert.equal(result.earned, 1);
  assert.equal(result.stamps, 0);
  const profile = f.request("profile");
  const coupon = profile.coupons[0];
  assert.equal(coupon.kind, "reward");
  assert.equal(coupon.title, "아메리카노 1잔");
  assert.equal(coupon.item, 0);
  assert.equal(coupon.discountAmount, 3000);
  assert.equal(coupon.stampGoal, 8);
  assert.ok(coupon.issuedAt);

  // 무료 음료를 담으면 쿠폰을 고르지 않아도 가장 좋은 보상 쿠폰이 자동 추천된다.
  const quote = f.request("quoteOrder", { shop: "pando", lines: [{ item: 0, qty: 1 }] });
  assert.equal(quote.coupon.id, coupon.id);
  assert.equal(quote.discountAmount, 3000);
  assert.equal(quote.total, 0);
  assert.equal(quote.stampQty, 0);

  // 다른 음료만 담으면 보상 대상 메뉴를 안내한다.
  const other = f.request("quoteOrder", { shop: "pando", lines: [{ item: 1, qty: 1 }] });
  assert.equal(other.coupon, null);
  assert.match(other.candidates[0].reason, /담아 주세요/);

  // 추천된 금액 그대로 픽업 주문을 넣을 수 있다.
  const placed = order(f.request, { coupon: quote.coupon.id, expectedTotal: quote.total });
  assert.equal(placed.couponId, coupon.id);
  assert.equal(placed.total, 0);
  assert.equal(f.request("profile").coupons[0].reservedOrder, placed.id);
});
