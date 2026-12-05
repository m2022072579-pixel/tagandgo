import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { bundleAndroidPage } from "../tools/android-bundle.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = file => readFileSync(join(root, file), "utf8");

const customer = bundleAndroidPage({ role: "customer" });
const merchant = bundleAndroidPage({ role: "merchant" });

test("the customer APK page opens the customer app with the Tag&Go identity", () => {
  assert.match(customer, /<meta name="taggo-app-role" content="customer">/);
  assert.doesNotMatch(customer, /content="pos"/);
  assert.match(customer, /--brand: #0046c7/);
  assert.match(customer, /--brand-light: #edf3ff/);
  assert.match(customer, /<span class="brand-name">Tag&amp;Go<\/span>/);
  assert.doesNotMatch(customer, /<span class="brand-name">MOA<\/span>/);
  assert.match(customer, /동네 카페 멤버십을 불러오는 중이에요/);
});

test("the merchant APK page opens the POS screen with the same bundle", () => {
  assert.match(merchant, /<meta name="taggo-app-role" content="pos">/);
  assert.match(merchant, /--brand: #0046c7/);
  assert.match(merchant, /<span class="brand-name">Tag&amp;Go<\/span>/);
  // The role marker is what makes www/app.mjs start on the POS page and drop the customer tabs.
  const app = read("www/app.mjs");
  assert.match(app, /const appRole = document\.querySelector\('meta\[name="taggo-app-role"\]'\)\?\.content \?\? "";/);
  assert.match(app, /const \{ desktopPos, posEntry \} = resolveAppEntry\(\{ role: appRole, pathname: location\.pathname, search: location\.search \}\);/);
  assert.match(app, /if \(desktopPos && page !== "pos"\) page = "pos";/);
  // The POS role renders the POS-only shell, so no customer tab or customer page is reachable.
  assert.match(read("www/views.mjs"), /if \(page === "pos"\) return posShell\(state\);/);
});

test("both packaged pages are self contained and keep the native bridge", () => {
  for (const [role, page] of [["customer", customer], ["merchant", merchant]]) {
    assert.match(page, /<meta http-equiv="Content-Security-Policy"/, role);
    assert.doesNotMatch(page, /<script[^>]+src="https?:/, role);
    assert.doesNotMatch(page, /<link[^>]+href="https?:/, role);
    assert.doesNotMatch(page, /^import \{/m, role);
    assert.doesNotMatch(page, /^export (?:const|function) /m, role);
    assert.match(page, /window\.tagGoReply = /, role);
    assert.match(page, /window\.tagGoRead = /, role);
    assert.match(page, /native\.startScan\(\)/, role);
    assert.match(page, /data:image\/png;base64,/, role);
    assert.match(page, /data:font\/woff2;base64,/, role);
  }
});

test("the packaged page is assembled exactly once, without replace-pattern duplication", () => {
  for (const [role, page] of [["customer", customer], ["merchant", merchant]]) {
    assert.equal((page.match(/<\/body>/g) ?? []).length, 1, role);
    assert.equal((page.match(/<\/html>/g) ?? []).length, 1, role);
    assert.equal((page.match(/<script/g) ?? []).length, 2, role);
    assert.equal((page.match(/<\/script>/g) ?? []).length, 2, role);
    assert.equal((page.match(/type="module"/g) ?? []).length, 1, role);
    assert.doesNotMatch(page, /src="\.\/app\.mjs/, role);
    // The classic QR library script is pasted whole (its "$'" text must not be read as a replace pattern).
    assert.match(page, /QR Code Generator for JavaScript/, role);
    assert.ok(page.trimEnd().endsWith("</html>"), role);
  }
});

test("the packaged module script stays valid ES module syntax", () => {
  const dir = mkdtempSync(join(tmpdir(), "taggo-bundle-"));
  for (const [role, page] of [["customer", customer], ["merchant", merchant]]) {
    const script = page.match(/<script type="module">\n([\s\S]*?)\n<\/script>/);
    assert.ok(script, role);
    const file = join(dir, role + ".mjs");
    writeFileSync(file, script[1]);
    assert.doesNotThrow(() => execFileSync(process.execPath, ["--check", file], { stdio: "pipe" }), role);
  }
});

test("customer and merchant manifests differ only in identity, never in NFC access", () => {
  const customerManifest = read("android/AndroidManifest.xml");
  const merchantManifest = read("android/AndroidManifest.merchant.xml");
  for (const manifest of [customerManifest, merchantManifest]) {
    assert.match(manifest, /<uses-permission android:name="android\.permission\.NFC"\/>/);
    assert.match(manifest, /<uses-permission android:name="android\.permission\.INTERNET"\/>/);
    assert.match(manifest, /<uses-feature android:name="android\.hardware\.nfc" android:required="false"\/>/);
    assert.match(manifest, /android:name="\.MainActivity" android:exported="true"/);
    assert.match(manifest, /<action android:name="android\.intent\.action\.MAIN"\/>/);
    assert.match(manifest, /<category android:name="android\.intent\.category\.LAUNCHER"\/>/);
  }
  assert.match(customerManifest, /package="com\.tagandgo\.pilot"/);
  assert.match(merchantManifest, /package="com\.tagandgo\.pilot\.pos"/);
  assert.match(customerManifest, /android:label="Tag&amp;Go"/);
  assert.match(merchantManifest, /android:label="Tag&amp;Go POS"/);
  const nfcLines = text => text.split(/\r?\n/).filter(line => /NFC|nfc/.test(line)).join("\n");
  assert.equal(nfcLines(customerManifest), nfcLines(merchantManifest));
});

test("the NFC reader bridge in MainActivity is unchanged and shared by both apps", () => {
  const java = read("android/src/com/tagandgo/pilot/MainActivity.java");
  assert.match(java, /nfc\.enableReaderMode\(this, tag ->/);
  assert.match(java, /FLAG_READER_NFC_A \| NfcAdapter\.FLAG_READER_NFC_B/);
  assert.match(java, /web\.addJavascriptInterface\(new Bridge\(\), "TagGoAndroid"\)/);
  assert.match(java, /window\.tagGoRead\(/);
  assert.match(java, /public void stampFeedback\(\)/);
  assert.match(java, /path\.matches\("\/api\/\(catalog\|join\|recover\|member\|pos\|counter\)"\)/);
  // The role only changes the package declaration that the build script substitutes.
  assert.match(java, /^package com\.tagandgo\.pilot;/m);
});

test("the build script produces both APKs from one NFC-safe source tree", () => {
  const script = read("build-android.ps1");
  assert.match(script, /\[ValidateSet\('customer', 'merchant', 'all'\)\]/);
  assert.match(script, /'--role', \$name, '--source', \$webSource/);
  assert.match(script, /AndroidManifest\.merchant\.xml/);
  assert.match(script, /TagAndGo-Android\.apk/);
  assert.match(script, /TagAndGo-POS-Android\.apk/);
  assert.match(script, /MainActivity\.java'\)\)\s*\r?\n\s*\$java = \$java\.Replace\('package com\.tagandgo\.pilot;'/);
  assert.equal((script.match(/\{/g) || []).length, (script.match(/\}/g) || []).length);
  assert.doesNotMatch(script, /unzip|Invoke-Expression/);
});

test("the shared web source keeps the December features with the Tag&Go identity", () => {
  const css = read("www/style.css");
  const app = read("www/app.mjs");
  const views = read("www/views.mjs");
  const html = read("www/index.html");
  assert.match(css, /--brand: #0046c7;/);
  assert.match(app, /function renderCafeMap\(\)/);
  assert.match(app, /function playOrderChime\(\)/);
  assert.match(app, /function normalizeReaderInput\(raw\)/);
  assert.match(views, /id="cafe-map"/);
  assert.match(views, /data-form="server"/);
  assert.match(html, /id="cafe-map"|leaflet@1\/9\/4|leaflet@1\.9\.4/);
  assert.match(html, /<title>Tag&amp;Go · 동네 카페 멤버십<\/title>/);
  // The web build keeps the role marker empty; the Android bundles replace it with customer or pos.
  assert.match(html, /name="taggo-app-role" content=""/);
  // 키링 셀프 등록·분실 잠금, 픽업 주문 실시간 알림·거절 사유, 스탬프 달성 무료 쿠폰
  assert.match(views, /data-form="register-tag"/);
  assert.match(views, /"nfc-register"/);
  assert.match(views, /pos-order-alert/);
  assert.match(views, /data-form="reject-order"/);
  assert.match(views, /reward-earned/);
  assert.match(views, /reward-pickup/);
  assert.match(app, /earnedRewards/);
  assert.match(app, /state\.registering/);
  assert.match(css, /\.pos-order-alert/);
  assert.match(views, /roiCard\(state\)/);
  assert.match(css, /\.pos-roi/);
});
