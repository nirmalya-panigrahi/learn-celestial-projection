import type { LimitNotice } from './types';
import { clamp, degToRad } from './vec3';

// SI / Astronomical constants (CODATA 2018)
export const H_PLANCK = 6.62607015e-34; // J s
export const C_LIGHT = 2.99792458e8; // m / s
export const K_BOLTZMANN = 1.380649e-23; // J / K
export const HC_OVER_K_NM_K = 1.43877688e7; // nm * K
export const WIEN_B_NM_K = 2.897771955e6; // nm * K

export interface FilterBand {
  code: 'U' | 'B' | 'V' | 'R' | 'I' | 'K';
  name: string;
  lambdaNm: number;
  widthNm: number;
  color: string;
}

export const FILTER_BANDS: FilterBand[] = [
  { code: 'U', name: 'Ultraviolet', lambdaNm: 365, widthNm: 66, color: '#6D28D9' },
  { code: 'B', name: 'Blue', lambdaNm: 445, widthNm: 94, color: '#1D4ED8' },
  { code: 'V', name: 'Visual', lambdaNm: 551, widthNm: 88, color: '#0F766E' },
  { code: 'R', name: 'Red', lambdaNm: 658, widthNm: 138, color: '#DC2626' },
  { code: 'I', name: 'Near-IR', lambdaNm: 806, widthNm: 149, color: '#991B1B' },
  { code: 'K', name: 'IR (K)', lambdaNm: 2200, widthNm: 390, color: '#78350F' },
];

export interface PhotometryState {
  // Pogson & Distance Modulus
  m1: number;
  m2: number;
  distancePc: number;
  extinctionAv: number;
  // Blackbody & Filter Bands
  t1Kelvin: number;
  t2Kelvin: number;
  activeBand: FilterBand['code'];
  // Atmospheric Extinction & Airmass
  m0True: number;
  kExtinction: number;
  zenithDeg: number;
  snrTarget: number;
}

export const DEFAULT_PHOTOMETRY_STATE: PhotometryState = {
  m1: 2.0,
  m2: 3.5,
  distancePc: 25,
  extinctionAv: 0.2,

  t1Kelvin: 10000,
  t2Kelvin: 5000,
  activeBand: 'V',

  m0True: 8.1,
  kExtinction: 0.28,
  zenithDeg: 45,
  snrTarget: 100,
};

/**
 * Relative spectral radiance B_lambda(T) normalized arbitrarily to avoid overflow
 * in browser floats while keeping exact ratios B_lambda(T2) / B_lambda(T1).
 */
export function planckLambda(lambdaNm: number, tempK: number): number {
  const lam = Math.max(50, lambdaNm);
  const T = Math.max(500, tempK);
  const x = HC_OVER_K_NM_K / (lam * T);
  if (x > 100) return 0;
  // Scale in convenient units: (500 / lam)^5 / (exp(x) - 1)
  const lamRatio = 500 / lam;
  return (lamRatio ** 5) / (Math.exp(x) - 1);
}

/**
 * Plane-parallel secant airmass X = sec(z) vs. Young (1994) spherical-shell airmass.
 */
export function computeAirmass(zenithDeg: number): {
  secZ: number;
  young1994: number;
  planeParallelError: number;
  aboveHorizon: boolean;
} {
  const z = clamp(zenithDeg, 0, 89.5);
  const cosZ = Math.cos(degToRad(z));
  const secZ = 1 / Math.max(1e-4, cosZ);

  // Young (1994) formula valid accurately down to the horizon
  const num = 1.002432 * cosZ * cosZ + 0.148386 * cosZ + 0.0096467;
  const den = cosZ * cosZ * cosZ + 0.149864 * cosZ * cosZ + 0.0102963 * cosZ + 0.000303978;
  const young1994 = num / den;

  return {
    secZ,
    young1994,
    planeParallelError: secZ - young1994,
    aboveHorizon: z < 89.5,
  };
}

