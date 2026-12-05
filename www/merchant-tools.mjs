// 점주 전용 구독 가치 기능 6종의 순수 로직.
// 1) 단골 10잔 회수권(선불 패스) 발급·차감·이력
// 2) 한가한 시간 / 비 오는 날 자동 타임딜 스위치
// 3) 이탈 단골 레이더와 추가 비용 0원 재방문 쿠폰
// 4) 점주 안심 마감 리포트와 이상 적립 감지
// 5) 첫 방문 48시간 골든타임 케어
// 6) 동네 카페 연합 크로스 쿠폰
// 서버(server.mjs → core.mjs posAction)와 오프라인 체험 모드가 같은 함수를 쓴다.
import { retentionVisits } from "./retention.mjs";

const dayMs = 86400000;
export const prepaidPassSize = 10;
export const autoDealRewards = { discount: "아메리카노 500원 할인", stamp: "스탬프 +1" };
export const autoDealNames = { offPeak: "평일 오후 2~5시 한가한 시간", rain: "비 오는 날" };
export const autoDealConditions = {
  offPeak: "평일 14:00~17:00 (한국 시간)",
  rain: "오늘 비 소식이 있을 때 · 점주가 '오늘 비'를 켜면 자동 적용",
};
export const prepaidTitle = "단골 10잔 회수권";

const kstDate = time => new Date(time + 9 * 3600000).toISOString().slice(0, 10);
const kstDayEnd = time => {
  const local = new Date(time + 9 * 3600000);
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 1) - 9 * 3600000;
};
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, "0")).join("");
const memberName = (state, code) => Object.values(state.members ?? {}).find(member => member.code === code)?.name ?? "고객";
const referenceOf = value => {
  if (typeof value !== "string" || !/^[a-f0-9]{24}$/.test(value)) throw new Error("요청 정보를 다시 확인해 주세요.");
  return value;
};
const qtyOf = (value, maximum = prepaidPassSize) => {
  const qty = Number(value ?? 1);
  if (!Number.isInteger(qty) || qty < 1 || qty > maximum) throw new Error("차감할 잔 수를 1~" + maximum + "잔으로 확인해 주세요.");
  return qty;
};

// ── 1. 단골 10잔 회수권 (선불 패스) ─────────────────────────────────────────

function passView(pass) {
  return { id: pass.id, shop: pass.shop, total: pass.total, remaining: pass.remaining, price: pass.price,
    issuedAt: pass.issuedAt, expires: pass.expires, status: pass.status };
}

export function issuePrepaidPass(state, shop, member, data, now = Date.now()) {
  if (!member) throw new Error("회수권을 발급할 고객을 확인해 주세요.");
  state.prepaidPasses ??= {};
  const reference = referenceOf(data.reference);
  const existing = Object.values(state.prepaidPasses).find(pass => pass.shop === shop.id && pass.reference === reference);
  if (existing) {
    if (existing.member !== member.code) throw new Error("이미 처리된 회수권 발급이에요.");
    return { ...passView(existing), history: existing.history.slice(-5) };
  }
  const size = prepaidPassSize;
  const price = data.price === undefined || data.price === null || data.price === "" ? shop.menu[0][1] * size : Number(data.price);
  if (!Number.isSafeInteger(price) || price < 0 || price > 10000000) throw new Error("회수권 판매 금액을 확인해 주세요.");
  const pass = { id: newId(), shop: shop.id, member: member.code, total: size, remaining: size, price,
    issuedAt: now, expires: now + 90 * dayMs, status: "active", reference,
    history: [{ type: "issue", qty: size, time: now }] };
  state.prepaidPasses[pass.id] = pass;
  return { ...passView(pass), history: pass.history.slice(-5) };
}

