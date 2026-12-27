import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const require = createRequire(import.meta.url);
const ephemeris = require("../js/ephemeris.js");

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const html = read("index.html");
const js = read("js/main.js");
const ephemJs = read("js/ephemeris.js");
const css = read("css/style.css");
const readme = read("README.md");
const license = read("LICENSE");
const csp = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1] ?? "";

assert.ok(csp.includes("default-src 'self'"), "CSP must default to same-origin resources");
assert.ok(csp.includes("script-src 'self'"), "CSP must block inline and third-party scripts");
assert.ok(csp.includes("object-src 'none'"), "CSP must disable plugin content");
assert.ok(csp.includes("frame-src 'none'"), "CSP must block embedded frames");
assert.ok(html.includes('name="referrer" content="no-referrer"'), "Referrer policy must be explicit");
assert.ok(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html), "No remote font provider should be contacted");
assert.ok(!/<script[^>]+src=["']https?:/i.test(html), "No remote JavaScript may be loaded");
assert.ok(!/@import\s+url\(["']?https?:/i.test(css), "No remote CSS imports may be loaded");
assert.ok(
  !/\.innerHTML\s*=|\bdocument\.write\s*\(|\beval\s*\(|new\s+Function\s*\(/.test(js + "\n" + ephemJs),
  "Dynamic DOM must use safe DOM APIs; eval and HTML-string sinks are prohibited"
);
assert.ok(js.includes("console.debug('[Solar System Explorer]'"), "Debug logger must not recurse");
assert.ok(!/function debugLog\([^)]*\)\s*\{[^}]*debugLog\(/.test(js), "Debug logger must not recursively call itself");
assert.ok(
  !/(Pratyush|Ranjan|github\.io)/i.test(html + "\n" + readme + "\n" + license),
  "Personal full names and stale public GitHub Pages links must not appear in source"
);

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
assert.ok(readme.includes("not mission-grade JPL Horizons"), "Scientific precision scope must be documented");
assert.ok(html.includes("Moons (2026 ref.)"), "Changing satellite counts must be dated in the UI");
assert.equal((html.match(/for="real-scale"/g) ?? []).length, 1, "Real-scale control must have one label");
assert.equal((html.match(/for="auto-rotate"/g) ?? []).length, 1, "Auto-orbit control must have one label");

// Ephemeris solver sanity tests (J2000.0 epoch: 2000-01-01T12:00:00Z)
const j2000 = ephemeris.computeSnapshot(new Date("2000-01-01T12:00:00Z"));
assert.equal(Math.round(j2000.jed), 2451545);
assert.ok(j2000.planets.earth.rAu > 0.98 && j2000.planets.earth.rAu < 1.02, "Earth solar distance must stay ~1 AU");
assert.ok(j2000.planets.mercury.rAu > 0.30 && j2000.planets.mercury.rAu < 0.47, "Mercury radius within perihelion/aphelion");
assert.ok(j2000.planets.mars.rAu > 1.38 && j2000.planets.mars.rAu < 1.67, "Mars radius within perihelion/aphelion");
assert.ok(j2000.planets.jupiter.rAu > 4.95 && j2000.planets.jupiter.rAu < 5.46, "Jupiter radius within orbit range");
assert.ok(j2000.planets.neptune.rAu > 29.8 && j2000.planets.neptune.rAu < 30.4, "Neptune radius within orbit range");
assert.ok(j2000.planets.earth.sunDelayLabel.includes("min"), "Earth sunlight delay should measure in minutes (~8.3 min)");

process.stdout.write("Solar System Explorer ephemeris, security, and asset checks passed.\n");
