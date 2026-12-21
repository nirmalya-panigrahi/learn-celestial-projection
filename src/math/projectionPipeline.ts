import type { LimitNotice, SphereState, SphericalCoord, Vec3 } from './types';
import {
  eclipticPoleVector,
  equatorialToHorizonVec,
  galacticPoleVector,
  solveAstronomicalTriangle,
  transformAllFrames,
  type FrameTriple,
  type HorizontalPosition,
} from './coordinateFrames';
import { solveSphericalTriangle, type SphericalTriangleSolution } from './sphericalTriangle';
import { projectPoint, projectionLimits, type ProjectedPoint } from './projections';
import { solveDiurnalParallax, type ParallaxSolution } from './parallax';
import { solveEclipseGeometry, type EclipseSolution } from './eclipse';
import { sphericalToVec } from './vec3';

/**
 * Snapshot produced by the single state-driven 3D-to-2D celestial projection pipeline.
 * Both 3D celestial-sphere views and synced 2D projection planes consume this exact
 * structure so frame rotations, azimuth conventions, parallax shifts, and limit branches
 * stay strictly coupled.
 */
export interface SpherePipelineOutput {
  state: SphereState;

  // 3D unit-sphere frame vectors in Equatorial Cartesian coordinates
  vectors: {
    targetEquatorial: Vec3;
    targetHorizon: Vec3;
    eclipticPole: Vec3;
    galacticPole: Vec3;
    vernalEquinox: Vec3;
    northCelestialPole: Vec3;
    zenithInEquatorial: Vec3;
  };

  // Coupled coordinate frames & PZS astronomical triangle (respects azimuthOrigin)
  frames: FrameTriple;
  horizon: HorizontalPosition;

  // Analytical limit flags surfaced directly for Olympiad edge-case handling
  limitFlags: {
    atNorthPole: boolean;
    atSouthPole: boolean;
    atEquator: boolean;
    atZenith: boolean;
    atNadir: boolean;
    azimuthUndefined: boolean;
    longitudeUndefined: boolean;
    activeAzimuthOrigin: SphereState['azimuthOrigin'];
  };

  // Synced 2D projection-plane coordinates under state.projectionMode
  projected: {
    target: ProjectedPoint;
    vernalEquinox: ProjectedPoint;
    northCelestialPole: ProjectedPoint;
    zenith: ProjectedPoint;
    triangleV1: ProjectedPoint;
    triangleV2: ProjectedPoint;
    triangleV3: ProjectedPoint;
  };

  // Coupled geometric subsystems
  triangle: SphericalTriangleSolution;
  parallax: ParallaxSolution;
  eclipse: EclipseSolution;

  // Combined analytical limit notices deduplicated by code
  allLimits: LimitNotice[];
}

/**
 * Compute the observer's zenith unit vector in Equatorial Cartesian coordinates
 * from local sidereal time (alpha_Z = LST) and latitude (delta_Z = phi).
 */
export function zenithEquatorialVector(latDeg: number, lstDeg: number): Vec3 {
  return sphericalToVec({ lonDeg: lstDeg, latDeg });
}

/**
 * Run the unified 3D-to-2D celestial projection pipeline from one shared SphereState.
 * Enforces explicit azimuthOrigin handling and analytical limit branches at:
 *   - phi = +90 deg / -90 deg (horizon coincides with celestial equator)
 *   - z = 0 deg / 180 deg (azimuth singularity; vertical circles degenerate)
 *   - circumpolar & never-rising caps (|tan phi tan delta| >= 1)
 *   - frame poles (|delta| = 90 deg or |b| = 90 deg)
 *   - projection singularities (gnomonic theta >= 90 deg, stereo antipodal pole)
 */