export function usePrepaidPass(state, shop, member, data, now = Date.now()) {
  if (!member) throw new Error("회수권을 차감할 고객을 확인해 주세요.");
  state.prepaidPasses ??= {};
  const owns = Object.values(state.prepaidPasses).filter(pass => pass.shop === shop.id && pass.member === member.code);
  const pass = data.pass === undefined || data.pass === "" ? owns.filter(entry => entry.status === "active" && entry.expires > now && entry.remaining > 0)
    .sort((a, b) => a.expires - b.expires)[0] : owns.find(entry => entry.id === data.pass);
  if (!pass) throw new Error("이 고객의 사용 중인 회수권이 없어요.");
  if (!["active", "done"].includes(pass.status) || pass.expires <= now) throw new Error("회수권 사용 기간을 확인해 주세요.");
  if (pass.remaining < 1) throw new Error("남은 회수권 잔수가 없어요.");
  const qty = qtyOf(data.qty);
  if (pass.remaining < qty) throw new Error("남은 잔수(" + pass.remaining + "잔)보다 많이 차감할 수 없어요.");
  const reference = data.reference === undefined || data.reference === "" ? "" : referenceOf(data.reference);
  const previous = reference && Object.values(state.prepaidPasses).flatMap(entry => entry.history ?? [])
    .find(entry => entry.type === "use" && entry.reference === reference);
  if (previous) {
    const entry = Object.values(state.prepaidPasses).find(item => item.id === previous.pass);
    return { ...passView(entry), used: 0, remaining: entry.remaining };
  }
  pass.remaining -= qty;
  pass.history.push({ type: "use", qty, time: now, remaining: pass.remaining, ...(reference ? { reference, pass: pass.id } : { pass: pass.id }) });
  if (pass.remaining === 0) pass.status = "done";
  return { ...passView(pass), used: qty };
}

export function prepaidOverview(state, shopId, now = Date.now()) {
  const today = kstDate(now);
  const passes = Object.values(state.prepaidPasses ?? {}).filter(pass => pass.shop === shopId);
  const active = passes.filter(pass => pass.status === "active" && pass.expires > now && pass.remaining > 0)
    .sort((a, b) => a.expires - b.expires);
  const usedAt = time => kstDate(time) === today;
  return {
    active: active.length,
    remaining: active.reduce((sum, pass) => sum + pass.remaining, 0),
    issuedToday: passes.filter(pass => usedAt(pass.issuedAt)).length,
    usedToday: passes.reduce((sum, pass) => sum + (pass.history ?? []).filter(entry => entry.type === "use" && usedAt(entry.time))
      .reduce((total, entry) => total + entry.qty, 0), 0),
    soldToday: passes.filter(pass => usedAt(pass.issuedAt)).reduce((sum, pass) => sum + pass.price, 0),
    passes: active.slice(0, 8).map(pass => ({ ...passView(pass), name: memberName(state, pass.member) })),
  };
}

export function memberPrepaidPasses(state, member, now = Date.now()) {
  return Object.values(state.prepaidPasses ?? {}).filter(pass => pass.member === member.code && pass.status === "active" &&
    pass.expires > now && pass.remaining > 0).sort((a, b) => a.expires - b.expires)
    .map(pass => ({ id: pass.id, shop: pass.shop, total: pass.total, remaining: pass.remaining, expires: pass.expires, title: prepaidTitle }));
}

// ── 2. 한가한 시간 / 비 오는 날 자동 타임딜 ─────────────────────────────────

const dealOf = (rule, reward, preview, now) => ({
  rule, reward, rewardLabel: autoDealRewards[reward],
  title: rule === "rain" ? "비 오는 날 타임딜" : "한가한 시간 타임딜",
  condition: autoDealConditions[rule],
  preview, endsAt: preview ? now + 30 * 60000 : kstDayEnd(now),
  startsAt: now,
});

export function autoDealStatus(state, shopId, now = Date.now()) {
  const config = state.autoDeals?.[shopId];
  if (!config) return [];
  const local = new Date(now + 9 * 3600000);
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  const offPeak = config.offPeak?.enabled === true && local.getUTCDay() >= 1 && local.getUTCDay() <= 5 && minute >= 840 && minute < 1020;
  const rain = config.rain?.enabled === true && config.rainDay === kstDate(now);
  const active = [];
  if (offPeak) active.push(dealOf("offPeak", config.offPeak.reward === "stamp" ? "stamp" : "discount", false, now));
  if (rain) active.push(dealOf("rain", config.rain.reward === "stamp" ? "stamp" : "discount", false, now));
  const preview = config.preview;
  if (preview?.until > now && Object.hasOwn(autoDealNames, preview.rule) && !active.some(deal => deal.rule === preview.rule)) {
    active.push(dealOf(preview.rule, preview.reward === "stamp" ? "stamp" : "discount", true, now));
  }
  return active;
}