export interface PhotometryObservables {
  // Pogson & Distance
  fluxRatioF1OverF2: number;
  deltaM: number;
  combinedMag: number;
  distanceModulus: number;
  absMag1: number;
  absMag2: number;
  absMagCombined: number;
  magDropStar1: number; // brightening from adding star 2
  // Blackbody & Color
  wienPeak1Nm: number;
  wienPeak2Nm: number;
  bolometricRatioJ2OverJ1: number;
  bandRatioJ2OverJ1: number;
  activeFilter: FilterBand;
  colorBV1: number; // Ballesteros empirical B-V approximation from T_eff
  colorBV2: number;
  bandComparisons: Array<{ code: FilterBand['code']; lambdaNm: number; ratio: number; color: string }>;
  // Extinction & SNR
  airmassSecZ: number;
  airmassYoung: number;
  airmassErrorMag: number;
  mObsPlane: number;
  mObsYoung: number;
  fluxTransmission: number;
  magUncertaintyFromSNR: number; // 1.0857 / SNR
  // Analytical limits & traps
  pogsonLimits: LimitNotice[];
  blackbodyLimits: LimitNotice[];
  extinctionLimits: LimitNotice[];
}

/**
 * Ballesteros (2012) inverse approximation for B-V color index from effective temperature.
 */
function approxColorBV(tempK: number): number {
  // Solved for B-V from T = 4600 * (1/(0.92*(B-V)+1.7) + 1/(0.92*(B-V)+0.62))
  let bestBV = 0;
  let bestErr = Infinity;
  for (let bv = -0.35; bv <= 2.1; bv += 0.01) {
    const tEst = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
    const err = Math.abs(tEst - tempK);
    if (err < bestErr) {
      bestErr = err;
      bestBV = bv;
    }
  }
  return bestBV;
}

