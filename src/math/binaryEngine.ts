import type { LimitNotice } from './types';
import { clamp, degToRad, radToDeg } from './vec3';

export const G_SI = 6.6743e-11; // m^3 kg^-1 s^-2
export const SOLAR_MASS_KG = 1.98847e30;
export const SOLAR_RADIUS_M = 6.957e8;
export const DAY_SEC = 86400;

export interface BinaryState {
  periodDays: number; // P in days
  aTotalSolarRadii: number; // total relative semimajor axis a in R_sun
  qMassRatio: number; // q = m2 / m1 in [0.05, 1.5]
  e: number; // eccentricity in [0, 0.85]
  iDeg: number; // inclination in [0, 90] deg
  omegaDeg: number; // argument of periastron of star 2 (0..360)
  OmegaDeg: number; // longitude of ascending node (0..360)
  gammaKms: number; // systemic velocity in km/s
  r1OverA: number; // R1 / a
  r2OverA: number; // R2 / a
  j2OverJ1: number; // surface brightness ratio J2 / J1
  u1: number; // linear limb-darkening coefficient
  u2: number; // quadratic limb-darkening coefficient
  l3Fraction: number; // third light fraction L3 / (L1 + L2 + L3) in [0, 0.9]
  activePhase: number; // scrubbed orbital phase in [0, 1)
}

export const DEFAULT_BINARY_STATE: BinaryState = {
  periodDays: 4.2,
  aTotalSolarRadii: 16,
  qMassRatio: 0.65,
  e: 0.22,
  iDeg: 85.5,
  omegaDeg: 40,
  OmegaDeg: 18,
  gammaKms: 14,
  r1OverA: 0.16,
  r2OverA: 0.11,
  j2OverJ1: 0.45,
  u1: 0.42,
  u2: 0.18,
  l3Fraction: 0.0,
  activePhase: 0.0,
};

export interface BinaryOrbitPoint {
  phase: number;
  nuRad: number;
  rOverA: number;
  // Relative orbit position of Star 2 wrt Star 1 (in units of a)
  xSky: number;
  ySky: number;
  zLos: number; // +Z points away from observer
  projSepOverA: number;
  // Photometry
  fluxLD: number;
  fluxUniform: number;
  // Radial velocities (km/s)
  vr1Kms: number;
  vr2Kms: number;
}

export type EclipseMorphology =
  | 'total_or_annular'
  | 'grazing'
  | 'no_eclipse';

export interface BinaryObservables {
  state: BinaryState;
  // True anomalies and phases of conjunctions (primary = star 2 in front, Z < 0)
  nuPriRad: number;
  nuSecRad: number;
  phasePri: number; // normalized to 0.0
  phaseSec: number; // exact Keplerian phase in (0, 1)
  phaseOffsetFromHalf: number; // phi_sec - 0.5
  phaseOffsetApprox: number; // -(2 / pi) * e * cos(omega)
  // Separation & impact parameters
  rPriOverA: number;
  rSecOverA: number;
  bPriOverA: number; // projected separation at pri in units of a
  bSecOverA: number; // projected separation at sec in units of a
  bPriNorm: number; // b_pri / (R1 + R2)
  bSecNorm: number; // b_sec / (R1 + R2)
  iMinPriDeg: number;
  iMinSecDeg: number;
  priMorphology: EclipseMorphology;
  secMorphology: EclipseMorphology;
  // Depths & durations
  primaryDepthLD: number;
  secondaryDepthLD: number;
  primaryDepthUniform: number;
  secondaryDepthUniform: number;
  primaryDepthIntrinsic: number; // before third-light dilution
  secondaryDepthIntrinsic: number;
  durationPriPhase: number;
  durationSecPhase: number;
  durationRatioSecOverPri: number | null;
  contactPhasesPri: { t1: number; t2: number | null; t3: number | null; t4: number } | null;
  // RV amplitudes & masses
  k1Kms: number;
  k2Kms: number;
  a1OverA: number;
  a2OverA: number;
  mTotalSolar: number;
  m1Solar: number;
  m2Solar: number;
  massFunction1Solar: number; // f(m) from K1 alone (SB1 observable)
  // Sampled series for synchronized plots
  samples: BinaryOrbitPoint[];
  // Current active snapshot at state.activePhase
  current: BinaryOrbitPoint;
  // Periastron & apastron sky projections
  periastron: { xSky: number; ySky: number; zLos: number };
  apastron: { xSky: number; ySky: number; zLos: number };
  // Analytical limits & degeneracy notices
  limits: LimitNotice[];
}