export function autoDealConfig(state, shopId, now = Date.now()) {
  const config = state.autoDeals?.[shopId] ?? {};
  const status = autoDealStatus(state, shopId, now);
  return {
    rules: Object.entries(autoDealNames).map(([rule, label]) => {
      const setting = config[rule] ?? {};
      return { rule, label, conditions: autoDealConditions[rule], enabled: setting.enabled === true,
        reward: setting.reward === "stamp" ? "stamp" : "discount",
        active: status.some(deal => deal.rule === rule && !deal.preview),
        preview: status.some(deal => deal.rule === rule && deal.preview) };
    }),
    rainDay: config.rainDay === kstDate(now),
    preview: config.preview && config.preview.until > now ? config.preview : null,
    active: status.length,
  };
}

export function setAutoDeal(state, shopId, data, now = Date.now()) {
  if (!Object.hasOwn(autoDealNames, data.rule)) throw new Error("자동 타임딜 종류를 확인해 주세요.");
  state.autoDeals ??= {};
  const config = state.autoDeals[shopId] ??= {};
  const setting = config[data.rule] ??= { enabled: false, reward: "discount" };
  if (data.enabled !== undefined) {
    if (typeof data.enabled !== "boolean") throw new Error("스위치 상태를 확인해 주세요.");
    setting.enabled = data.enabled;
  }
  if (data.reward !== undefined) {
    if (!Object.hasOwn(autoDealRewards, data.reward)) throw new Error("타임딜 혜택을 확인해 주세요.");
    setting.reward = data.reward;
  }
  config.updatedAt = now;
  return autoDealConfig(state, shopId, now);
}

export function setRainyDay(state, shopId, data, now = Date.now()) {
  if (typeof data.rainy !== "boolean") throw new Error("오늘 비 소식 여부를 확인해 주세요.");
  state.autoDeals ??= {};
  const config = state.autoDeals[shopId] ??= {};
  config.rainDay = data.rainy ? kstDate(now) : "";
  config.updatedAt = now;
  return autoDealConfig(state, shopId, now);
}

export function previewAutoDeal(state, shopId, data, now = Date.now()) {
  state.autoDeals ??= {};
  const config = state.autoDeals[shopId] ??= {};
  if (data.rule === undefined || data.rule === null || data.rule === "") {
    config.preview = null;
  } else {
    if (!Object.hasOwn(autoDealNames, data.rule)) throw new Error("자동 타임딜 종류를 확인해 주세요.");
    const setting = config[data.rule] ??= { enabled: false, reward: "discount" };
    config.preview = { rule: data.rule, reward: data.reward === "stamp" ? "stamp" : setting.reward, until: now + 30 * 60000 };
  }
  return autoDealConfig(state, shopId, now);
}

// 손님 앱 첫 화면에 띄울 타임딜 목록. 조건을 만족한 규칙과 점주 미리보기만 나간다.
export function autoDealFeed(state, shops, now = Date.now()) {
  return shops.flatMap(shop => autoDealStatus(state, shop.id, now).map(deal => ({ shop: shop.id, ...deal })));
}

export function claimAutoDeal(state, member, shop, data, now = Date.now()) {
  const deal = autoDealStatus(state, shop.id, now).find(entry => entry.rule === data.rule);
  if (!deal) throw new Error("지금은 이 타임딜이 열려 있지 않아요.");
  const key = shop.id + ":" + deal.rule + ":" + kstDate(now);
  if ((member.coupons ?? []).some(coupon => coupon.autoDeal === key)) throw new Error("오늘 이 타임딜 혜택을 이미 받았어요.");
  const coupon = { id: newId(), shop: shop.id, kind: "auto", autoDeal: key, title: deal.title,
    item: 0, itemName: shop.menu[0][0], discountAmount: deal.reward === "discount" ? 500 : 0,
    stampBonus: deal.reward === "stamp" ? 1 : 0, minPurchase: shop.menu[0][1],
    startsAt: now, expires: Math.min(deal.endsAt, kstDayEnd(now)), used: null };
  member.coupons.push(coupon);
  return { coupon, deal };
}

// ── 3. 이탈 단골 레이더 · 추가 비용 0원 재방문 쿠폰 ─────────────────────────

