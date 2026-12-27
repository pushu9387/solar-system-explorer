# Solar System Explorer

[![Live on GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-38bdf8?style=flat-square&logo=github)](https://pushu9387.github.io/solar-system-explorer/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![GitHub](https://img.shields.io/badge/GitHub-%40pushu9387-3b82f6?style=flat-square)](https://github.com/pushu9387)

Interactive 3D WebGL educational visualization of selected Solar System bodies built with **Three.js**, **Tween.js**, and the browser **Web Speech API** by **Pratyush Ranjan** (`@pushu9387`). It is an educational model, not a precision ephemeris or spacecraft-navigation tool.

**Live Experience:** https://pushu9387.github.io/solar-system-explorer/

---

## Features

- **Mission-Control Glassmorphic HUD:** Collapsible left simulation controls, top mission bar (`Pause`, `Reset View`, `Fullscreen`, `VR Mode`), and responsive bottom celestial navigator rail.
- **Interactive Planetary Dossier:** Click any planet in 3D space or select it from the bottom quick-jump rail to inspect classification, diameter, distance, orbital/rotation periods, moons, atmosphere, and temperature.
- **Guided Cinematic Tour & Voice Narration:** Automated `Tween.js` fly-through across Sol, all 8 planets, Luna, Pluto, and Ceres with Web Speech API play/pause/stop narration controls.
- **Orbital Physics, Camera Follow & Scales:** Variable time-scale slider (`0x–15x`) + quick presets, live orbit-following camera while paused or in motion, proportional diameter scale toggle, elliptical orbits, 10,000-particle Asteroid Belt, and 5,000-particle Kuiper Belt.
- **Compare Worlds Matrix:** Interactive side-by-side comparison modal across all 12 celestial bodies showing diameter relative to Earth, light-travel time from the Sun, orbital periods, moons, temperatures, and one-click camera fly-to.
- **Keyboard Shortcuts:** `Space` (Pause/Resume orbits while preserving camera control), `R` (Reset Camera), `←`/`→` (Cycle celestial bodies), `Esc` (Close panels).

## Scientific scope and data freshness

- Planet sizes, orbital distances and time scales are deliberately compressed or adjusted to make the scene visible. Visual distances and orbit speeds are not to scale and must not be used for navigation, mission planning or scientific measurement.
- Known satellite counts are a dated reference, not live telemetry. The displayed 2026 reference values follow NASA's 2026 summaries; publication dates vary by planet and counts can change when new moons are confirmed. See [NASA Moon Facts](https://science.nasa.gov/solar-system/moons/facts/) and [NASA Space Place](https://spaceplace.nasa.gov/how-many-moons/en/).

## Privacy and security

- No account, analytics, tracking pixel, remote JavaScript CDN or remote font download is required. Textures and JavaScript libraries are served from this repository; fonts use the browser's system font stack.
- A restrictive Content Security Policy meta policy blocks third-party scripts, plugins, embeds and arbitrary network connections. Meta-delivered CSP cannot set `frame-ancestors` or replace HTTP security headers. GitHub Pages does not expose per-site header configuration, so header-only controls such as `X-Frame-Options`, HSTS and Permissions Policy cannot be guaranteed on the GitHub Pages hostname. The included Vercel configuration applies these response headers on Vercel deployments.
- Dynamic DOM content is created with `textContent` and DOM APIs; the app does not use `innerHTML`, `eval` or `document.write`.
- Third-party JavaScript libraries are vendored locally. The current Three.js global-build/add-on integration is a legacy API surface; do not replace only `three.min.js` with a new major release. A staged migration to a current ESM Three.js release is required, with visual regression and WebGL/WebXR compatibility checks.
- The GitHub Actions quality gate checks syntax, unsafe DOM insertion patterns, local script paths, CSP presence and whitespace errors. It does not replace browser-based WebGL, accessibility or security testing.

## Performance

- **Clean asset set:** every texture in `public/textures/` is referenced by the app; unused assets were removed.
- **Compressed textures:** all 16 textures are resized to 2048 px (max) and optimised — the asset folder went from **96 MB to about 3.5 MB**, so the observatory loads far faster on mobile data.

---

## Run Locally & Deploy

```bash
# Serve locally (recommended for texture loading)
npx serve .
```

Zero build step required — deployable directly via **GitHub Pages** or **Vercel** (`vercel.json` included).

---

## Author

- **Pratyush Ranjan** — B.Sc. Information Technology student (`@pushu9387`)
- **GitHub:** https://github.com/pushu9387