function wrap01(x: number): number {
  const m = x % 1;
  return m < 0 ? m + 1 : m;
}

function wrap2Pi(rad: number): number {
  const twoPi = 2 * Math.PI;
  const m = rad % twoPi;
  return m < 0 ? m + twoPi : m;
}

/**
 * Solve Kepler's equation M = E - e * sin(E) via safeguarded Newton-Raphson.
 */
export function solveKeplerE(meanAnomalyRad: number, e: number): number {
  const M = wrap2Pi(meanAnomalyRad);
  if (e < 1e-10) return M;
  let E = e < 0.8 ? M : Math.PI;
  for (let k = 0; k < 25; k++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    const step = f / Math.max(1e-12, fp);
    E -= step;
    if (Math.abs(step) < 1e-11) break;
  }
  return wrap2Pi(E);
}

export function trueAnomalyFromMean(meanAnomalyRad: number, e: number): number {
  const E = solveKeplerE(meanAnomalyRad, e);
  const sinNu = Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);
  const cosNu = Math.cos(E) - e;
  return wrap2Pi(Math.atan2(sinNu, cosNu));
}

export function meanAnomalyFromTrue(nuRad: number, e: number): number {
  const cosNu = Math.cos(nuRad);
  const sinNu = Math.sin(nuRad);
  const denom = 1 + e * cosNu;
  const cosE = (e + cosNu) / denom;
  const sinE = (Math.sqrt(Math.max(0, 1 - e * e)) * sinNu) / denom;
  const E = wrap2Pi(Math.atan2(sinE, cosE));
  return wrap2Pi(E - e * Math.sin(E));
}

function circleOverlapArea(rHost: number, rOcc: number, d: number): number {
  if (d >= rHost + rOcc) return 0;
  if (d <= Math.abs(rHost - rOcc)) {
    const rMin = Math.min(rHost, rOcc);
    return Math.PI * rMin * rMin;
  }
  const p1 = rHost * rHost * Math.acos(clamp((d * d + rHost * rHost - rOcc * rOcc) / (2 * d * rHost), -1, 1));
  const p2 = rOcc * rOcc * Math.acos(clamp((d * d + rOcc * rOcc - rHost * rHost) / (2 * d * rOcc), -1, 1));
  const p3 =
    0.5 *
    Math.sqrt(
      Math.max(0, (-d + rHost + rOcc) * (d + rHost - rOcc) * (d - rHost + rOcc) * (d + rHost + rOcc)),
    );
  return p1 + p2 - p3;
}

/**
 * Exact quadratic limb-darkened eclipsed fraction of a host disk of radius `rHost`
 * occluded by a circle of radius `rOcc` at center separation `d`.
 * Uses 48 midpoint radial annuli with exact circle-ring arc intersection angle.
 */
export function limbDarkenedEclipsedFraction(
  rHost: number,
  rOcc: number,
  d: number,
  u1: number,
  u2: number,
  rings = 48,
): number {
  if (rHost <= 0 || rOcc <= 0 || d >= rHost + rOcc) return 0;
  if (Math.abs(u1) < 1e-6 && Math.abs(u2) < 1e-6) {
    return circleOverlapArea(rHost, rOcc, d) / (Math.PI * rHost * rHost);
  }

  const normFactor = Math.max(1e-4, 1 - u1 / 3 - u2 / 6);
  const rhoMin = Math.max(0, d - rOcc) / rHost;
  const rhoMax = Math.min(rHost, d + rOcc) / rHost;
  if (rhoMax <= rhoMin) return 0;

  const dr = (rhoMax - rhoMin) / rings;
  let coveredWeight = 0;

  for (let i = 0; i < rings; i++) {
    const rhoNorm = rhoMin + (i + 0.5) * dr;
    const rho = rhoNorm * rHost;
    let fracRing = 0;
    if (rho + d <= rOcc) {
      fracRing = 1;
    } else if (Math.abs(rho - d) >= rOcc) {
      fracRing = 0;
    } else if (d < 1e-9) {
      fracRing = rho <= rOcc ? 1 : 0;
    } else {
      const cosAlpha = clamp((rho * rho + d * d - rOcc * rOcc) / (2 * rho * d), -1, 1);
      fracRing = Math.acos(cosAlpha) / Math.PI;
    }
    if (fracRing > 0) {
      const mu = Math.sqrt(Math.max(0, 1 - rhoNorm * rhoNorm));
      const intensity = Math.max(0, 1 - u1 * (1 - mu) - u2 * (1 - mu) * (1 - mu));
      coveredWeight += fracRing * intensity * (2 * rhoNorm * dr);
    }
  }

  return clamp(coveredWeight / normFactor, 0, 1);
}