export function lapsedRadar(state, shopId, now = Date.now()) {
  const visits = retentionVisits(state, shopId, now);
  const rows = [];
  for (const member of Object.values(state.members ?? {})) {
    const times = [...(visits.get(member.code)?.values() ?? [])].sort((a, b) => a - b);
    if (times.length < 2) continue;
    const first = times[0], last = times[times.length - 1];
    const average = (last - first) / dayMs / (times.length - 1);
    const gap = (now - last) / dayMs;
    // 평소 주기의 1.5배를 넘고, 최소 3일 이상 더 안 온 단골만 띄운다.
    if (!(average > 0) || gap < average * 1.5 || gap - average < 3) continue;
    rows.push({ code: member.code, name: member.name, visits: times.length, lastAt: last,
      averageDays: Math.max(1, Math.round(average)), gapDays: Math.floor(gap), overdueDays: Math.floor(gap - average),
      ratio: Math.round(gap / average * 10) / 10,
      consent: member.storeConsents?.[shopId]?.enabled === true });
  }
  rows.sort((a, b) => b.overdueDays - a.overdueDays || b.ratio - a.ratio || a.name.localeCompare(b.name, "ko"));
  return { rows: rows.slice(0, 20), total: rows.length, eligible: rows.filter(row => row.consent).length, fee: 0 };
}

export function issueLapsedCoupon(state, shop, member, data, now = Date.now()) {
  const radar = lapsedRadar(state, shop.id, now).rows.find(row => row.code === member.code);
  if (!radar) throw new Error("지금은 이탈 단골 조건에 맞지 않아요.");
  if (!radar.consent) throw new Error("앱 내 혜택 수신에 동의한 고객에게만 보낼 수 있어요.");
  const reference = referenceOf(data.reference);
  state.lapsedCoupons ??= {};
  const key = shop.id + ":" + member.code + ":" + reference;
  if (state.lapsedCoupons[key]) return { coupon: state.lapsedCoupons[key].coupon, duplicate: true };
  // 같은 고객에게 사용하지 않은 재방문 쿠폰이 이미 있으면 새로 만들지 않는다.
  const previous = (member.coupons ?? []).find(coupon => coupon.kind === "return" && coupon.shop === shop.id &&
    !coupon.used && !coupon.voided && coupon.expires > now);
  if (previous) return { coupon: { id: previous.id, title: previous.title, discountAmount: previous.discountAmount, expires: previous.expires }, duplicate: true };
  const coupon = { id: newId(), shop: shop.id, kind: "return", title: "다시 만나요, 500원 할인", item: 0,
    itemName: shop.menu[0][0], discountAmount: 500, minPurchase: shop.menu[0][1], startsAt: now,
    expires: now + 14 * dayMs, used: null, fee: 0 };
  member.coupons.push(coupon);
  state.lapsedCoupons[key] = { shop: shop.id, member: member.code, coupon, time: now, fee: 0 };
  return { coupon: { id: coupon.id, title: coupon.title, discountAmount: coupon.discountAmount, expires: coupon.expires }, duplicate: false };
}

// ── 4. 점주 안심 마감 리포트 · 이상 적립 감지 ──────────────────────────────

