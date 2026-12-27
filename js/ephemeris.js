/**
 * Analytical J2000 Keplerian Ephemeris, Hohmann Transfer & Space Weather Parser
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
  const MU_SUN_KM3_S2 = 1.32712440018e11;

  const ORBITAL_PERIOD_DAYS = {
    mercury: 87.969,
    venus: 224.701,
    earth: 365.256,
    mars: 686.98,
    jupiter: 4332.589,
    saturn: 10759.22,
    uranus: 30685.4,
    neptune: 60189.0,
  };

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
    if (PLANET_ELEMENTS[raw.split(' ')[0]]) return PLANET_ELEMENTS[raw.split(' ')[0]] ? raw.split(' ')[0] : null;
    return null;
  }

  function wrapSignedDegrees(deg) {
    let wrapped = ((deg % 360) + 360) % 360;
    if (wrapped > 180) wrapped -= 360;
    return wrapped;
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

  function computeHohmannTransfer(originInput, targetInput, date = new Date()) {
    const originKey = resolveKey(originInput);
    const targetKey = resolveKey(targetInput);
    if (!originKey || !targetKey || originKey === targetKey) {
      return null;
    }

    const refDate = date instanceof Date ? new Date(date.getTime()) : new Date(date);
    if (Number.isNaN(refDate.getTime())) {
      throw new Error('Invalid reference date supplied to Hohmann planner');
    }

    const a1 = PLANET_ELEMENTS[originKey][0];
    const a2 = PLANET_ELEMENTS[targetKey][0];
    const r1Km = a1 * AU_KM;
    const r2Km = a2 * AU_KM;
    const atAu = (a1 + a2) / 2;
    const atKm = (r1Km + r2Km) / 2;

    const v1KmS = Math.sqrt(MU_SUN_KM3_S2 / r1Km);
    const v2KmS = Math.sqrt(MU_SUN_KM3_S2 / r2Km);
    const vTransferDepart = Math.sqrt(MU_SUN_KM3_S2 * (2 / r1Km - 1 / atKm));
    const vTransferArrive = Math.sqrt(MU_SUN_KM3_S2 * (2 / r2Km - 1 / atKm));

    const dvDepartKmS = Math.abs(vTransferDepart - v1KmS);
    const dvArriveKmS = Math.abs(v2KmS - vTransferArrive);
    const totalDvKmS = dvDepartKmS + dvArriveKmS;

    const tofSeconds = Math.PI * Math.sqrt(Math.pow(atKm, 3) / MU_SUN_KM3_S2);
    const tofDays = tofSeconds / 86400;
    const optimalPhaseDeg = wrapSignedDegrees(180 * (1 - Math.sqrt(Math.pow(atAu / a2, 3))));

    const p1 = ORBITAL_PERIOD_DAYS[originKey];
    const p2 = ORBITAL_PERIOD_DAYS[targetKey];
    const synodicPeriodDays = Math.abs(1 / (1 / p1 - 1 / p2));

    const originState = computeHeliocentricState(originKey, refDate);
    const targetState = computeHeliocentricState(targetKey, refDate);
    const currentPhaseDeg = wrapSignedDegrees(targetState.lonDeg - originState.lonDeg);
    const phaseErrorDeg = Math.abs(wrapSignedDegrees(optimalPhaseDeg - currentPhaseDeg));

    const scanDays = Math.min(5000, Math.ceil(synodicPeriodDays * 1.15));
    let bestOffset = 0;
    let bestError = phaseErrorDeg;
    const baseMs = refDate.getTime();
    for (let day = 1; day <= scanDays; day++) {
      const candidate = new Date(baseMs + day * 86400000);
      const oS = computeHeliocentricState(originKey, candidate);
      const tS = computeHeliocentricState(targetKey, candidate);
      const err = Math.abs(wrapSignedDegrees(optimalPhaseDeg - wrapSignedDegrees(tS.lonDeg - oS.lonDeg)));
      if (err < bestError) {
        bestError = err;
        bestOffset = day;
      }
    }

    const nextWindowDate = new Date(baseMs + bestOffset * 86400000);
    return {
      originKey,
      targetKey,
      transferDirection: a2 > a1 ? 'outbound' : 'inbound',
      semiMajorAxisAu: atAu,
      eccentricity: Math.abs(a2 - a1) / (a1 + a2),
      dvDepartKmS,
      dvArriveKmS,
      totalDvKmS,
      tofDays,
      optimalPhaseDeg,
      currentPhaseDeg,
      phaseErrorDeg,
      synodicPeriodDays,
      daysUntilWindow: bestOffset,
      nextWindowIso: nextWindowDate.toISOString().slice(0, 10),
      originLonRad: originState.lonRad,
      targetLonRad: targetState.lonRad,
    };
  }

  function classifyKpScale(kp) {
    if (!Number.isFinite(kp) || kp < 5) return 'G0 Quiet';
    if (kp < 6) return 'G1 Minor';
    if (kp < 7) return 'G2 Moderate';
    if (kp < 8) return 'G3 Strong';
    if (kp < 9) return 'G4 Severe';
    return 'G5 Extreme';
  }

  function parseSpaceWeatherPayloads(kpPayload, windPayload) {
    let kp = null;
    let kpTime = null;
    if (Array.isArray(kpPayload) && kpPayload.length > 0) {
      const latest = kpPayload[kpPayload.length - 1];
      if (Array.isArray(latest) && latest.length >= 2) {
        const parsedKp = Number(latest[1]);
        if (Number.isFinite(parsedKp) && parsedKp >= 0 && parsedKp <= 9.5) {
          kp = parsedKp;
          kpTime = typeof latest[0] === 'string' ? latest[0] : null;
        }
      } else if (latest && typeof latest === 'object') {
        const candidate = latest.Kp ?? latest.estimated_kp ?? latest.kp_index;
        const parsedKp = Number(candidate);
        if (Number.isFinite(parsedKp) && parsedKp >= 0 && parsedKp <= 9.5) {
          kp = parsedKp;
          kpTime = typeof latest.time_tag === 'string' ? latest.time_tag : null;
        }
      }
    }

    let solarWindSpeedKmS = null;
    let protonDensityCm3 = null;
    let windTime = null;
    if (Array.isArray(windPayload) && windPayload.length > 0) {
      for (let i = windPayload.length - 1; i >= 0; i--) {
        const row = windPayload[i];
        if (row && typeof row === 'object' && !Array.isArray(row)) {
          const speed = Number(row.proton_speed);
          const density = Number(row.proton_density);
          if (Number.isFinite(speed) && speed > 0) {
            solarWindSpeedKmS = speed;
            protonDensityCm3 = Number.isFinite(density) && density >= 0 ? density : null;
            windTime = typeof row.time_tag === 'string' ? row.time_tag : null;
            break;
          }
        }
      }
    }

    return {
      source: 'NOAA SWPC',
      live: kp !== null || solarWindSpeedKmS !== null,
      kp,
      stormScale: kp !== null ? classifyKpScale(kp) : 'Nominal',
      kpTime,
      solarWindSpeedKmS,
      protonDensityCm3,
      windTime,
    };
  }

  return {
    AU_KM,
    SPEED_OF_LIGHT_KM_S,
    MU_SUN_KM3_S2,
    ORBITAL_PERIOD_DAYS,
    PLANET_ELEMENTS,
    resolveKey,
    wrapSignedDegrees,
    toJulianEphemerisDate,
    computeHeliocentricState,
    computeSnapshot,
    computeHohmannTransfer,
    classifyKpScale,
    parseSpaceWeatherPayloads,
    formatDelaySeconds,
  };
});
