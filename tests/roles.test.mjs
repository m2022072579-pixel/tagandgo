import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shell } from "../www/views.mjs";
import { resolveAppEntry } from "../www/core.mjs";
import { bundleAndroidPage } from "../tools/android-bundle.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = file => readFileSync(join(root, file), "utf8");

function customerState(changes = {}) {
  return { page: "account", profile: null, reminder: 7, server: false, features: [], posEntry: false, ...changes };
}
function posState(overview = {}) {
  return { page: "pos", staff: { shop: "pando" }, server: false, selectedTag: "", receipt: null, posNote: "",
    catalog: {}, overview, issued: null, soundEnabled: true, profile: null, reminder: 7, native: false, features: [] };
}
const roi = { month: "2026-12", uses: 10, customers: 10, revenue: 34200, discount: 6200, contribution: 22000, multiple: 1.1, monthlyFee: 19900 };
const tabs = ["홈", "주변 카페", "쿠폰함", "마이"];

test("손님용 앱(role=customer)의 마이 탭은 매장 운영·점주 POS 섹션을 그리지 않는다", () => {
  const markup = shell(customerState());
  assert.doesNotMatch(markup, /매장 운영/);
  assert.doesNotMatch(markup, /점주 POS/);
  assert.doesNotMatch(markup, /data-page="pos"/);
  assert.doesNotMatch(markup, /href="\/pos"/);
  // 손님용 하단 탭은 그대로 남는다.
  assert.match(markup, /aria-label="주 메뉴"/);
  for (const tab of tabs) assert.match(markup, new RegExp("<span>" + tab + "</span>"), tab);
});

test("웹 체험판에서만 마이 탭에 점주 POS 안내를 남긴다", () => {
  const markup = shell(customerState({ posEntry: true }));
  assert.match(markup, /<h2>매장 운영<\/h2>/);
  assert.match(markup, /href="\/pos"/);
  assert.match(markup, /점주 POS/);
});

test("점주용(role=pos)은 손님용 탭 없이 POS 화면과 이번 달 재방문 ROI 카드로 시작한다", () => {
  const markup = shell(posState({ roi, orders: [], sales: [], customers: 0, returning: 0, usedCoupons: 0 }));
  assert.match(markup, /FOR CAFE POS/);
  assert.match(markup, /점주 전용 화면/);
  // 손님용 하단 탭과 손님용 화면 링크가 없다.
  assert.doesNotMatch(markup, /aria-label="주 메뉴"/);
  assert.doesNotMatch(markup, /data-page="home"/);
  assert.doesNotMatch(markup, /data-page="cafes"/);
  assert.doesNotMatch(markup, /data-page="pos"/);
  assert.doesNotMatch(markup, /매장 운영/);
  // POS 기능과 이번 달 재방문 ROI 카드는 그대로 보인다.
  assert.match(markup, /고객 조회 · NFC 태그/);
  assert.match(markup, /픽업 주문/);
  assert.match(markup, /class="pos-roi"/);
  assert.match(markup, /Tag&amp;Go로 다시 온 손님/);
  assert.match(markup, /재방문 순매출\(추정\)/);
  assert.match(markup, /22,000원/);
  assert.match(markup, /약 1\.1배/);
});

test("손님용 앱은 주소나 쿼리로도 점주 POS를 열지 않는다", () => {
  const entry = (role, pathname = "/", search = "") => resolveAppEntry({ role, pathname, search });
  // 손님용 앱·빌드: 어느 주소로 열어도 손님 화면이고, 마이 탭의 POS 안내도 없다.
  assert.deepEqual(entry("customer"), { desktopPos: false, posEntry: false });
  assert.deepEqual(entry("customer", "/pos"), { desktopPos: false, posEntry: false });
  assert.deepEqual(entry("customer", "/", "?pos=1"), { desktopPos: false, posEntry: false });
  // 점주용 앱·빌드: 항상 POS로 시작하고 손님용 POS 안내는 두지 않는다.
  assert.deepEqual(entry("pos"), { desktopPos: true, posEntry: false });
  assert.deepEqual(entry("pos", "/", "?pos=1"), { desktopPos: true, posEntry: false });
  // 역할 표시가 없는 웹 체험판: 기존처럼 /pos 와 ?pos=1 로 점주 화면을 연다.
  assert.deepEqual(entry(""), { desktopPos: false, posEntry: true });
  assert.deepEqual(entry("", "/pos"), { desktopPos: true, posEntry: true });
  assert.deepEqual(entry("", "/", "?pos=1"), { desktopPos: true, posEntry: true });
  // POS로 열리지 않은 화면에서는 페이지 전환으로도 POS에 들어갈 수 없다.
  const app = read("www/app.mjs");
  assert.match(app, /if \(!desktopPos && page === "pos"\) \{/);
  assert.match(app, /if \(desktopPos && page !== "pos"\) page = "pos";/);
});

test("웹 페이지는 역할 표시가 비어 있고, 두 APK 페이지는 각자의 역할로 묶인다", () => {
  assert.match(read("www/index.html"), /<meta name="taggo-app-role" content="">/);
  assert.match(bundleAndroidPage({ role: "customer" }), /<meta name="taggo-app-role" content="customer">/);
  assert.doesNotMatch(bundleAndroidPage({ role: "customer" }), /content="pos"/);
  assert.match(bundleAndroidPage({ role: "merchant" }), /<meta name="taggo-app-role" content="pos">/);
});
