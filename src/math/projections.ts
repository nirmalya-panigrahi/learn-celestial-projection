import type { LimitNotice, ProjectionMode, SphericalCoord, Vec3 } from './types';
import {
  add,
  angleBetween,
  dot,
  normalize,
  radToDeg,
  scale,
  sphericalToVec,
  tangentBasis,
} from './vec3';

export interface ProjectedPoint {
  x: number;
  y: number;
  zDepth: number; // dot(p, center) in [-1, 1]
  valid: boolean;
  angularDistRad: number;
  angularDistDeg: number;
  kRad: number; // radial scale factor
  kTan: number; // tangential scale factor
  areaScale: number; // kRad * kTan
  limitReason?: string;
}

export interface SmallCircleProjectionStats {
  isLine: boolean;
  projectedPole: { x: number; y: number } | null;
  geometricCenter: { x: number; y: number } | null;
  radius: number | null;
  centerDriftUnits: number | null;
}

export function projectPoint(
  p: Vec3,
  center: SphericalCoord,
  mode: ProjectionMode,
): ProjectedPoint {
  const np = normalize(p);
  const cVec = sphericalToVec(center);
  const { u, v } = tangentBasis(cVec);

  const cosTheta = dot(np, cVec);
  const theta = angleBetween(np, cVec);
  const thetaDeg = radToDeg(theta);
  const xu = dot(np, u);
  const yv = dot(np, v);

  if (mode === 'orthographic') {
    const kRad = Math.max(0, cosTheta);
    const kTan = 1;
    return {
      x: xu,
      y: yv,
      zDepth: cosTheta,
      valid: cosTheta >= -1e-6,
      angularDistRad: theta,
      angularDistDeg: thetaDeg,
      kRad,
      kTan,
      areaScale: kRad * kTan,
      limitReason: cosTheta < 0 ? 'Far hemisphere (occluded)' : undefined,
    };
  }

  if (mode === 'stereographic') {
    // Projection from antipodal pole (-cVec) onto plane through center (scale 1 at unit equator)
    const denom = 1 + cosTheta;
    if (denom < 1e-4) {
      return {
        x: NaN,
        y: NaN,
        zDepth: cosTheta,
        valid: false,
        angularDistRad: theta,
        angularDistDeg: thetaDeg,
        kRad: Infinity,
        kTan: Infinity,
        areaScale: Infinity,
        limitReason: 'Antipodal projection pole (maps to ∞)',
      };
    }
    const factor = 1 / denom; // maps equator (theta=90°) to r=1; matches sec²(theta/2)/2
    const k = 1 / denom; // isotropic! k_rad === k_tan
    return {
      x: xu * factor * 1,
      y: yv * factor * 1,
      zDepth: cosTheta,
      valid: true,
      angularDistRad: theta,
      angularDistDeg: thetaDeg,
      kRad: k,
      kTan: k,
      areaScale: k * k,
    };
  }

  // Gnomonic: central projection onto tangent plane at +cVec
  if (cosTheta <= 0.04) {
    return {
      x: NaN,
      y: NaN,
      zDepth: cosTheta,
      valid: false,
      angularDistRad: theta,
      angularDistDeg: thetaDeg,
      kRad: Infinity,
      kTan: Infinity,
      areaScale: Infinity,
      limitReason:
        cosTheta <= 0
          ? 'Beyond hemisphere limb (θ ≥ 90°)'
          : 'Near hemisphere singularity (θ → 90°)',
    };
  }
  const x = xu / cosTheta;
  const y = yv / cosTheta;
  const kTan = 1 / cosTheta;
  const kRad = 1 / (cosTheta * cosTheta);
  return {
    x,
    y,
    zDepth: cosTheta,
    valid: true,
    angularDistRad: theta,
    angularDistDeg: thetaDeg,
    kRad,
    kTan,
    areaScale: kRad * kTan,
  };
}

/**
 * Sample a Tissot indicatrix curve on the 2D projection plane by projecting
 * a small geodesic circle of angular radius `radiusDeg` around `samplePoint`.
 */
export function sampleTissotEllipse(
  samplePoint: Vec3,
  center: SphericalCoord,
  mode: ProjectionMode,
  radiusDeg = 5.5,
  segments = 36,
): { pts: Array<{ x: number; y: number }>; centerPt: ProjectedPoint } {
  const centerPt = projectPoint(samplePoint, center, mode);
  if (!centerPt.valid || !Number.isFinite(centerPt.x)) {
    return { pts: [], centerPt };
  }
  const { n, u, v } = tangentBasis(samplePoint);
  const rRad = (radiusDeg * Math.PI) / 180;
  const cr = Math.cos(rRad);
  const sr = Math.sin(rRad);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= segments; i++) {
    const phi = (i / segments) * Math.PI * 2;
    const dir = add(scale(u, Math.cos(phi)), scale(v, Math.sin(phi)));
    const sp = normalize(add(scale(n, cr), scale(dir, sr)));
    const pp = projectPoint(sp, center, mode);
    if (!pp.valid || !Number.isFinite(pp.x) || Math.hypot(pp.x, pp.y) > 8) {
      return { pts: [], centerPt };
    }
    pts.push({ x: pp.x, y: pp.y });
  }
  return { pts, centerPt };
}

