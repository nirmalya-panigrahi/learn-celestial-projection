import { describe, expect, it } from 'vitest';
import { solveSphericalTriangle } from '../sphericalTriangle';
import {
  equatorialToEcliptic,
  eclipticToEquatorial,
  solveAstronomicalTriangle,
  verifySeparationInvariance,
  azimuthFromNE,
} from '../coordinateFrames';
import {
  projectPoint,
  recoverGnomonicAngleDeg,
  stereographicSmallCircleStats,
} from '../projections';
import { solveDiurnalParallax } from '../parallax';
import { solveEclipseGeometry } from '../eclipse';
import { DEFAULT_SPHERE_STATE } from '../types';
import { runSpherePipeline } from '../projectionPipeline';
import { angleBetween, degToRad, radToDeg, sphericalToVec } from '../vec3';

describe('sphericalTriangle — Blue Pill (happy path) & Red Pill (singularities)', () => {
  it('verifies cosine, sine, four-parts identities and polar involution on an oblique triangle', () => {
    const sol = solveSphericalTriangle(
      { lonDeg: -35, latDeg: 12 },
      { lonDeg: 38, latDeg: 8 },
      { lonDeg: 8, latDeg: 62 },
      1,
    );
    expect(sol.isDegenerate).toBe(false);
    expect(sol.triangleInequalityHolds).toBe(true);
    expect(sol.sideCosineResidual).toBeLessThan(1e-10);
    expect(sol.angleCosineResidual).toBeLessThan(1e-10);
    expect(sol.sineLawSpread).toBeLessThan(1e-10);
    expect(sol.fourPartsResidual).toBeLessThan(1e-10);
    expect(sol.excessRad).toBeGreaterThan(0);
    expect(sol.involutionMaxErrorDeg).toBeLessThan(1e-8);
    expect(radToDeg(sol.polarSides.a)).toBeCloseTo(180 - radToDeg(sol.A), 6);
  });

  it('recognizes trirectangular octant as E = pi/2, 1/8 sphere, and self-polar', () => {
    const sol = solveSphericalTriangle(
      { lonDeg: 0, latDeg: 0 },
      { lonDeg: 90, latDeg: 0 },
      { lonDeg: 0, latDeg: 90 },
      1,
    );
    expect(sol.excessRad).toBeCloseTo(Math.PI / 2, 6);
    expect(sol.areaFraction).toBeCloseTo(0.125, 6);
    expect(sol.limits.some((l) => l.code === 'trirectangular_eighth')).toBe(true);
  });

  it('Red Pill: flags collinear great-circle vertices cleanly without NaN excess', () => {
    const sol = solveSphericalTriangle(
      { lonDeg: -40, latDeg: 0 },
      { lonDeg: 10, latDeg: 0 },
      { lonDeg: 65, latDeg: 0 },
    );
    expect(sol.isDegenerate).toBe(true);
    expect(sol.excessRad).toBe(0);
    expect(sol.limits.some((l) => l.code === 'great_circle_degenerate')).toBe(true);
  });

  it('Red Pill: flags antipodal vertices as indeterminate 0/0', () => {
    const sol = solveSphericalTriangle(
      { lonDeg: 0, latDeg: 0 },
      { lonDeg: 180, latDeg: 0 },
      { lonDeg: 45, latDeg: 45 },
    );
    expect(sol.isDegenerate).toBe(true);
    expect(sol.limits.some((l) => l.code === 'antipodal_pair')).toBe(true);
  });
});

