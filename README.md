# Solar System Explorer

[![Live on GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-38bdf8?style=flat-square&logo=github)](https://pushu9387.github.io/solar-system-explorer/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![GitHub](https://img.shields.io/badge/GitHub-%40pushu9387-3b82f6?style=flat-square)](https://github.com/pushu9387)

Interactive 3D WebGL observatory of our solar system built with **Three.js**, **Tween.js**, and the **Web Speech API** by **Pratyush Ranjan** (`@pushu9387`).

**Live Experience:** https://pushu9387.github.io/solar-system-explorer/

---

## Features

- **Mission-Control Glassmorphic HUD:** Collapsible left simulation controls, top mission bar (`Pause`, `Reset View`, `Fullscreen`, `VR Mode`), and responsive bottom celestial navigator rail.
- **Interactive Planetary Dossier:** Click any planet in 3D space or select it from the bottom quick-jump rail to inspect classification, diameter, distance, orbital/rotation periods, moons, atmosphere, and temperature.
- **Guided Cinematic Tour & Voice Narration:** Automated `Tween.js` fly-through across Sol, all 8 planets, Luna, Pluto, and Ceres with Web Speech API play/pause/stop narration controls.
- **Orbital Physics, Camera Follow & Scales:** Variable time-scale slider (`0x–15x`) + quick presets, live orbit-following camera while paused or in motion, proportional diameter scale toggle, elliptical orbits, 10,000-particle Asteroid Belt, and 5,000-particle Kuiper Belt.
- **Compare Worlds Matrix:** Interactive side-by-side comparison modal across all 12 celestial bodies showing diameter relative to Earth, light-travel time from the Sun, orbital periods, moons, temperatures, and one-click camera fly-to.
- **Keyboard Shortcuts:** `Space` (Pause/Resume orbits while preserving camera control), `R` (Reset Camera), `←`/`→` (Cycle celestial bodies), `Esc` (Close panels).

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

- **Pratyush Ranjan** — Software Engineer (`@pushu9387`)
- **GitHub:** https://github.com/pushu9387