/**
 * Analytical circle image in stereographic projection for a spherical small circle
 * centered at `pole` with angular radius `radiusDeg`.
 * Demonstrates the famous astrolabe center-vs-projected-pole drift!
 */
export function stereographicSmallCircleStats(
  pole: SphericalCoord,
  radiusDeg: number,
  projCenter: SphericalCoord,
): SmallCircleProjectionStats {
  const pVec = sphericalToVec(pole);
  const cVec = sphericalToVec(projCenter);
  const rRad = (radiusDeg * Math.PI) / 180;
  const theta0 = angleBetween(pVec, cVec); // distance from center to pole
  const antipodeDist = Math.PI - theta0;

  // Circle passes through the projection pole (-cVec) when r == pi - theta0
  if (Math.abs(rRad - antipodeDist) < 0.015) {
    return {
      isLine: true,
      projectedPole: null,
      geometricCenter: null,
      radius: null,
      centerDriftUnits: null,
    };
  }

  // Exact antipodal endpoints along the meridian through projCenter and pole
  const { u, v } = tangentBasis(cVec);
  const perp = add(scale(u, dot(pVec, u)), scale(v, dot(pVec, v)));
  const perpMag = Math.hypot(perp.x, perp.y, perp.z);
  const dir =
    perpMag < 1e-6
      ? { x: u.x, y: u.y, z: u.z }
      : { x: perp.x / perpMag, y: perp.y / perpMag, z: perp.z / perpMag };

  const ptNear = normalize(add(scale(cVec, Math.cos(theta0 - rRad)), scale(dir, Math.sin(theta0 - rRad))));
  const ptFar = normalize(add(scale(cVec, Math.cos(theta0 + rRad)), scale(dir, Math.sin(theta0 + rRad))));

  const prPole = projectPoint(pVec, projCenter, 'stereographic');
  const prNear = projectPoint(ptNear, projCenter, 'stereographic');
  const prFar = projectPoint(ptFar, projCenter, 'stereographic');

  if (!prNear.valid || !prFar.valid) {
    return {
      isLine: true,
      projectedPole: prPole.valid ? { x: prPole.x, y: prPole.y } : null,
      geometricCenter: null,
      radius: null,
      centerDriftUnits: null,
    };
  }

  const gx = 0.5 * (prNear.x + prFar.x);
  const gy = 0.5 * (prNear.y + prFar.y);
  const radius = 0.5 * Math.hypot(prFar.x - prNear.x, prFar.y - prNear.y);
  const centerDriftUnits = prPole.valid
    ? Math.hypot(gx - prPole.x, gy - prPole.y)
    : null;

  return {
    isLine: false,
    projectedPole: prPole.valid ? { x: prPole.x, y: prPole.y } : null,
    geometricCenter: { x: gx, y: gy },
    radius,
    centerDriftUnits,
  };
}

/**
 * Recover true angular separation on S^2 directly from gnomonic tangent-plane coordinates
 * (x1, y1), (x2, y2) via dot product of lifted rays (x, y, 1).
 */
export function recoverGnomonicAngleDeg(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
): number {
  const v1 = normalize({ x: p1.x, y: p1.y, z: 1 });
  const v2 = normalize({ x: p2.x, y: p2.y, z: 1 });
  return radToDeg(angleBetween(v1, v2));
}

export function projectionLimits(mode: ProjectionMode, maxThetaDeg: number): LimitNotice[] {
  const notices: LimitNotice[] = [];
  if (mode === 'stereographic' && maxThetaDeg > 145) {
    notices.push({
      code: 'stereo_pole_singularity',
      label: 'Approaching antipodal projection pole',
      formula: '\\zeta \\to 180^\\circ \\implies k = \\sec^2(\\zeta/2) \\to \\infty',
      explanation:
        'Stereographic projection remains strictly conformal everywhere except the opposite pole, which maps to the point at infinity.',
      severity: 'warning',
    });
  }
  if (mode === 'gnomonic' && maxThetaDeg >= 85) {
    notices.push({
      code: 'gnomonic_hemisphere_limb',
      label: 'Hemisphere singularity (θ → 90°)',
      formula: 'r = R\\tan\\theta \\to \\infty,\\quad k_{\\mathrm{rad}} = \\sec^2\\theta',
      explanation:
        'A gnomonic chart can represent strictly less than one open hemisphere. Points on or beyond the 90° limb cannot be plotted.',
      severity: 'singularity',
    });
  } else if (mode === 'gnomonic' && maxThetaDeg >= 45) {
    notices.push({
      code: 'gnomonic_wide_fov',
      label: 'Severe wide-field radial stretch',
      formula: 'k_{\\mathrm{rad}} = \\sec^2(45^\\circ) = 2,\\quad k_{\\mathrm{tan}} = \\sqrt{2}',
      explanation:
        'Beyond θ = 45°, radial distances grow far faster than tangential ones, shearing shapes while still keeping every great circle perfectly straight.',
      severity: 'info',
    });
  }
  return notices;
}