describe('coordinateFrames — astronomical triangle & SO(3) rotations', () => {
  it('converts azimuth conventions consistently (180° shift)', () => {
    const nCW = azimuthFromNE(1, 1, 'north_clockwise_east'); // NE = 45°
    const sW = azimuthFromNE(1, 1, 'south_westward'); // 45° - 180° = 225°
    expect(nCW).toBeCloseTo(45, 6);
    expect(sW).toBeCloseTo(225, 6);
  });

  it('preserves angular separation identically across equatorial, ecliptic, and galactic frames', () => {
    const inv = verifySeparationInvariance(
      { lonDeg: 35, latDeg: 28 },
      { lonDeg: 279.23, latDeg: 38.78 },
      23.439,
    );
    expect(inv.maxDriftDeg).toBeLessThan(1e-8);
  });

  it('round-trips equatorial <-> ecliptic accurately', () => {
    const orig = { lonDeg: 112.4, latDeg: -14.2 };
    const ec = equatorialToEcliptic(orig, 23.439);
    const back = eclipticToEquatorial(ec, 23.439);
    expect(back.lonDeg).toBeCloseTo(orig.lonDeg, 6);
    expect(back.latDeg).toBeCloseTo(orig.latDeg, 6);
  });

  it('Red Pill: handles North Pole (φ = +90°), Equator (φ = 0°), Circumpolar, and Zenith singularities', () => {
    const polar = solveAstronomicalTriangle({
      observerLatDeg: 90,
      lstDeg: 0,
      targetRaDeg: 40,
      targetDecDeg: 30,
      azimuthOrigin: 'north_clockwise_east',
    });
    expect(polar.visibilityRegime).toBe('polar_constant');
    expect(polar.altitudeDeg).toBeCloseTo(30, 6);
    expect(polar.limits.some((l) => l.code === 'north_pole')).toBe(true);

    const eq = solveAstronomicalTriangle({
      observerLatDeg: 0,
      lstDeg: 90,
      targetRaDeg: 0,
      targetDecDeg: 25,
      azimuthOrigin: 'north_clockwise_east',
    });
    expect(eq.visibilityRegime).toBe('equatorial_equal');
    expect(eq.aboveHorizonHours).toBeCloseTo(12, 6);

    const circ = solveAstronomicalTriangle({
      observerLatDeg: 50,
      lstDeg: 0,
      targetRaDeg: 0,
      targetDecDeg: 65,
      azimuthOrigin: 'north_clockwise_east',
    });
    expect(circ.visibilityRegime).toBe('circumpolar');
    expect(circ.risingHourAngleDeg).toBeNull();
    expect(circ.aboveHorizonHours).toBe(24);

    const zenith = solveAstronomicalTriangle({
      observerLatDeg: 35,
      lstDeg: 40,
      targetRaDeg: 40,
      targetDecDeg: 35,
      azimuthOrigin: 'north_clockwise_east',
    });
    expect(Number.isNaN(zenith.azimuthDeg)).toBe(true);
    expect(zenith.limits.some((l) => l.code === 'zenith_singularity')).toBe(true);
  });
});

describe('projections — stereographic conformality & gnomonic limb', () => {
  it('stereographic projection is isotropic (kRad === kTan) and detects pole-center drift', () => {
    const p = projectPoint(sphericalToVec({ lonDeg: 30, latDeg: 55 }), { lonDeg: 0, latDeg: 20 }, 'stereographic');
    expect(p.valid).toBe(true);
    expect(p.kRad).toBeCloseTo(p.kTan, 10);

    const drift = stereographicSmallCircleStats(
      { lonDeg: 25, latDeg: 45 },
      25,
      { lonDeg: 0, latDeg: 10 },
    );
    expect(drift.isLine).toBe(false);
    expect(drift.centerDriftUnits).toBeGreaterThan(0.01);
  });

  it('gnomonic projection recovers exact spherical separation via dot product', () => {
    const c = { lonDeg: 0, latDeg: 20 };
    const a = sphericalToVec({ lonDeg: -30, latDeg: 35 });
    const b = sphericalToVec({ lonDeg: 42, latDeg: 15 });
    const pa = projectPoint(a, c, 'gnomonic');
    const pb = projectPoint(b, c, 'gnomonic');
    expect(pa.valid && pb.valid).toBe(true);
    expect(recoverGnomonicAngleDeg(pa, pb)).toBeCloseTo(radToDeg(angleBetween(a, b)), 6);
  });

  it('Red Pill: rejects points beyond the gnomonic hemisphere limb (θ >= 90°) and antipodal stereo pole', () => {
    const gnBack = projectPoint(sphericalToVec({ lonDeg: 180, latDeg: 0 }), { lonDeg: 0, latDeg: 0 }, 'gnomonic');
    expect(gnBack.valid).toBe(false);
    expect(gnBack.limitReason).toContain('limb');

    const stPole = projectPoint(sphericalToVec({ lonDeg: 180, latDeg: 0 }), { lonDeg: 0, latDeg: 0 }, 'stereographic');
    expect(stPole.valid).toBe(false);
    expect(stPole.limitReason).toContain('Antipodal');
  });
});