export function closingReport(state, shopId, now = Date.now()) {
  const today = kstDate(now);
  const all = Object.values(state.transactions ?? {}).filter(entry => entry.shop === shopId && typeof entry.time === "number");
  const todayEntries = all.filter(entry => kstDate(entry.time) === today);
  const counted = todayEntries.filter(entry => !entry.cancelled && entry.source);
  const cancelled = all.filter(entry => entry.cancelled && kstDate(entry.cancelled) === today);
  const members = Object.values(state.members ?? {});
  const nameOf = code => members.find(member => member.code === code)?.name ?? "고객";
  const couponUses = members.flatMap(member => (member.activity ?? [])
    .filter(entry => entry.type === "coupon" && entry.shop === shopId && kstDate(entry.time) === today));
  const passes = Object.values(state.prepaidPasses ?? {}).filter(pass => pass.shop === shopId);
  const passUses = passes.flatMap(pass => (pass.history ?? []).filter(entry => entry.type === "use" && kstDate(entry.time) === today));
  const pickedUp = Object.values(state.orders ?? {}).filter(order => order.shop === shopId && order.pickedUpAt && kstDate(order.pickedUpAt) === today);
  const anomalies = [];
  const grouped = new Map();
  for (const entry of counted) {
    if (!entry.member) continue;
    grouped.set(entry.member, [...(grouped.get(entry.member) ?? []), entry]);
  }
  for (const [code, list] of grouped) {
    list.sort((a, b) => a.time - b.time);
    for (let index = 0; index + 2 < list.length; index += 1) {
      const window = list.filter(entry => entry.time >= list[index].time && entry.time <= list[index].time + 10 * 60000);
      if (window.length >= 3) {
        anomalies.push({ type: "rapid", member: nameOf(code), count: window.length, at: list[index].time,
          message: "10분 안에 같은 고객 적립이 " + window.length + "회 있었어요." });
        break;
      }
    }
  }
  const reverses = new Map();
  for (const entry of cancelled) if (entry.member) reverses.set(entry.member, (reverses.get(entry.member) ?? 0) + 1);
  for (const [code, count] of reverses) {
    if (count >= 2) anomalies.push({ type: "reverse", member: nameOf(code), count, at: cancelled.at(-1)?.cancelled,
      message: "오늘 같은 고객 적립 취소가 " + count + "회 있었어요." });
  }
  return { date: today, stamps: counted.reduce((sum, entry) => sum + (Number(entry.qty) || 0), 0),
    stampCount: counted.length, coupons: couponUses.length, couponValue: couponUses.reduce((sum, entry) => sum + (entry.value ?? 0), 0),
    prepaidUsed: passUses.reduce((sum, entry) => sum + entry.qty, 0), prepaidIssued: passes.filter(pass => kstDate(pass.issuedAt) === today).length,
    prepaidSold: passes.filter(pass => kstDate(pass.issuedAt) === today).reduce((sum, pass) => sum + pass.price, 0),
    cancelled: cancelled.length, pickedUp: pickedUp.length,
    anomalies: anomalies.slice(0, 6), healthy: anomalies.length === 0 };
}

// ── 5. 첫 방문 48시간 골든타임 케어 ─────────────────────────────────────────
// 첫 방문 뒤 48시간 안에 다시 오지 않은 고객에게 두 번째 방문 혜택을 앱 안에서 보낸다.
// 문자·카카오 발송 없이 앱 쿠폰으로만 동작하며, 점주가 혜택과 스위치를 고른다.
export const goldenCareWindowMs = 48 * 3600000;
export const goldenCareRewards = {
  sizeup: { label: "무료 사이즈업", title: "두 번째 방문, 무료 사이즈업", discountAmount: 0 },
  discount500: { label: "500원 할인", title: "두 번째 방문, 500원 할인", discountAmount: 500 },
};

const goldenSetting = (state, shopId) => {
  const saved = state.goldenCare?.[shopId];
  return { enabled: saved?.enabled === true, reward: Object.hasOwn(goldenCareRewards, saved?.reward) ? saved.reward : "sizeup" };
};

// 이 매장에서 '첫 방문'만 있고 아직 48시간이 지나지 않은 고객의 방문 시각을 찾는다.
function goldenWindow(state, shopId, memberCode, now) {
  const days = retentionVisits(state, shopId, now).get(memberCode);
  if (!days || days.size !== 1) return null;
  const firstAt = [...days.values()][0];
  const until = firstAt + goldenCareWindowMs;
  return until > now ? { firstAt, until } : null;
}

const goldenDayGap = (time, now) => Math.round((Date.parse(kstDate(now)) - Date.parse(kstDate(time))) / dayMs);

export function goldenCareMessage(shop, rewardKey, firstAt, now) {
  const reward = goldenCareRewards[rewardKey] ?? goldenCareRewards.sizeup;
  const days = goldenDayGap(firstAt, now);
  const when = days <= 0 ? "오늘 첫 방문한" : days === 1 ? "어제 드신" : "이틀 전 드신";
  return when + " " + shop.menu[0][0] + ", " + (days <= 0 ? "두 번째 방문 시 " : "오늘 두 번째 방문 시 ") + reward.label;
}

const goldenCouponView = coupon => ({ id: coupon.id, title: coupon.title, discountAmount: coupon.discountAmount,
  reward: coupon.goldenReward ?? "sizeup", expires: coupon.expires });

function goldenCoupons(state, shopId) {
  return Object.values(state.members ?? {}).flatMap(member => (member.coupons ?? [])
    .filter(coupon => coupon.kind === "golden" && coupon.shop === shopId).map(coupon => ({ coupon, member })));
}