export function runSpherePipeline(state: SphereState): SpherePipelineOutput {
  const targetCoord: SphericalCoord = {
    lonDeg: state.targetRaDeg,
    latDeg: state.targetDecDeg,
  };
  const projCenter: SphericalCoord = {
    lonDeg: state.projCenterLonDeg,
    latDeg: state.projCenterLatDeg,
  };

  const targetEquatorial = sphericalToVec(targetCoord);
  const targetHorizon = equatorialToHorizonVec(
    targetEquatorial,
    state.observerLatDeg,
    state.lstDeg,
  );
  const eclipticPole = eclipticPoleVector(state.obliquityDeg);
  const galacticPole = galacticPoleVector(
    state.galacticNodeRaDeg,
    state.galacticNodeDecDeg,
  );
  const vernalEquinox: Vec3 = { x: 1, y: 0, z: 0 };
  const northCelestialPole: Vec3 = { x: 0, y: 0, z: 1 };
  const zenithInEquatorial = zenithEquatorialVector(state.observerLatDeg, state.lstDeg);

  const frames = transformAllFrames(
    targetCoord,
    state.obliquityDeg,
    state.galacticNodeRaDeg,
    state.galacticNodeDecDeg,
    state.galacticAscNodeLonDeg,
  );
  const horizon = solveAstronomicalTriangle(state);
  const triangle = solveSphericalTriangle(
    state.v1,
    state.v2,
    state.v3,
    state.curvatureRadiusR,
  );
  const parallax = solveDiurnalParallax(
    state.trueZenithDeg,
    state.parallaxRatio,
    state.elevationMeters,
    state.observerLatDeg,
    state.oblateEarthEnabled,
  );
  const eclipse = solveEclipseGeometry(
    state.eclipseLunarDistKm,
    state.eclipseNodeLatDeg,
    state.eclipseTopocentricAug,
  );

  // Synced 2D projections using shared SphereState.projectionMode
  const projectedTarget = projectPoint(targetEquatorial, projCenter, state.projectionMode);
  const projectedVernalEquinox = projectPoint(vernalEquinox, projCenter, state.projectionMode);
  const projectedNorthCelestialPole = projectPoint(
    northCelestialPole,
    projCenter,
    state.projectionMode,
  );
  const projectedZenith = projectPoint(zenithInEquatorial, projCenter, state.projectionMode);
  const triangleV1 = projectPoint(triangle.p1, projCenter, state.projectionMode);
  const triangleV2 = projectPoint(triangle.p2, projCenter, state.projectionMode);
  const triangleV3 = projectPoint(triangle.p3, projCenter, state.projectionMode);

  const projLimitNotices = projectionLimits(
    state.projectionMode,
    Number.isFinite(projectedTarget.angularDistDeg) ? projectedTarget.angularDistDeg : 0,
  );

  const atNorthPole = Math.abs(state.observerLatDeg - 90) < 1e-4;
  const atSouthPole = Math.abs(state.observerLatDeg + 90) < 1e-4;
  const atEquator = Math.abs(state.observerLatDeg) < 1e-4;
  const atZenith = horizon.zenithDeg < 0.15;
  const atNadir = Math.abs(horizon.zenithDeg - 180) < 0.15;

  const limitMap = new Map<string, LimitNotice>();
  for (const notice of [
    ...horizon.limits,
    ...frames.limits,
    ...triangle.limits,
    ...projLimitNotices,
    ...parallax.limits,
    ...eclipse.limits,
  ]) {
    if (!limitMap.has(notice.code)) {
      limitMap.set(notice.code, notice);
    }
  }

  return {
    state,
    vectors: {
      targetEquatorial,
      targetHorizon,
      eclipticPole,
      galacticPole,
      vernalEquinox,
      northCelestialPole,
      zenithInEquatorial,
    },
    frames,
    horizon,
    limitFlags: {
      atNorthPole,
      atSouthPole,
      atEquator,
      atZenith,
      atNadir,
      azimuthUndefined: atZenith || atNadir,
      longitudeUndefined: Math.abs(state.targetDecDeg) > 89.2 || Math.abs(frames.galactic.latDeg) > 89.2,
      activeAzimuthOrigin: state.azimuthOrigin,
    },
    projected: {
      target: projectedTarget,
      vernalEquinox: projectedVernalEquinox,
      northCelestialPole: projectedNorthCelestialPole,
      zenith: projectedZenith,
      triangleV1,
      triangleV2,
      triangleV3,
    },
    triangle,
    parallax,
    eclipse,
    allLimits: Array.from(limitMap.values()),
  };
}
