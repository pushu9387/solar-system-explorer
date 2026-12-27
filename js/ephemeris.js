/**
 * Analytical J2000 Keplerian Ephemeris Engine (1800 AD - 2050 AD)
 * Reference: E. M. Standish (JPL / Caltech) "Keplerian Elements for Approximate Positions of the Major Planets"
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SolarEphemeris = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const AU_KM = 149597870.7;
  const SPEED_OF_LIGHT_KM_S = 299792.458;

  // Format: [a0, a_dot, e0, e_dot, I0, I_dot, L0, L_dot, wbar0, wbar_dot, omega0, omega_dot]
  const PLANET_ELEMENTS = {
    mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.25032350, 149474.07224105, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    venus: [0.72333566, 0.00000390, 0.00677672, -0.00004107, 3.39467605, -0.00078890, 181.97970850, 58517.81538729, 131.53298448, 0.00268329, 76.67984250, -0.27769418],
    earth: [1.00000261, 0.00000562, 0.01671123, -0.00004392, 0.00001531, -0.01294668, 100.46435913, 35999.37244981, 102.93734808, 0.32327364, 0.0, 0.0],
    mars: [1.52366231, 0.00000722, 0.09341233, 0.00011902, 1.85061450, -0.00743857, 355.45331735, 19140.30268499, 336.0408439, 0.44441088, 49.55740721, -0.29257343],
    jupiter: [5.20336301, 0.00060737, 0.04839266, -0.00012880, 1.30539692, -0.00542665, 34.35151874, 3034.90567464, 14.33120688, 0.21252668, 100.47390909, 0.20469106],
    saturn: [9.53707032, -0.00301530, 0.05415060, -0.00036762, 2.48446136, 0.00159518, 49.95424423, 1222.11494724, 93.05723748, 0.55099236, 113.66242448, -0.28867794],
    uranus: [19.19126393, 0.00152014, 0.04716771, -0.00019150, 0.76986419, -0.00130870, 313.23810451, 428.48202785, 173.00529106, 0.07740595, 74.00595700, 0.04496982],
    neptune: [30.06896348, -0.00125196, 0.00858587, 0.00002510, 1.76916699, -0.00363576, 304.87997035, 218.45945325, 48.12363475, 0.03087133, 131.78405704, -0.00639454],
  };

  function resolveKey(nameOrKey) {
    const raw = String(nameOrKey || '').trim().toLowerCase();
    if (PLANET_ELEMENTS[raw]) return raw;
    if (raw.startsWith('earth')) return 'earth';
    if (PLANET_ELEMENTS[raw.split(' ')[0]]) return raw.split(' ')[0];
    return null;
  }

  function toJulianEphemerisDate(date) {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) {
      throw new Error('Invalid date supplied to ephemeris solver');
    }
    return d.getTime() / 86400000 + 2440587.5;
  }

  function computeHeliocentricState(nameOrKey, date) {
    const key = resolveKey(nameOrKey);
    if (!key) return null;
    const el = PLANET_ELEMENTS[key];
    const jed = toJulianEphemerisDate(date);
    const T = (jed - 2451545.0) / 36525.0;

    const a = el[0] + el[1] * T;
    const e = el[2] + el[3] * T;
    const I = ((el[4] + el[5] * T) * Math.PI) / 180;
    const L = el[6] + el[7] * T;
    const wbarDeg = el[8] + el[9] * T;
    const wbar = (wbarDeg * Math.PI) / 180;
    const omega = ((el[10] + el[11] * T) * Math.PI) / 180;

    const w = wbar - omega;
    let mDeg = (L - wbarDeg) % 360;
    if (mDeg > 180) mDeg -= 360;
    if (mDeg < -180) mDeg += 360;
    const M = (mDeg * Math.PI) / 180;

    let E = M;
    for (let iter = 0; iter < 50; iter++) {
      const delta = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= delta;
      if (Math.abs(delta) < 1e-12) break;
    }

    const xv = a * (Math.cos(E) - e);
    const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const r = Math.hypot(xv, yv);
    const v = Math.atan2(yv, xv);
    const u = w + v;

    const cosOmega = Math.cos(omega);
    const sinOmega = Math.sin(omega);
    const cosU = Math.cos(u);
    const sinU = Math.sin(u);
    const cosI = Math.cos(I);
    const sinI = Math.sin(I);

    const x = r * (cosOmega * cosU - sinOmega * sinU * cosI);
    const y = r * (sinOmega * cosU + cosOmega * sinU * cosI);
    const z = r * (sinU * sinI);

    let lonDeg = (Math.atan2(y, x) * 180) / Math.PI;
    if (lonDeg < 0) lonDeg += 360;

    return {
      key,
      jed,
      x,
      y,
      z,
      rAu: r,
      rKm: r * AU_KM,
      lonRad: (lonDeg * Math.PI) / 180,
      lonDeg,
    };
  }

  function formatDelaySeconds(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '—';
    if (seconds < 120) return `${seconds.toFixed(1)} sec`;
    return `${(seconds / 60).toFixed(1)} min`;
  }

  function computeSnapshot(date) {
    const earth = computeHeliocentricState('earth', date);
    const states = {};
    for (const key of Object.keys(PLANET_ELEMENTS)) {
      const s = computeHeliocentricState(key, date);
      const earthDistAu = key === 'earth'
        ? 0
        : Math.hypot(s.x - earth.x, s.y - earth.y, s.z - earth.z);
      const earthDistKm = earthDistAu * AU_KM;
      const sunDelaySec = s.rKm / SPEED_OF_LIGHT_KM_S;
      const earthDelaySec = earthDistKm / SPEED_OF_LIGHT_KM_S;
      states[key] = {
        ...s,
        earthDistAu,
        earthDistKm,
        sunDelayLabel: formatDelaySeconds(sunDelaySec),
        earthDelayLabel: key === 'earth' ? '0.0 sec (Observer)' : formatDelaySeconds(earthDelaySec),
      };
    }
    return {
      isoDate: (date instanceof Date ? date : new Date(date)).toISOString().slice(0, 10),
      jed: earth.jed,
      planets: states,
    };
  }

  return {
    AU_KM,
    SPEED_OF_LIGHT_KM_S,
    PLANET_ELEMENTS,
    resolveKey,
    toJulianEphemerisDate,
    computeHeliocentricState,
    computeSnapshot,
    formatDelaySeconds,
  };
});
