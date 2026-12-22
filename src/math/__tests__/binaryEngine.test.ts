import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BINARY_STATE,
  limbDarkenedEclipsedFraction,
  meanAnomalyFromTrue,
  solveBinarySystem,
  solveKeplerE,
  trueAnomalyFromMean,
} from '../binaryEngine';

describe('binaryEngine — Kepler solver & eccentric observables', () => {
  it('round-trips mean anomaly <-> true anomaly even at high eccentricity', () => {
    for (const e of [0, 0.25, 0.65, 0.85]) {
      for (const M of [0.2, 1.3, 3.1, 5.4]) {
        const nu = trueAnomalyFromMean(M, e);
        const Mback = meanAnomalyFromTrue(nu, e);
        expect(Mback).toBeCloseTo(M, 8);
      }
      const E = solveKeplerE(2.1, e);
      expect(E - e * Math.sin(E)).toBeCloseTo(2.1, 9);
    }
  });

  it('matches circular limit (e = 0): phase_sec = 0.500 and equal impact parameters', () => {
    const obs = solveBinarySystem({ ...DEFAULT_BINARY_STATE, e: 0, iDeg: 86 });
    expect(obs.phaseSec).toBeCloseTo(0.5, 5);
    expect(obs.bPriNorm).toBeCloseTo(obs.bSecNorm, 6);
    expect(obs.k1Kms / obs.k2Kms).toBeCloseTo(obs.state.qMassRatio, 8);
  });

  it('Red Pill: apsidal alignment omega = 90 deg yields zero phase offset even at high e', () => {
    const obs = solveBinarySystem({ ...DEFAULT_BINARY_STATE, e: 0.45, omegaDeg: 90, iDeg: 89 });
    expect(obs.phaseSec).toBeCloseTo(0.5, 3);
    expect(obs.limits.some((l) => l.code === 'apsidal_aligned')).toBe(true);
    expect(obs.durationRatioSecOverPri).not.toBeNull();
    expect(obs.durationRatioSecOverPri!).toBeLessThan(0.75);
  });

  it('Red Pill: face-on orbit (i = 0) collapses RV amplitudes to zero and prevents eclipses', () => {
    const obs = solveBinarySystem({ ...DEFAULT_BINARY_STATE, iDeg: 0 });
    expect(obs.k1Kms).toBeCloseTo(0, 8);
    expect(obs.k2Kms).toBeCloseTo(0, 8);
    expect(obs.priMorphology).toBe('no_eclipse');
    expect(obs.limits.some((l) => l.code === 'face_on_orbit')).toBe(true);
  });

  it('Red Pill: one-sided eclipse triggers when secondary hits periastron and primary misses', () => {
    const obs = solveBinarySystem({
      ...DEFAULT_BINARY_STATE,
      e: 0.45,
      omegaDeg: 90,
      iDeg: 68,
      r1OverA: 0.15,
      r2OverA: 0.1,
    });
    expect(obs.priMorphology).toBe('no_eclipse');
    expect(obs.secMorphology).not.toBe('no_eclipse');
    expect(obs.limits.some((l) => l.code === 'one_sided_eclipse')).toBe(true);
  });

  it('computes limb-darkened central transit deeper than uniform disk (R2/R1)^2', () => {
    const uniformFrac = limbDarkenedEclipsedFraction(1, 0.1, 0, 0, 0);
    const ldFrac = limbDarkenedEclipsedFraction(1, 0.1, 0, 0.6, 0);
    expect(uniformFrac).toBeCloseTo(0.01, 4);
    expect(ldFrac).toBeCloseTo(0.01246, 3); // ~1.25% analytically!
    expect(ldFrac).toBeGreaterThan(uniformFrac);
  });

  it('third-light dilution compresses both eclipse depths identically without changing timing or RVs', () => {
    const clean = solveBinarySystem({ ...DEFAULT_BINARY_STATE, l3Fraction: 0, iDeg: 89 });
    const blended = solveBinarySystem({ ...DEFAULT_BINARY_STATE, l3Fraction: 0.5, iDeg: 89 });
    expect(blended.primaryDepthLD).toBeCloseTo(clean.primaryDepthLD * 0.5, 4);
    expect(blended.secondaryDepthLD).toBeCloseTo(clean.secondaryDepthLD * 0.5, 4);
    expect(blended.phaseSec).toBeCloseTo(clean.phaseSec, 8);
    expect(blended.k1Kms).toBeCloseTo(clean.k1Kms, 8);
    expect(blended.k2Kms).toBeCloseTo(clean.k2Kms, 8);
    expect(blended.limits.some((l) => l.code === 'third_light_dilution')).toBe(true);
  });
});