function classifyMorphology(bNorm: number, r1: number, r2: number): EclipseMorphology {
  const rSum = r1 + r2;
  if (bNorm >= 1 - 1e-6) return 'no_eclipse';
  const innerLim = Math.abs(r1 - r2) / Math.max(1e-9, rSum);
  return bNorm <= innerLim ? 'total_or_annular' : 'grazing';
}

function projectOrbitPos(
  rOverA: number,
  uRad: number,
  iRad: number,
  OmegaRad: number,
): { xSky: number; ySky: number; zLos: number; projSepOverA: number } {
  const cosO = Math.cos(OmegaRad);
  const sinO = Math.sin(OmegaRad);
  const cosU = Math.cos(uRad);
  const sinU = Math.sin(uRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const xSky = rOverA * (cosO * cosU - sinO * sinU * cosI);
  const ySky = rOverA * (sinO * cosU + cosO * sinU * cosI);
  const zLos = rOverA * sinU * sinI; // +Z away from observer
  return { xSky, ySky, zLos, projSepOverA: Math.hypot(xSky, ySky) };
}

export function solveBinarySystem(rawState: BinaryState): BinaryObservables {
  const state: BinaryState = {
    ...rawState,
    periodDays: Math.max(0.2, rawState.periodDays),
    aTotalSolarRadii: Math.max(2, rawState.aTotalSolarRadii),
    qMassRatio: clamp(rawState.qMassRatio, 0.05, 1.5),
    e: clamp(rawState.e, 0, 0.85),
    iDeg: clamp(rawState.iDeg, 0, 90),
    r1OverA: clamp(rawState.r1OverA, 0.02, 0.42),
    r2OverA: clamp(rawState.r2OverA, 0.01, 0.42),
    j2OverJ1: clamp(rawState.j2OverJ1, 0.0, 2.0),
    u1: clamp(rawState.u1, 0, 0.95),
    u2: clamp(rawState.u2, -0.3, 0.7),
    l3Fraction: clamp(rawState.l3Fraction, 0, 0.9),
    activePhase: wrap01(rawState.activePhase),
  };

  const { e, iDeg, omegaDeg, OmegaDeg, qMassRatio, gammaKms, r1OverA, r2OverA, j2OverJ1, u1, u2, l3Fraction } = state;
  const iRad = degToRad(iDeg);
  const omegaRad = degToRad(omegaDeg);
  const OmegaRad = degToRad(OmegaDeg);

  // Kepler's third law for total mass and barycentric RV semi-amplitudes
  const periodSec = state.periodDays * DAY_SEC;
  const aMeters = state.aTotalSolarRadii * SOLAR_RADIUS_M;
  const mTotalKg = (4 * Math.PI * Math.PI * aMeters ** 3) / (G_SI * periodSec * periodSec);
  const mTotalSolar = mTotalKg / SOLAR_MASS_KG;
  const m1Solar = mTotalSolar / (1 + qMassRatio);
  const m2Solar = mTotalSolar * (qMassRatio / (1 + qMassRatio));

  const a1OverA = qMassRatio / (1 + qMassRatio);
  const a2OverA = 1 / (1 + qMassRatio);
  const sqrtOneMinusE2 = Math.sqrt(Math.max(1e-6, 1 - e * e));

  const kFactor = (2 * Math.PI * (aMeters / 1000) * Math.sin(iRad)) / (periodSec * sqrtOneMinusE2);
  const k1Kms = kFactor * a1OverA;
  const k2Kms = kFactor * a2OverA;

  // SB1 mass function f(m) = P * K1^3 * (1 - e^2)^(3/2) / (2 * pi * G) in solar masses
  const k1Ms = k1Kms * 1000;
  const massFunction1Kg =
    (periodSec * k1Ms ** 3 * Math.pow(Math.max(1e-6, 1 - e * e), 1.5)) / (2 * Math.PI * G_SI);
  const massFunction1Solar = massFunction1Kg / SOLAR_MASS_KG;

  // Conjunction true anomalies:
  // Primary (star 2 in front of star 1, Z < 0): u = 3*pi/2 => nu = 3*pi/2 - omega
  // Secondary (star 2 behind star 1, Z > 0): u = pi/2 => nu = pi/2 - omega
  const nuPriRad = wrap2Pi(1.5 * Math.PI - omegaRad);
  const nuSecRad = wrap2Pi(0.5 * Math.PI - omegaRad);

  const mPri = meanAnomalyFromTrue(nuPriRad, e);
  const mSec = meanAnomalyFromTrue(nuSecRad, e);

  const phasePri = 0.0;
  const phaseSec = wrap01((mSec - mPri) / (2 * Math.PI));
  const phaseOffsetFromHalf = phaseSec - 0.5;
  // Exact first-order expansion: phi_sec - phi_pri = 0.5 - (2/pi) * e * cos(omega)
  // (sign check: nu_sec - nu_pri = -pi, sin(nu_sec) = +cos(omega), sin(nu_pri) = -cos(omega) => M_sec - M_pri = pi - 4e cos(omega))
  const phaseOffsetApprox = -(2 / Math.PI) * e * Math.cos(omegaRad);

  const rPriOverA = (1 - e * e) / (1 - e * Math.sin(omegaRad));
  const rSecOverA = (1 - e * e) / (1 + e * Math.sin(omegaRad));

  const rSum = r1OverA + r2OverA;
  const bPriOverA = rPriOverA * Math.cos(iRad);
  const bSecOverA = rSecOverA * Math.cos(iRad);
  const bPriNorm = bPriOverA / rSum;
  const bSecNorm = bSecOverA / rSum;

  const iMinPriDeg = rSum / rPriOverA >= 1 ? 0 : radToDeg(Math.acos(clamp(rSum / rPriOverA, 0, 1)));
  const iMinSecDeg = rSum / rSecOverA >= 1 ? 0 : radToDeg(Math.acos(clamp(rSum / rSecOverA, 0, 1)));

  const priMorphology = classifyMorphology(bPriNorm, r1OverA, r2OverA);
  const secMorphology = classifyMorphology(bSecNorm, r1OverA, r2OverA);

  // Intrinsic un-diluted normalized luminosities (mean LD factor 1 - u1/3 - u2/6)
  const ldFactor = Math.max(0.05, 1 - u1 / 3 - u2 / 6);
  const l1IntLD = Math.PI * r1OverA * r1OverA * ldFactor;
  const l2IntLD = Math.PI * r2OverA * r2OverA * j2OverJ1 * ldFactor;
  const lTotIntLD = l1IntLD + l2IntLD;
  const l3LD = (l3Fraction / Math.max(1e-4, 1 - l3Fraction)) * lTotIntLD;

  const l1IntUni = Math.PI * r1OverA * r1OverA;
  const l2IntUni = Math.PI * r2OverA * r2OverA * j2OverJ1;
  const lTotIntUni = l1IntUni + l2IntUni;
  const l3Uni = (l3Fraction / Math.max(1e-4, 1 - l3Fraction)) * lTotIntUni;

  const evaluateAtPhase = (phase: number): BinaryOrbitPoint => {
    const M = mPri + 2 * Math.PI * phase;
    const nuRad = trueAnomalyFromMean(M, e);
    const uRad = omegaRad + nuRad;
    const rOverA = (1 - e * e) / (1 + e * Math.cos(nuRad));
    const pos = projectOrbitPos(rOverA, uRad, iRad, OmegaRad);

    // Radial velocities (positive = receding away from observer)
    const vFactor = Math.cos(uRad) + e * Math.cos(omegaRad);
    const vr2Kms = gammaKms + k2Kms * vFactor;
    const vr1Kms = gammaKms - k1Kms * vFactor;

    let fDropLD = 0;
    let fDropUni = 0;
    if (pos.projSepOverA < rSum) {
      if (pos.zLos < 0) {
        // Star 2 transits in front of Star 1
        const fracLD = limbDarkenedEclipsedFraction(r1OverA, r2OverA, pos.projSepOverA, u1, u2);
        const fracUni = circleOverlapArea(r1OverA, r2OverA, pos.projSepOverA) / (Math.PI * r1OverA * r1OverA);
        fDropLD = l1IntLD * fracLD;
        fDropUni = l1IntUni * fracUni;
      } else {
        // Star 2 is occulted behind Star 1
        const fracLD = limbDarkenedEclipsedFraction(r2OverA, r1OverA, pos.projSepOverA, u1, u2);
        const fracUni = circleOverlapArea(r2OverA, r1OverA, pos.projSepOverA) / (Math.PI * r2OverA * r2OverA);
        fDropLD = l2IntLD * fracLD;
        fDropUni = l2IntUni * fracUni;
      }
    }

    const fluxLD = (lTotIntLD + l3LD - fDropLD) / (lTotIntLD + l3LD);
    const fluxUniform = (lTotIntUni + l3Uni - fDropUni) / (lTotIntUni + l3Uni);

    return {
      phase,
      nuRad,
      rOverA,
      xSky: pos.xSky,
      ySky: pos.ySky,
      zLos: pos.zLos,
      projSepOverA: pos.projSepOverA,
      fluxLD,
      fluxUniform,
      vr1Kms,
      vr2Kms,
    };
  };

  // Uniform dense sample grid (360 points) for crisp curves and accurate contact timing
  const numSamples = 360;
  const samples: BinaryOrbitPoint[] = [];
  for (let idx = 0; idx <= numSamples; idx++) {
    samples.push(evaluateAtPhase(idx / numSamples));
  }

  // Exact peak depths at conjunction centers
  const priPt = evaluateAtPhase(0);
  const secPt = evaluateAtPhase(phaseSec);
  const primaryDepthLD = 1 - priPt.fluxLD;
  const secondaryDepthLD = 1 - secPt.fluxLD;
  const primaryDepthUniform = 1 - priPt.fluxUniform;
  const secondaryDepthUniform = 1 - secPt.fluxUniform;

  const dilutionFactor = Math.max(1e-4, 1 - l3Fraction);
  const primaryDepthIntrinsic = primaryDepthLD / dilutionFactor;
  const secondaryDepthIntrinsic = secondaryDepthLD / dilutionFactor;

  // Approximate duration in phase units directly from high-res sampling around conjunction
  const estimateDuration = (centerPhase: number, isPrimary: boolean): { dur: number; t1: number | null; t2: number | null; t3: number | null; t4: number | null } => {
    const rDiff = Math.abs(r1OverA - r2OverA);
    let minOff = Infinity;
    let maxOff = -Infinity;
    let innerMin = Infinity;
    let innerMax = -Infinity;
    const step = 0.0005;
    for (let off = -0.18; off <= 0.18; off += step) {
      const p = evaluateAtPhase(wrap01(centerPhase + off));
      const rightSide = isPrimary ? p.zLos < 0 : p.zLos > 0;
      if (rightSide && p.projSepOverA < rSum) {
        if (off < minOff) minOff = off;
        if (off > maxOff) maxOff = off;
        if (p.projSepOverA <= rDiff) {
          if (off < innerMin) innerMin = off;
          if (off > innerMax) innerMax = off;
        }
      }
    }
    if (!Number.isFinite(minOff)) {
      return { dur: 0, t1: null, t2: null, t3: null, t4: null };
    }
    return {
      dur: maxOff - minOff,
      t1: centerPhase + minOff,
      t2: Number.isFinite(innerMin) ? centerPhase + innerMin : null,
      t3: Number.isFinite(innerMax) ? centerPhase + innerMax : null,
      t4: centerPhase + maxOff,
    };
  };

  const priTiming = estimateDuration(0, true);
  const secTiming = estimateDuration(phaseSec, false);
  const durationRatioSecOverPri =
    priTiming.dur > 1e-4 ? secTiming.dur / priTiming.dur : null;

  const current = evaluateAtPhase(state.activePhase);
  const periastron = projectOrbitPos(1 - e, omegaRad, iRad, OmegaRad);
  const apastron = projectOrbitPos(1 + e, omegaRad + Math.PI, iRad, OmegaRad);

  // Explicit boundary & degeneracy notices
  const limits: LimitNotice[] = [];
  if (iDeg < 0.5) {
    limits.push({
      code: 'face_on_orbit',
      label: 'Face-on orbit (i = 0°)',
      formula: 'K_1 = K_2 = 0,\\quad b = \\frac{r_{\\mathrm{conj}}}{a} > \\frac{R_1+R_2}{a}',
      explanation:
        'Radial velocities collapse identically to systemic velocity $\\gamma$, and no eclipses can occur.',
      severity: 'singularity',
    });
  } else if (iDeg > 89.2) {
    limits.push({
      code: 'edge_on_orbit',
      label: 'Edge-on orbit (i = 90°)',
      formula: 'b_{\\mathrm{pri}} = b_{\\mathrm{sec}} = 0,\\quad \\sin i = 1',
      explanation:
        'Both conjunctions cross centrally across the host disk regardless of $e$ and $\\omega$. The mass function achieves its minimum projection bias.',
      severity: 'info',
    });
  }

  if (priMorphology === 'no_eclipse' && secMorphology !== 'no_eclipse') {
    limits.push({
      code: 'one_sided_eclipse',
      label: 'Asymmetric single-eclipse regime',
      formula: 'b_{\\mathrm{pri}} > R_1+R_2,\\quad b_{\\mathrm{sec}} < R_1+R_2',
      explanation:
        'Only the secondary eclipse occurs because periastron passage places conjunction closer to the sky plane on the occultation side.',
      severity: 'warning',
    });
  } else if (priMorphology !== 'no_eclipse' && secMorphology === 'no_eclipse') {
    limits.push({
      code: 'one_sided_eclipse',
      label: 'Single transit (missing secondary eclipse)',
      formula: 'b_{\\mathrm{pri}} < R_1+R_2 < b_{\\mathrm{sec}}',
      explanation:
        'Eccentricity pushes the secondary conjunction wide enough to miss the star entirely—do **not** assume $e = 0$ from a missing secondary eclipse.',
      severity: 'warning',
    });
  }

  if (priMorphology === 'grazing') {
    limits.push({
      code: 'grazing_degeneracy',
      label: 'Grazing V-shaped primary eclipse',
      formula: '|R_1 - R_2| < b_{\\mathrm{pri}}(R_1 + R_2) < R_1 + R_2',
      explanation:
        'No flat bottom exists ($T_{23} = 0$). A V-shaped trough can result from a grazing smaller companion—do not assume $R_1 = R_2$ from shape alone.',
      severity: 'warning',
    });
  }

  if (e > 0.05 && Math.abs(Math.cos(omegaRad)) < 0.06) {
    limits.push({
      code: 'apsidal_aligned',
      label: 'Apsides aligned with line of sight',
      formula: 'e\\cos\\omega \\approx 0 \\implies \\phi_{\\mathrm{sec}} - \\phi_{\\mathrm{pri}} = 0.500',
      explanation:
        'Even at high eccentricity $e$, $\\omega \\approx 90^\\circ$ or $270^\\circ$ produces zero phase offset! Check the eclipse **duration ratio** $T_{\\mathrm{sec}}/T_{\\mathrm{pri}}$ to detect $e\\sin\\omega$.',
      severity: 'info',
    });
  }

  if (l3Fraction >= 0.25) {
    limits.push({
      code: 'third_light_dilution',
      label: 'Strong third-light dilution',
      formula: '\\frac{\\delta_{\\mathrm{obs}}}{\\delta_{\\mathrm{true}}} = 1 - l_3 = ' + (1 - l3Fraction).toFixed(2),
      explanation:
        'Unresolved light $L_3$ compresses both eclipse depths identically without shifting contact timings or RV amplitudes, biasing inferred $R_2/R_1$ downward.',
      severity: 'warning',
    });
  }

  return {
    state,
    nuPriRad,
    nuSecRad,
    phasePri,
    phaseSec,
    phaseOffsetFromHalf,
    phaseOffsetApprox,
    rPriOverA,
    rSecOverA,
    bPriOverA,
    bSecOverA,
    bPriNorm,
    bSecNorm,
    iMinPriDeg,
    iMinSecDeg,
    priMorphology,
    secMorphology,
    primaryDepthLD,
    secondaryDepthLD,
    primaryDepthUniform,
    secondaryDepthUniform,
    primaryDepthIntrinsic,
    secondaryDepthIntrinsic,
    durationPriPhase: priTiming.dur,
    durationSecPhase: secTiming.dur,
    durationRatioSecOverPri,
    contactPhasesPri:
      priTiming.t1 !== null && priTiming.t4 !== null
        ? { t1: priTiming.t1, t2: priTiming.t2, t3: priTiming.t3, t4: priTiming.t4 }
        : null,
    k1Kms,
    k2Kms,
    a1OverA,
    a2OverA,
    mTotalSolar,
    m1Solar,
    m2Solar,
    massFunction1Solar,
    samples,
    current,
    periastron,
    apastron,
    limits,
  };
}
