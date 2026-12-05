#!/usr/bin/env node
// Builds the single HTML page that the Android WebView loads from res/raw/taggo_page.html.
// Usage: node tools/android-bundle.mjs --role customer|merchant --source <www dir> --out <file>
//
// Customer and merchant builds use the same web code; only the role markers below differ:
// - <meta name="taggo-app-role"> drives www/app.mjs (pos => POS-only entry, customer => home).
// - The Android manifest/MainActivity keep the NFC bridge identical for both roles.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROLES = { customer: "customer", merchant: "pos" };
const MODULES = ["retention.mjs", "campaigns.mjs", "checkout.mjs", "merchant-tools.mjs", "core.mjs", "customer.mjs", "views.mjs", "app.mjs"];
const LOCAL_IMPORT = /^import \{[^}\n]+\} from "\.\/(?:core|views|campaigns|customer|checkout|retention|merchant-tools)\.mjs";\r?\n/gm;
const EXPORT = /^export (?=(?:const|function|let|class)\s)/gm;

function parseArgs(argv) {
  const args = { role: "customer", source: null, out: null };
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index];
    const value = argv[index + 1];
    if (key === "--role") { args.role = value; index += 1; }
    else if (key === "--source") { args.source = value; index += 1; }
    else if (key === "--out") { args.out = value; index += 1; }
    else if (key === "--help" || key === "-h") { args.help = true; }
    else throw new Error(`Unknown argument: ${key}`);
  }
  return args;
}

export function bundleAndroidPage({ role = "customer", source }) {
  if (!Object.hasOwn(ROLES, role)) throw new Error(`Unknown role: ${role}. Use customer or merchant.`);
  const web = source ?? join(dirname(fileURLToPath(import.meta.url)), "..", "www");
  const read = file => readFileSync(join(web, file), "utf8");
  const dataUrl = (file, type) => `data:${type};base64,` + readFileSync(join(web, file)).toString("base64");

  const html = read("index.html");
  const styleLink = html.match(/<link rel="stylesheet" href="\.\/style\.css[^"]*">/);
  const qrLink = html.match(/<script src="\.\/qrcode\.js"><\/script>/);
  const scriptLink = html.match(/<script type="module" src="\.\/app\.mjs[^"]*"><\/script>/);
  if (!styleLink || !qrLink || !scriptLink) {
    throw new Error("The Android page could not be assembled from the web entry point (style.css, qrcode.js or app.mjs tag missing).");
  }

  let css = read("style.css").replace("./coffee-daylight.webp", dataUrl("coffee-daylight.webp", "image/webp"));
  css = css.replace("./fonts/PretendardVariable.woff2", dataUrl("fonts/PretendardVariable.woff2", "font/woff2"));
  css = "/*\n" + read("fonts/Pretendard-LICENSE.txt") + "\n*/\n" + css;

  const scripts = MODULES.map(file => {
    const code = read(file).replace(LOCAL_IMPORT, "").replace(EXPORT, "");
    if (/^import /m.test(code) || /^export /m.test(code)) throw new Error(`${file} still has module syntax after bundling.`);
    return code;
  }).join("\n");
  if (MODULES.some(file => file === "app.mjs") && !scripts.includes("window.tagGoReply")) {
    throw new Error("The bundled page is missing the native bridge reply handler.");
  }

  const policy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'">';
  const icon = dataUrl("icon-192.png", "image/png");

  let page = html
    .replace(/\s*<link rel="manifest"[^>]*>/, "")
    .replace(/\s*<link rel="stylesheet" href="https:\/\/unpkg\.com\/[^"]*">/g, "")
    .replace(/\s*<script src="https:\/\/unpkg\.com\/[^"]*"><\/script>/g, "")
    .replace(/\s*<script>\s*if \("serviceWorker" in navigator\)[\s\S]*?<\/script>/, "")
    // Replacement functions keep "$&" / "$'" in the pasted file contents literal.
    .replace(styleLink[0], () => `${policy}\n<style>\n${css}\n</style>`)
    .replace(qrLink[0], () => "<script>\n/*\n" + read("qrcode-LICENSE.txt") + "\n*/\n" + read("qrcode.js") + "\n</script>")
    .replace(scriptLink[0], () => '<script type="module">\n' + scripts + "\n</script>")
    .replace(/\.\/icon-192\.png/g, () => icon);

  const roleTag = `<meta name="taggo-app-role" content="${ROLES[role]}">`;
  if (/<meta name="taggo-app-role" content="[^"]*">/.test(page)) {
    page = page.replace(/<meta name="taggo-app-role" content="[^"]*">/, roleTag);
  } else {
    page = page.replace(/<meta charset="UTF-8">/, '<meta charset="UTF-8">\n  ' + roleTag);
  }

  if (/<script[^>]+src="https?:/.test(page) || /<link[^>]+href="https?:/.test(page)) {
    throw new Error("The packaged page still references an external script or stylesheet.");
  }
  if (!page.includes(roleTag)) throw new Error("The packaged page is missing its role marker.");
  return page;
}

const invoked = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invoked) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.out) {
    console.log("Usage: node tools/android-bundle.mjs --role customer|merchant --source <www dir> --out <file>");
    if (!args.help) process.exitCode = 1;
  } else {
    const page = bundleAndroidPage({ role: args.role, source: args.source });
    mkdirSync(dirname(resolve(args.out)), { recursive: true });
    writeFileSync(args.out, page);
    console.log(`android page: role=${args.role} bytes=${Buffer.byteLength(page)} -> ${args.out}`);
  }
}