function goldenTargets(state, shopId, now) {
  const visits = retentionVisits(state, shopId, now);
  const rows = [];
  for (const member of Object.values(state.members ?? {})) {
    const days = visits.get(member.code);
    if (!days || days.size !== 1) continue;
    const firstAt = [...days.values()][0];
    const until = firstAt + goldenCareWindowMs;
    if (until <= now) continue;
    const coupon = (member.coupons ?? []).find(entry => entry.kind === "golden" && entry.shop === shopId &&
      entry.goldenFrom === firstAt && !entry.voided);
    rows.push({ code: member.code, name: member.name, firstAt, until,
      hoursLeft: Math.max(1, Math.ceil((until - now) / 3600000)),
      consent: member.storeConsents?.[shopId]?.enabled === true,
      coupon: coupon && !coupon.used && coupon.expires > now ? goldenCouponView(coupon) : null,
      usedAt: coupon?.used ?? null });
  }
  return rows.sort((a, b) => a.until - b.until || a.name.localeCompare(b.name, "ko"));
}

export function goldenCareOverview(state, shop, now = Date.now()) {
  const setting = goldenSetting(state, shop.id);
  const targets = goldenTargets(state, shop.id, now);
  const coupons = goldenCoupons(state, shop.id).map(entry => entry.coupon);
  const today = kstDate(now);
  const top = targets.find(row => row.consent) ?? targets[0];
  return {
    enabled: setting.enabled, reward: setting.reward, rewardLabel: goldenCareRewards[setting.reward].label,
    rewards: Object.entries(goldenCareRewards).map(([key, value]) => ({ key, label: value.label })),
    windowHours: 48,
    targets: targets.slice(0, 8), targetCount: targets.length, consented: targets.filter(row => row.consent).length,
    issued: coupons.length, used: coupons.filter(coupon => coupon.used).length,
    issuedToday: coupons.filter(coupon => kstDate(coupon.issuedAt ?? 0) === today).length,
    usedToday: coupons.filter(coupon => coupon.used && kstDate(coupon.used) === today).length,
    message: top ? goldenCareMessage(shop, setting.reward, top.firstAt, now)
      : "첫 방문 후 48시간 안에 다시 오면 " + goldenCareRewards[setting.reward].label,
  };
}

export function setGoldenCare(state, shop, data, now = Date.now()) {
  if (data.enabled !== undefined && typeof data.enabled !== "boolean") throw new Error("골든타임 케어 스위치 상태를 확인해 주세요.");
  if (data.reward !== undefined && !Object.hasOwn(goldenCareRewards, data.reward)) throw new Error("골든타임 혜택을 다시 선택해 주세요.");
  if (data.enabled === undefined && data.reward === undefined) throw new Error("바꿀 골든타임 설정을 확인해 주세요.");
  state.goldenCare ??= {};
  const saved = state.goldenCare[shop.id] ??= { enabled: false, reward: "sizeup", issued: {} };
  saved.issued ??= {};
  if (data.enabled !== undefined) saved.enabled = data.enabled;
  if (data.reward !== undefined) saved.reward = data.reward;
  saved.updatedAt = now;
  return goldenCareOverview(state, shop, now);
}

export function issueGoldenCoupon(state, shop, member, data = {}, now = Date.now()) {
  if (!member) throw new Error("골든타임 쿠폰을 보낼 고객을 확인해 주세요.");
  const setting = goldenSetting(state, shop.id);
  if (!setting.enabled) throw new Error("골든타임 케어가 꺼져 있어요. 먼저 켜 주세요.");
  const window = goldenWindow(state, shop.id, member.code, now);
  if (!window) throw new Error("지금은 48시간 골든타임 케어 대상 고객이 아니에요.");
  if (member.storeConsents?.[shop.id]?.enabled !== true) throw new Error("앱 내 혜택 수신에 동의한 고객에게만 보낼 수 있어요.");
  state.goldenCare ??= {};
  const config = state.goldenCare[shop.id] ??= { enabled: true, reward: setting.reward, issued: {} };
  const issued = config.issued ??= {};
  const reference = data.reference === undefined || data.reference === null || data.reference === "" ? "" : referenceOf(data.reference);
  if (reference && issued[reference]) {
    const previous = (member.coupons ?? []).find(coupon => coupon.id === issued[reference].coupon);
    if (previous) return { coupon: goldenCouponView(previous), duplicate: true };
  }
  const existing = (member.coupons ?? []).find(coupon => coupon.kind === "golden" && coupon.shop === shop.id &&
    coupon.goldenFrom === window.firstAt && !coupon.voided);
  if (existing) {
    if (!existing.used && existing.expires > now) return { coupon: goldenCouponView(existing), duplicate: true };
    throw new Error("이번 첫 방문의 골든타임 쿠폰은 이미 사용했어요.");
  }
  const reward = goldenCareRewards[setting.reward];
  const coupon = { id: newId(), shop: shop.id, kind: "golden", goldenFrom: window.firstAt, goldenReward: setting.reward,
    title: reward.title, itemName: shop.menu[0][0], discountAmount: reward.discountAmount, minPurchase: 0,
    startsAt: now, expires: window.until, issuedAt: now, used: null, fee: 0 };
  member.coupons ??= [];
  member.coupons.push(coupon);
  issued[reference || "visit:" + member.code + ":" + window.firstAt] = { member: member.code, coupon: coupon.id, time: now };
  return { coupon: goldenCouponView(coupon), duplicate: false };
}

