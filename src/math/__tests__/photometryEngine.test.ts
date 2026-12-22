import { describe, expect, it } from 'vitest';
import {
  computeAirmass,
  DEFAULT_PHOTOMETRY_STATE,
  planckLambda,
  solvePhotometry,
} from '../photometryEngine';

describe('photometryEngine unit tests (Blue Pill & Red Pill)', () => {
  it('verifies exact Pogson flux ratio, combined magnitude, and distance modulus', () => {
    const res = solvePhotometry({
      ...DEFAULT_PHOTOMETRY_STATE,
      m1: 2.0,
      m2: 3.5,
      distancePc: 25,
      extinctionAv: 0.2,
    });
    expect(res.fluxRatioF1OverF2).toBeCloseTo(3.98107, 4);
    expect(res.combinedMag).toBeCloseTo(1.75672, 4);
    expect(res.distanceModulus).toBeCloseTo(1.9897, 3);
    expect(res.absMagCombined).toBeCloseTo(-0.433, 2);
  });

  it('triggers equal-twin -0.753 mag brightening limit and dominant-primary limit', () => {
    const twins = solvePhotometry({ ...DEFAULT_PHOTOMETRY_STATE, m1: 5.0, m2: 5.0 });
    expect(twins.magDropStar1).toBeCloseTo(2.5 * Math.log10(2), 4);
    expect(twins.pogsonLimits.some((l) => l.code === 'equal_twins_mag')).toBe(true);

    const dominant = solvePhotometry({ ...DEFAULT_PHOTOMETRY_STATE, m1: 1.0, m2: 6.0 });
    expect(dominant.fluxRatioF1OverF2).toBeCloseTo(100, 4);
    expect(dominant.pogsonLimits.some((l) => l.code === 'dominant_primary_mag')).toBe(true);
  });

  it('computes exact Planck B, V, and K flux ratios and flags Stefan-Boltzmann divergence', () => {
    const resK = solvePhotometry({
      ...DEFAULT_PHOTOMETRY_STATE,
      t1Kelvin: 10000,
      t2Kelvin: 5000,
      activeBand: 'K',
    });
    expect(resK.bolometricRatioJ2OverJ1).toBeCloseTo(0.0625, 5);
    expect(resK.bandRatioJ2OverJ1).toBeCloseTo(0.3421, 3);
    expect(resK.blackbodyLimits.some((l) => l.code === 'planck_vs_stefan_trap')).toBe(true);

    const resB = solvePhotometry({
      ...DEFAULT_PHOTOMETRY_STATE,
      t1Kelvin: 10000,
      t2Kelvin: 5000,
      activeBand: 'B',
    });
    expect(resB.bandRatioJ2OverJ1).toBeCloseTo(0.0379, 3);
    expect(resB.wienPeak1Nm).toBeCloseTo(289.8, 0);
    expect(resB.wienPeak2Nm).toBeCloseTo(579.6, 0);
    expect(resB.colorBV1).toBeLessThan(resB.colorBV2);
  });

  it('handles extreme cold/short-wavelength Planck overflow gracefully', () => {
    expect(planckLambda(50, 500)).toBe(0);
    expect(Number.isFinite(planckLambda(551, 30000))).toBe(true);
  });

  it('compares plane-parallel sec(z) vs Young (1994) airmass and warns at z >= 70 deg', () => {
    const zenith = computeAirmass(0);
    expect(zenith.secZ).toBeCloseTo(1.0, 5);
    expect(zenith.young1994).toBeCloseTo(1.0, 2);

    const low = solvePhotometry({
      ...DEFAULT_PHOTOMETRY_STATE,
      zenithDeg: 82,
      kExtinction: 0.28,
      snrTarget: 100,
    });
    expect(low.airmassSecZ).toBeGreaterThan(low.airmassYoung);
    expect(low.airmassErrorMag).toBeGreaterThan(0);
    expect(low.extinctionLimits.some((l) => l.code === 'sec_z_breakdown')).toBe(true);
    expect(low.magUncertaintyFromSNR).toBeCloseTo(0.010857, 5);
  });

  it('clamps adversarial invalid inputs cleanly without producing NaN', () => {
    const clamped = solvePhotometry({
      m1: -999,
      m2: 999,
      distancePc: -50,
      extinctionAv: -1,
      t1Kelvin: 0,
      t2Kelvin: 1e7,
      activeBand: 'V',
      m0True: 8,
      kExtinction: 0.2,
      zenithDeg: 95,
      snrTarget: 0,
    });
    expect(Number.isFinite(clamped.combinedMag)).toBe(true);
    expect(Number.isFinite(clamped.bandRatioJ2OverJ1)).toBe(true);
    expect(Number.isFinite(clamped.mObsYoung)).toBe(true);
    expect(Number.isFinite(clamped.magUncertaintyFromSNR)).toBe(true);
  });
});