describe('parallax — exact diurnal identity & limits', () => {
  it('satisfies sin(z\' - z) = r * sin(z\') identically', () => {
    const sol = solveDiurnalParallax(58, 0.08, 1200, 45, true);
    const lhs = Math.sin(degToRad(sol.shiftExactDeg));
    const rhs = sol.parallaxRatio * Math.sin(degToRad(sol.apparentZenithDeg));
    expect(lhs).toBeCloseTo(rhs, 10);
    expect(sol.dipDeg).toBeGreaterThan(0);
    expect(sol.verticalDeflectionDeg).toBeGreaterThan(0.1);
  });

  it('Red Pill: yields zero shift at zenith and at stellar infinity (r = 0)', () => {
    const z0 = solveDiurnalParallax(0, 0.15, 0, 45, false);
    expect(z0.shiftExactDeg).toBeCloseTo(0, 10);
    expect(z0.limits.some((l) => l.code === 'zenith_zero_shift')).toBe(true);

    const star = solveDiurnalParallax(60, 0, 0, 45, false);
    expect(star.shiftExactDeg).toBeCloseTo(0, 10);
    expect(star.distanceKm).toBeNull();
    expect(star.limits.some((l) => l.code === 'star_infinity')).toBe(true);
  });

  it('clamps adversarial negative/excessive inputs cleanly', () => {
    const clamped = solveDiurnalParallax(150, 2.5, -500, 120, false);
    expect(clamped.trueZenithDeg).toBe(90);
    expect(clamped.parallaxRatio).toBe(0.25);
    expect(clamped.elevationMeters).toBe(0);
  });
});

describe('eclipse — shadow cones, topocentric flip & node bounds', () => {
  it('classifies perigee central eclipse as total and apogee as annular', () => {
    const total = solveEclipseGeometry(363000, 0, true);
    expect(total.regime).toBe('total');
    expect(total.magnitude).toBeGreaterThan(1);
    expect(total.obscurationAreaFraction).toBeCloseTo(1, 5);

    const annular = solveEclipseGeometry(404000, 0, true);
    expect(annular.regime).toBe('annular');
    expect(annular.magnitude).toBeLessThan(1);
    expect(annular.limits.some((l) => l.code === 'antumbra_regime')).toBe(true);
  });

  it('Red Pill: detects outside-node miss and topocentric annular->total flip', () => {
    const miss = solveEclipseGeometry(372000, 1.0, true);
    expect(miss.regime).toBe('no_eclipse');
    expect(miss.magnitude).toBe(0);

    const geoAnnular = solveEclipseGeometry(378000, 0, false);
    const topoTotal = solveEclipseGeometry(378000, 0, true);
    expect(geoAnnular.moonEffectiveAngularRadiusArcmin).toBeLessThan(topoTotal.moonEffectiveAngularRadiusArcmin);
    expect(topoTotal.limits.some((l) => l.code === 'topocentric_flip')).toBe(true);
  });
});

describe('projectionPipeline — unified SphereState 3D-to-2D coupling', () => {
  it('syncs 3D vectors, frames, horizon, and 2D projections from one SphereState', () => {
    const north = runSpherePipeline({ ...DEFAULT_SPHERE_STATE, azimuthOrigin: 'north_clockwise_east' });
    const south = runSpherePipeline({ ...DEFAULT_SPHERE_STATE, azimuthOrigin: 'south_westward' });

    expect(north.limitFlags.activeAzimuthOrigin).toBe('north_clockwise_east');
    expect(south.limitFlags.activeAzimuthOrigin).toBe('south_westward');
    expect((north.horizon.azimuthDeg - south.horizon.azimuthDeg + 360) % 360).toBeCloseTo(180, 6);
    expect(north.projected.target.valid).toBe(true);
    expect(north.allLimits.length).toBeGreaterThanOrEqual(0);
  });

  it('activates explicit limit flags at phi = ±90 deg and z = 0 / 180 deg', () => {
    const northPole = runSpherePipeline({ ...DEFAULT_SPHERE_STATE, observerLatDeg: 90, targetDecDeg: 25 });
    expect(northPole.limitFlags.atNorthPole).toBe(true);
    expect(northPole.horizon.visibilityRegime).toBe('polar_constant');

    const southPole = runSpherePipeline({ ...DEFAULT_SPHERE_STATE, observerLatDeg: -90, targetDecDeg: 25 });
    expect(southPole.limitFlags.atSouthPole).toBe(true);

    const zenith = runSpherePipeline({
      ...DEFAULT_SPHERE_STATE,
      observerLatDeg: 35,
      lstDeg: 50,
      targetRaDeg: 50,
      targetDecDeg: 35,
    });
    expect(zenith.limitFlags.atZenith).toBe(true);
    expect(zenith.limitFlags.azimuthUndefined).toBe(true);
    expect(Number.isNaN(zenith.horizon.azimuthDeg)).toBe(true);

    const nadir = runSpherePipeline({
      ...DEFAULT_SPHERE_STATE,
      observerLatDeg: 35,
      lstDeg: 50,
      targetRaDeg: 230,
      targetDecDeg: -35,
    });
    expect(nadir.limitFlags.atNadir).toBe(true);
    expect(nadir.limitFlags.azimuthUndefined).toBe(true);
    expect(Number.isNaN(nadir.horizon.azimuthDeg)).toBe(true);
  });
});
