# Solar System Explorer

[![Hosting](https://img.shields.io/badge/Hosting-Vercel%20Free-000000?style=flat-square&logo=vercel)](https://solar-system-explorer-six-jet.vercel.app/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![GitHub](https://img.shields.io/badge/GitHub-%40pushu9387-3b82f6?style=flat-square)](https://github.com/pushu9387)

Interactive 3D WebGL solar system observatory combining a compressed Three.js scene with an analytical **J2000 Keplerian ephemeris solver** (`js/ephemeris.js`) and Web Speech narration. Source repository is kept private; the static observatory runs publicly on Vercel Hobby at zero cost. **Official live demo:** [Open Solar System Explorer](https://solar-system-explorer-six-jet.vercel.app/). The old GitHub Pages URL is retired; use the Vercel URL for public sharing.

---

## Key Capabilities

- **Analytical J2000 Ephemeris Engine (1800–2050 AD):** Solves Kepler's equation ($M = E - e\sin E$) via Newton-Raphson iteration from JPL Standish Table 1 orbital elements (`js/ephemeris.js`) to compute live heliocentric longitude ($\lambda^\circ$), solar distance (AU & million km), live Earth-to-planet distance, and one-way light/radio delay for any calendar date.
- **Interplanetary Hohmann Mission Planner:** Computes departure & capture $\Delta v$ (`km/s`), transfer flight time, optimal vs. current orbital phase angle, synodic period, next optimal J2000 launch window date, and renders the 3D orbital transfer ellipse right inside the Three.js scene.
- **Live NOAA Space Weather Telemetry (`/api/space-weather`):** Serverless proxy with 5-minute edge cache fetching live NOAA SWPC Planetary Kp geomagnetic index & RTSW solar wind velocity (`km/s`) using zero paid APIs (falling back cleanly in static/offline environments).
- **Dual Observation Modes:** Switch between **Live J2000 Ephemeris** (true heliocentric longitudes for any chosen UTC date) and **Time-Lapse Orbital Simulation** (`0x–15x` speed slider & presets, starting from current ephemeris longitudes).
- **Mission-Control Glassmorphic HUD:** Collapsible left controls drawer, `Pause`, `Reset View`, `Fullscreen`, optional WebXR VR mode, active body camera tracking, and responsive bottom celestial rail.
- **Compare Worlds & Telemetry Matrix:** Live-filtered comparison table showing physical radii relative to Earth, computed solar & Earth distances, one-way light delay, reference moon counts, surface temperatures, and instant camera fly-to.
- **Privacy & Security Hardened:** Zero cookies, zero tracking analytics, strict CSP (`script-src 'self'`, `object-src 'none'`, `frame-src 'none'`), `Referrer-Policy: no-referrer`, pure DOM APIs (no `innerHTML`/`eval`), and vendored local scripts only.

## Scientific Scope & Precision Notice

- **Visual 3D radii and orbital spacing** on the WebGL canvas are compressed so inner and outer worlds remain visible together cleanly.
- **Ephemeris telemetry** uses JPL E. M. Standish mean Keplerian elements for the eight major planets across 1800–2050 AD (typical arcminute/sub-degree educational accuracy, not mission-grade JPL Horizons numerical integration). Pluto and Ceres retain reference catalog metadata in visual orbital mode.
- **Moon counts** reflect NASA 2026 summary references (`Moons (2026 ref.)`) and may change as additional irregular satellites are confirmed.

## Verification & Local Run

```bash
node --check js/ephemeris.js js/main.js
node tests/quality.mjs
npx serve .
```