export function solvePhotometry(raw: PhotometryState): PhotometryObservables {
  const m1 = clamp(raw.m1, -5, 25);
  const m2 = clamp(raw.m2, -5, 25);
  const distancePc = clamp(raw.distancePc, 1, 100000);
  const extinctionAv = clamp(raw.extinctionAv, 0, 10);
  const t1Kelvin = clamp(raw.t1Kelvin, 2000, 35000);
  const t2Kelvin = clamp(raw.t2Kelvin, 2000, 35000);
  const zenithDeg = clamp(raw.zenithDeg, 0, 88);
  const snrTarget = clamp(raw.snrTarget, 5, 2000);

  // Pogson & combined magnitudes
  const deltaM = m2 - m1;
  const fluxRatioF1OverF2 = Math.pow(10, 0.4 * deltaM);
  const combinedFluxRel = Math.pow(10, -0.4 * m1) + Math.pow(10, -0.4 * m2);
  const combinedMag = -2.5 * Math.log10(combinedFluxRel);
  const magDropStar1 = m1 - combinedMag;

  const distanceModulus = 5 * Math.log10(distancePc / 10);
  const absMag1 = m1 - distanceModulus - extinctionAv;
  const absMag2 = m2 - distanceModulus - extinctionAv;
  const absMagCombined = combinedMag - distanceModulus - extinctionAv;

  // Blackbody ratios across bands
  const activeFilter = FILTER_BANDS.find((b) => b.code === raw.activeBand) ?? FILTER_BANDS[2];
  const wienPeak1Nm = WIEN_B_NM_K / t1Kelvin;
  const wienPeak2Nm = WIEN_B_NM_K / t2Kelvin;
  const bolometricRatioJ2OverJ1 = (t2Kelvin / t1Kelvin) ** 4;
  const b1Active = planckLambda(activeFilter.lambdaNm, t1Kelvin);
  const b2Active = planckLambda(activeFilter.lambdaNm, t2Kelvin);
  const bandRatioJ2OverJ1 = b1Active > 0 ? b2Active / b1Active : 0;

  const bandComparisons = FILTER_BANDS.map((band) => {
    const f1 = planckLambda(band.lambdaNm, t1Kelvin);
    const f2 = planckLambda(band.lambdaNm, t2Kelvin);
    return { code: band.code, lambdaNm: band.lambdaNm, ratio: f1 > 0 ? f2 / f1 : 0, color: band.color };
  });

  // Atmospheric extinction & SNR precision
  const am = computeAirmass(zenithDeg);
  const mObsPlane = raw.m0True + raw.kExtinction * am.secZ;
  const mObsYoung = raw.m0True + raw.kExtinction * am.young1994;
  const airmassErrorMag = mObsPlane - mObsYoung;
  const fluxTransmission = Math.pow(10, -0.4 * raw.kExtinction * am.young1994);
  const magUncertaintyFromSNR = (2.5 / Math.LN10) / snrTarget; // 1.0857 / SNR

  const pogsonLimits: LimitNotice[] = [];
  if (Math.abs(deltaM) < 0.05) {
    pogsonLimits.push({
      code: 'equal_twins_mag',
      label: 'Equal-brightness pair',
      formula: 'm_1 = m_2 \\implies m_{\\mathrm{tot}} = m_1 - 2.5\\log_{10}(2) \\approx m_1 - 0.753',
      explanation:
        'Combining two identical unresolved stars always brightens the system by $0.753\\text{ mag}$—never by averaging or adding magnitudes directly.',
      severity: 'info',
    });
  } else if (Math.abs(deltaM) >= 4.0) {
    pogsonLimits.push({
      code: 'dominant_primary_mag',
      label: 'Dominant primary limit',
      formula: 'F_2 / F_1 \\le 0.025 \\implies m_{\\mathrm{tot}} \\approx m_1 - 1.086(F_2/F_1)',
      explanation:
        'When one star outshines its companion by $\\ge 4\\text{ mag}$, total light is nearly indistinguishable from the brighter component alone.',
      severity: 'info',
    });
  }

  const blackbodyLimits: LimitNotice[] = [];
  const ratioDivergence = Math.abs(bandRatioJ2OverJ1 - bolometricRatioJ2OverJ1) / Math.max(1e-4, bolometricRatioJ2OverJ1);
  if (ratioDivergence > 0.35 && Math.abs(t1Kelvin - t2Kelvin) > 500) {
    blackbodyLimits.push({
      code: 'planck_vs_stefan_trap',
      label: 'Bandpass diverges from Stefan–Boltzmann',
      formula: `\\frac{B_{\\mathrm{${activeFilter.code}}}(T_2)}{B_{\\mathrm{${activeFilter.code}}}(T_1)} = ${bandRatioJ2OverJ1.toFixed(3)} \\neq \\left(\\frac{T_2}{T_1}\\right)^4 = ${bolometricRatioJ2OverJ1.toFixed(3)}`,
      explanation:
        'In the Wien tail (blue/UV) contrast steepens dramatically; in the Rayleigh–Jeans tail (infrared) contrast collapses toward $T_2/T_1$. Never blindly apply $(T_2/T_1)^4$ to single-band depths!',
      severity: 'warning',
    });
  }

  const extinctionLimits: LimitNotice[] = [];
  if (zenithDeg >= 70) {
    extinctionLimits.push({
      code: 'sec_z_breakdown',
      label: 'Plane-parallel airmass breaks down (z ≥ 70°)',
      formula: '\\sec z - X_{\\mathrm{Young}} = ' + am.planeParallelError.toFixed(3),
      explanation:
        'Near the horizon, atmospheric curvature and refraction make $X = \\sec z$ diverge to infinity. Use the spherical-shell Young (1994) airmass model instead.',
      severity: 'warning',
    });
  }

  return {
    fluxRatioF1OverF2,
    deltaM,
    combinedMag,
    distanceModulus,
    absMag1,
    absMag2,
    absMagCombined,
    magDropStar1,
    wienPeak1Nm,
    wienPeak2Nm,
    bolometricRatioJ2OverJ1,
    bandRatioJ2OverJ1,
    activeFilter,
    colorBV1: approxColorBV(t1Kelvin),
    colorBV2: approxColorBV(t2Kelvin),
    bandComparisons,
    airmassSecZ: am.secZ,
    airmassYoung: am.young1994,
    airmassErrorMag,
    mObsPlane,
    mObsYoung,
    fluxTransmission,
    magUncertaintyFromSNR,
    pogsonLimits,
    blackbodyLimits,
    extinctionLimits,
  };
}