// 손님 앱 홈·쿠폰함에 띄울 골든타임 안내. 아직 쿠폰이 없어도 조건에 맞으면 배너를 보여 준다.
export function goldenCareFeed(state, member, shops, now = Date.now()) {
  if (!member) return [];
  return shops.flatMap(shop => {
    const setting = goldenSetting(state, shop.id);
    if (!setting.enabled || member.storeConsents?.[shop.id]?.enabled !== true) return [];
    const window = goldenWindow(state, shop.id, member.code, now);
    if (!window) return [];
    const coupon = (member.coupons ?? []).find(entry => entry.kind === "golden" && entry.shop === shop.id &&
      entry.goldenFrom === window.firstAt && !entry.voided);
    // 이미 받아 쓴 첫 방문이면 배너를 다시 띄우지 않는다.
    if (coupon?.used) return [];
    return [{ shop: shop.id, shopName: shop.name, area: shop.area, reward: setting.reward,
      rewardLabel: goldenCareRewards[setting.reward].label,
      message: goldenCareMessage(shop, setting.reward, window.firstAt, now),
      firstAt: window.firstAt, until: window.until, hoursLeft: Math.max(1, Math.ceil((window.until - now) / 3600000)),
      coupon: coupon && !coupon.used && coupon.expires > now ? goldenCouponView(coupon) : null }];
  });
}

// ── 6. 동네 카페 연합 크로스 쿠폰 ───────────────────────────────────────────
// 참여를 켠 매장끼리 이어진다. A 매장에서 스탬프를 적립한 고객이 다음 매장의 할인 쿠폰을 받는다.
export const crossClubDiscount = 1000;
export const crossClubTitle = "동네 카페 연합 크로스 쿠폰";
const crossClubWindowMs = 30 * dayMs;

const crossSetting = (state, shopId) => state.crossClub?.[shopId]?.enabled === true;
const crossClub = (state, shops) => shops.filter(shop => crossSetting(state, shop.id));
const nextPartner = (club, shop) => club[(club.indexOf(shop) + 1) % club.length];

function crossCoupons(state) {
  return Object.values(state.members ?? {}).flatMap(member => (member.coupons ?? []).filter(coupon => coupon.kind === "cross"));
}

export function crossClubConfig(state, shop, shops, now = Date.now()) {
  const club = crossClub(state, shops);
  const today = kstDate(now);
  const coupons = crossCoupons(state);
  const issued = coupons.filter(coupon => coupon.fromShop === shop.id);
  const usedHere = coupons.filter(coupon => coupon.shop === shop.id && coupon.used);
  const partner = club.length > 1 && crossSetting(state, shop.id) ? nextPartner(club, shop) : null;
  return {
    title: crossClubTitle, discount: crossClubDiscount, enabled: crossSetting(state, shop.id),
    clubSize: club.length, partner: partner ? { id: partner.id, name: partner.name, area: partner.area } : null,
    shops: shops.map(entry => ({ id: entry.id, name: entry.name, area: entry.area, enabled: crossSetting(state, entry.id), ours: entry.id === shop.id })),
    issued: issued.length, issuedToday: issued.filter(coupon => kstDate(coupon.issuedAt ?? 0) === today).length,
    used: usedHere.length, usedToday: usedHere.filter(coupon => kstDate(coupon.used) === today).length,
  };
}

