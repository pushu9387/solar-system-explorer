# Solar System Explorer

[![Hosting](https://img.shields.io/badge/Live%20Site-GitHub%20Pages-222222?style=flat-square&logo=github)](https://pushu9387.github.io/solar-system-explorer/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

**[Open the Solar System Explorer](https://pushu9387.github.io/solar-system-explorer/)**

An interactive 3D WebGL solar-system observatory combining a Three.js scene, an analytical **J2000 Keplerian ephemeris solver** (`js/ephemeris.js`), mission-planning calculations, planetary comparisons, and Web Speech narration.

This repository is the public source for the GitHub Pages site. The browser-based observatory is hosted at the established project URL above.

---

## Key Capabilities

- **Analytical J2000 Ephemeris Engine (1800–2050 AD):** Solves Kepler's equation ($M = E - e\\sin E$) via Newton-Raphson iteration from JPL Standish Table 1 orbital elements to compute heliocentric longitude ($\\lambda^\\circ$), solar distance (AU and million km), Earth-to-planet distance, and one-way light/radio delay for a selected date.
- **Interplanetary Hohmann Mission Planner:** Computes departure and capture $\\Delta v$ (km/s), transfer flight time, optimal and current orbital phase angle, synodic period, and a candidate launch-window date, with a 3D transfer-ellipse visualization.
- **Dual Observation Modes:** Switch between **Live J2000 Ephemeris** (computed heliocentric longitudes for a selected UTC date) and **Time-Lapse Orbital Simulation** (0x–15x speed slider and presets).
- **Mission-Control HUD:** Responsive controls, pause and reset, fullscreen, optional WebXR VR mode, active-body camera tracking, and a bottom celestial navigation rail.
- **Compare Worlds & Telemetry Matrix:** Compare physical radii, computed solar and Earth distances, one-way light delay, reference moon counts, and surface temperatures.
- **Space-Weather Panel:** On the Vercel deployment, an optional serverless proxy retrieves NOAA SWPC Kp and solar-wind telemetry. GitHub Pages is static hosting and cannot run that API route; on this site the panel gracefully reports that NOAA telemetry is offline. The ephemeris, 3D scene, and mission tools remain browser-based.
- **Privacy & Security:** No cookies or analytics, strict Content Security Policy, no remote script dependencies, and safe DOM APIs without `innerHTML` or `eval`.

## Scientific Scope & Precision Notice

- **Visual 3D radii and orbital spacing** are compressed so inner and outer worlds remain visible together.
- **Ephemeris telemetry** uses JPL E. M. Standish mean Keplerian elements for the eight major planets across 1800–2050 AD. It is intended for education and visualization, not mission-grade JPL Horizons numerical integration.
- Pluto and Ceres retain reference catalog metadata in visual orbital mode.
- Moon counts are dated reference values and may change as additional irregular satellites are confirmed.

## GitHub Pages Publishing

The established public site is:

**https://pushu9387.github.io/solar-system-explorer/**

Publishing source: `main` branch, repository root (`/`). The `.nojekyll` marker keeps GitHub Pages from applying an unnecessary Jekyll build to this static application. Keep the Pages configuration on this source so updates to `main` are published to the same URL.

GitHub Pages is public, and this repository's source and commit history are public as well. Do not commit credentials, environment files, private keys, database URLs, personal records, or other sensitive data. The optional NOAA proxy is not part of the GitHub Pages runtime.

## Verification & Local Run

```bash
node --check js/ephemeris.js
node --check js/main.js
node tests/quality.mjs
npx serve .
```

The quality suite checks the ephemeris solver, Hohmann planner, NOAA payload parsing, local asset paths, CSP, static-hosting paths, and security invariants.
