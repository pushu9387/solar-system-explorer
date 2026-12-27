import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const html = read("index.html");
const js = read("js/main.js");
const css = read("css/style.css");
const readme = read("README.md");
const csp = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1] ?? "";

assert.ok(csp.includes("default-src 'self'"), "CSP must default to same-origin resources");
assert.ok(csp.includes("script-src 'self'"), "CSP must block inline and third-party scripts");
assert.ok(csp.includes("object-src 'none'"), "CSP must disable plugin content");
assert.ok(csp.includes("frame-src 'none'"), "CSP must block embedded frames");
assert.ok(html.includes('name="referrer" content="no-referrer"'), "Referrer policy must be explicit");
assert.ok(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html), "No remote font provider should be contacted");
assert.ok(!/<script[^>]+src=["']https?:/i.test(html), "No remote JavaScript may be loaded");
assert.ok(!/@import\s+url\(["']?https?:/i.test(css), "No remote CSS imports may be loaded");
assert.ok(!/\.innerHTML\s*=|\bdocument\.write\s*\(|\beval\s*\(|new\s+Function\s*\(/.test(js),
  "Dynamic DOM must use safe DOM APIs; eval and HTML-string sinks are prohibited");
assert.ok(js.includes("console.debug('[Solar System Explorer]'"), "Debug logger must not recurse");
assert.ok(!/function debugLog\([^)]*\)\s*\{[^}]*debugLog\(/.test(js), "Debug logger must not recursively call itself");

const scriptSources = [...html.matchAll(/<script\s+src=["']([^"']+)["']/gi)].map((match) => match[1]);
assert.ok(scriptSources.length > 0, "The local script list must not be empty");
for (const source of scriptSources) {
  assert.ok(!/^https?:/i.test(source), `Remote script reference is not allowed: ${source}`);
  assert.ok(existsSync(join(root, source)), `Local script asset is missing: ${source}`);
}

const textureNames = [...js.matchAll(/(?:texture|ringTexture):\s*'([^']+)'/g)].map((match) => match[1]);
assert.ok(textureNames.length > 0, "Planet texture manifest must not be empty");
for (const name of textureNames) {
  assert.ok(existsSync(join(root, "public", "textures", name)), `Texture asset is missing: ${name}`);
}

assert.ok(read("js/core/three.min.js").startsWith("/**"), "Vendored Three.js must retain its licence banner");
assert.ok(readme.includes("not a precision ephemeris"), "Scientific limitations must be documented");
assert.ok(html.includes("Moons (2026 ref.)"), "Changing satellite counts must be dated in the UI");
assert.equal((html.match(/for="real-scale"/g) ?? []).length, 1, "Real-scale control must have one label");
assert.equal((html.match(/for="auto-rotate"/g) ?? []).length, 1, "Auto-orbit control must have one label");

process.stdout.write("Solar System Explorer static security and asset checks passed.\n");