export function setCrossClub(state, shop, data, now = Date.now()) {
  if (typeof data.enabled !== "boolean") throw new Error("크로스 쿠폰 참여 스위치 상태를 확인해 주세요.");
  state.crossClub ??= {};
  const saved = state.crossClub[shop.id] ??= {};
  saved.enabled = data.enabled;
  saved.updatedAt = now;
  return { enabled: saved.enabled };
}

export function crossClubFeed(state, member, shops, now = Date.now()) {
  const club = crossClub(state, shops);
  if (club.length < 2) return null;
  let from = null, lastAt = 0;
  for (const shop of club) {
    const times = [...(retentionVisits(state, shop.id, now).get(member?.code)?.values() ?? [])];
    const last = times.length ? Math.max(...times) : 0;
    if (last > lastAt) { from = shop; lastAt = last; }
  }
  if (!from) from = club[0];
  const to = nextPartner(club, from);
  const previous = (member?.coupons ?? []).filter(coupon => coupon.kind === "cross" && coupon.fromShop === from.id)
    .sort((a, b) => (b.issuedAt ?? 0) - (a.issuedAt ?? 0))[0] ?? null;
  const recent = lastAt !== 0 && now - lastAt <= crossClubWindowMs;
  const coupon = (member?.coupons ?? []).find(entry => entry.kind === "cross" && entry.shop === to.id &&
    !entry.used && !entry.voided && entry.expires > now);
  return {
    title: crossClubTitle, discount: crossClubDiscount,
    shops: club.map(entry => ({ id: entry.id, name: entry.name, area: entry.area, initials: entry.initials, tone: entry.tone })),
    from: from.id, fromName: from.name, to: to.id, toName: to.name,
    condition: from.name + "에서 스탬프 1개 적립하면 " + to.name + " " + crossClubDiscount.toLocaleString("ko-KR") + "원 할인 쿠폰",
    eligible: recent && (!previous || lastAt > (previous.issuedAt ?? 0)),
    lastVisit: lastAt || null,
    coupon: coupon ? { id: coupon.id, title: coupon.title, expires: coupon.expires, shop: coupon.shop } : null,
  };
}

export function claimCrossCoupon(state, member, shops, data = {}, now = Date.now()) {
  if (!member) throw new Error("크로스 쿠폰을 받을 고객을 확인해 주세요.");
  const club = crossClub(state, shops);
  if (club.length < 2) throw new Error("지금은 크로스 쿠폰에 참여 중인 동네 카페가 부족해요.");
  const from = club.find(shop => shop.id === data.shop);
  if (!from) throw new Error("크로스 쿠폰에 참여 중인 매장을 다시 선택해 주세요.");
  const to = nextPartner(club, from);
  const times = [...(retentionVisits(state, from.id, now).get(member.code)?.values() ?? [])];
  const lastAt = times.length ? Math.max(...times) : 0;
  if (!lastAt || now - lastAt > crossClubWindowMs) throw new Error(from.name + "에서 스탬프를 1개 적립하면 받을 수 있어요.");
  const active = (member.coupons ?? []).find(coupon => coupon.kind === "cross" && coupon.shop === to.id && !coupon.used && !coupon.voided && coupon.expires > now);
  if (active) return { coupon: { id: active.id, title: active.title, expires: active.expires, shop: active.shop }, duplicate: true };
  const previous = (member.coupons ?? []).filter(coupon => coupon.kind === "cross" && coupon.fromShop === from.id)
    .sort((a, b) => (b.issuedAt ?? 0) - (a.issuedAt ?? 0))[0] ?? null;
  if (previous && lastAt <= (previous.issuedAt ?? 0)) throw new Error("새로 스탬프를 적립하면 크로스 쿠폰을 다시 받을 수 있어요.");
  const coupon = { id: newId(), shop: to.id, kind: "cross", fromShop: from.id,
    title: from.name + " → " + to.name + " " + crossClubDiscount.toLocaleString("ko-KR") + "원 할인",
    discountAmount: crossClubDiscount, minPurchase: 0, startsAt: now, expires: now + 7 * dayMs, issuedAt: now, used: null, fee: 0 };
  member.coupons ??= [];
  member.coupons.push(coupon);
  return { coupon: { id: coupon.id, title: coupon.title, expires: coupon.expires, shop: coupon.shop }, duplicate: false };
}
