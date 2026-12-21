import type { LimitNotice, SphericalCoord, Vec3 } from './types';
import {
  angleBetween,
  cross,
  dot,
  norm,
  normalize,
  radToDeg,
  sphericalToVec,
} from './vec3';

export interface SphericalTriangleSolution {
  // Unit vectors of vertices
  p1: Vec3;
  p2: Vec3;
  p3: Vec3;
  // Sides in radians (opposite to V1, V2, V3)
  a: number;
  b: number;
  c: number;
  // Interior dihedral angles in radians at V1, V2, V3
  A: number;
  B: number;
  C: number;
  // Excess, solid angle, and area
  excessRad: number;
  angleSumRad: number;
  area: number;
  areaFraction: number;
  // Polar triangle T' vertices and duality values
  polarP1: Vec3;
  polarP2: Vec3;
  polarP3: Vec3;
  polarSides: { a: number; b: number; c: number };
  polarAngles: { A: number; B: number; C: number };
  involutionMaxErrorDeg: number;
  // Formula residuals
  sideCosineResidual: number;
  angleCosineResidual: number;
  sineLawSpread: number;
  fourPartsResidual: number;
  // Planar comparison
  euclideanSideADeg: number;
  sphericalMinusEuclideanADeg: number;
  // Explicit degenerate / boundary states
  isDegenerate: boolean;
  triangleInequalityHolds: boolean;
  limits: LimitNotice[];
}

function sameSidePole(u: Vec3, v: Vec3, opposite: Vec3): Vec3 {
  const n = cross(u, v);
  const mag = norm(n);
  if (mag < 1e-8) {
    // Degenerate edge — pick deterministic orthogonal vector
    const ref = Math.abs(u.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
    return normalize(cross(u, ref));
  }
  const unitN = { x: n.x / mag, y: n.y / mag, z: n.z / mag };
  return dot(unitN, opposite) >= 0 ? unitN : { x: -unitN.x, y: -unitN.y, z: -unitN.z };
}

function interiorDihedralAngle(vertex: Vec3, vAdj1: Vec3, vAdj2: Vec3): number {
  const n1 = cross(vertex, vAdj1);
  const n2 = cross(vertex, vAdj2);
  if (norm(n1) < 1e-9 || norm(n2) < 1e-9) {
    return NaN;
  }
  return angleBetween(n1, n2);
}

export function solveSphericalTriangle(
  v1: SphericalCoord,
  v2: SphericalCoord,
  v3: SphericalCoord,
  curvatureRadiusR = 1,
): SphericalTriangleSolution {
  const R = Math.max(0.25, curvatureRadiusR);
  const p1 = sphericalToVec(v1);
  const p2 = sphericalToVec(v2);
  const p3 = sphericalToVec(v3);

  const a = angleBetween(p2, p3);
  const b = angleBetween(p1, p3);
  const c = angleBetween(p1, p2);

  const det = dot(p1, cross(p2, p3));
  const sinProduct = Math.max(0, Math.sin(a) * Math.sin(b) * Math.sin(c));
  const isAntipodal =
    Math.abs(a - Math.PI) < 0.02 ||
    Math.abs(b - Math.PI) < 0.02 ||
    Math.abs(c - Math.PI) < 0.02;
  const isCoincident = a < 0.01 || b < 0.01 || c < 0.01;
  const isCollinear = Math.abs(det) < 1e-4;
  const isDegenerate = isAntipodal || isCoincident || isCollinear;

  const A = isDegenerate ? NaN : interiorDihedralAngle(p1, p2, p3);
  const B = isDegenerate ? NaN : interiorDihedralAngle(p2, p3, p1);
  const C = isDegenerate ? NaN : interiorDihedralAngle(p3, p1, p2);

  const validAngles = Number.isFinite(A) && Number.isFinite(B) && Number.isFinite(C);
  const angleSumRad = validAngles ? A + B + C : Math.PI;
  const excessRad = validAngles ? angleSumRad - Math.PI : 0;
  const area = R * R * Math.max(0, excessRad);
  const areaFraction = Math.max(0, excessRad) / (4 * Math.PI);

  // Polar triangle T' using same-side hemisphere pole convention
  const polarP1 = sameSidePole(p2, p3, p1);
  const polarP2 = sameSidePole(p3, p1, p2);
  const polarP3 = sameSidePole(p1, p2, p3);

  const pA = angleBetween(polarP2, polarP3);
  const pB = angleBetween(polarP1, polarP3);
  const pC = angleBetween(polarP1, polarP2);

  const polarDegenerate =
    Math.abs(dot(polarP1, cross(polarP2, polarP3))) < 1e-4;
  const polarAngA = polarDegenerate ? NaN : interiorDihedralAngle(polarP1, polarP2, polarP3);
  const polarAngB = polarDegenerate ? NaN : interiorDihedralAngle(polarP2, polarP3, polarP1);
  const polarAngC = polarDegenerate ? NaN : interiorDihedralAngle(polarP3, polarP1, polarP2);

  // Involution check T'' = T
  const pp1 = sameSidePole(polarP2, polarP3, polarP1);
  const pp2 = sameSidePole(polarP3, polarP1, polarP2);
  const pp3 = sameSidePole(polarP1, polarP2, polarP3);
  const involutionMaxErrorDeg = isDegenerate
    ? NaN
    : radToDeg(
        Math.max(
          angleBetween(p1, pp1),
          angleBetween(p2, pp2),
          angleBetween(p3, pp3),
        ),
      );

  // Residual checks on fundamental laws
  let sideCosineResidual = 0;
  let angleCosineResidual = 0;
  let sineLawSpread = 0;
  let fourPartsResidual = 0;

  if (!isDegenerate && validAngles) {
    sideCosineResidual = Math.abs(
      Math.cos(a) - (Math.cos(b) * Math.cos(c) + Math.sin(b) * Math.sin(c) * Math.cos(A)),
    );
    angleCosineResidual = Math.abs(
      Math.cos(A) - (-Math.cos(B) * Math.cos(C) + Math.sin(B) * Math.sin(C) * Math.cos(a)),
    );
    const rA = Math.sin(A) / Math.sin(a);
    const rB = Math.sin(B) / Math.sin(b);
    const rC = Math.sin(C) / Math.sin(c);
    sineLawSpread = Math.max(Math.abs(rA - rB), Math.abs(rB - rC), Math.abs(rA - rC));

    if (Math.abs(Math.sin(b)) > 1e-4 && Math.abs(Math.sin(B)) > 1e-4) {
      const cotB = Math.cos(B) / Math.sin(B);
      const cotb = Math.cos(b) / Math.sin(b);
      fourPartsResidual = Math.abs(
        Math.cos(a) * Math.cos(C) - (Math.sin(a) * cotb - Math.sin(C) * cotB),
      );
    }
  }

  // Small-side Euclidean comparison using curvature radius R
  const aScaled = a / R;
  const bScaled = b / R;
  const cScaled = c / R;
  const euclidSq =
    validAngles
      ? Math.max(
          0,
          bScaled * bScaled + cScaled * cScaled - 2 * bScaled * cScaled * Math.cos(A),
        )
      : 0;
  const euclideanSideADeg = radToDeg(Math.sqrt(euclidSq));
  const sphericalMinusEuclideanADeg = radToDeg(aScaled) - euclideanSideADeg;

  const triangleInequalityHolds =
    a + b + c < 2 * Math.PI - 1e-6 &&
    a < b + c - 1e-6 &&
    b < a + c - 1e-6 &&
    c < a + b - 1e-6;

  // Analytical limit branches
  const limits: LimitNotice[] = [];
  if (isAntipodal) {
    limits.push({
      code: 'antipodal_pair',
      label: 'Antipodal vertex pair',
      formula: '\\sin s \\to 0 \\implies \\frac{\\sin A}{\\sin a} = \\frac{0}{0}',
      explanation:
        'Two vertices are nearly opposite on the sphere. Infinitely many great circles connect them, so the dihedral angles and Law of Sines become indeterminate.',
      severity: 'singularity',
    });
  } else if (isCoincident) {
    limits.push({
      code: 'coincident_vertices',
      label: 'Coincident vertices',
      formula: 's \\to 0,\\; \\det(p_1, p_2, p_3) \\to 0',
      explanation:
        'At least one side collapses to zero length, making the tangent plane at the shared vertex ill-defined.',
      severity: 'singularity',
    });
  } else if (isCollinear) {
    limits.push({
      code: 'great_circle_degenerate',
      label: 'Collinear great-circle lune',
      formula: 'E \\to 0 \\text{ or } 2\\pi',
      explanation:
        'All three vertices lie on a single great circle. Spherical triangle inversion branches collapse and must be resolved as great-circle segments.',
      severity: 'singularity',
    });
  } else {
    const rightTol = 0.035; // ~2 deg
    const isRight =
      Math.abs(A - Math.PI / 2) < rightTol ||
      Math.abs(B - Math.PI / 2) < rightTol ||
      Math.abs(C - Math.PI / 2) < rightTol;
    const isTrirectangular =
      Math.abs(A - Math.PI / 2) < rightTol &&
      Math.abs(B - Math.PI / 2) < rightTol &&
      Math.abs(C - Math.PI / 2) < rightTol;
    const isQuadrantal =
      Math.abs(a - Math.PI / 2) < rightTol ||
      Math.abs(b - Math.PI / 2) < rightTol ||
      Math.abs(c - Math.PI / 2) < rightTol;

    if (isTrirectangular) {
      limits.push({
        code: 'trirectangular_eighth',
        label: 'Trirectangular octant',
        formula: 'A = B = C = \\tfrac{\\pi}{2} \\implies E = \\tfrac{\\pi}{2},\\; \\Omega = \\tfrac{4\\pi}{8}',
        explanation:
          'This triangle spans one exact octant of the sphere and is self-polar: its polar triangle T\' coincides with T.',
        severity: 'info',
      });
    } else if (isRight) {
      limits.push({
        code: 'right_triangle_napier',
        label: 'Right spherical triangle',
        formula: '\\cos c = \\cos a \\cos b,\\; \\sin a = \\sin c \\sin A',
        explanation:
          'One interior angle is near 90°. The full Laws of Cosines simplify directly to Napier’s circular rules.',
        severity: 'info',
      });
    }

    if (isQuadrantal) {
      limits.push({
        code: 'quadrantal_dual_napier',
        label: 'Quadrantal side limit',
        formula: 'c = \\tfrac{\\pi}{2} \\implies \\cos C = -\\cot a \\cot b',
        explanation:
          'At least one side is near 90°. Applying polarity maps this to a right spherical triangle with dual Napier relations.',
        severity: 'info',
      });
    }

    if (R >= 3 || (aScaled < 0.25 && bScaled < 0.25 && cScaled < 0.25)) {
      limits.push({
        code: 'euclidean_small_angle',
        label: 'Euclidean tangent-plane limit',
        formula: 'a^2 = b^2 + c^2 - 2bc\\cos A + \\mathcal{O}\\!\\left(\\tfrac{r^4}{R^2}\\right)',
        explanation:
          'As curvature K = 1/R² shrinks toward zero (or sides shrink relative to R), spherical excess vanishes and Euclidean trigonometry is recovered.',
        severity: 'info',
      });
    }

    if (excessRad > Math.PI) {
      limits.push({
        code: 'excess_gt_pi',
        label: 'Excess above π',
        formula: '\\pi < E < 4\\pi',
        explanation:
          'Unlike naive planar intuition, non-degenerate spherical triangles can have spherical excess exceeding π (up to 4π for the complementary cap).',
        severity: 'warning',
      });
    }

    if (sinProduct < 0.05) {
      limits.push({
        code: 'low_sensitivity',
        label: 'Near-boundary conditioning',
        formula: '\\sin a \\sin b \\sin c \\ll 1',
        explanation:
          'Inverting the Law of Sines loses quadrant uniqueness and amplifies rounding error here; prefer the angle/side cosine law with atan2.',
        severity: 'warning',
      });
    }
  }

  return {
    p1,
    p2,
    p3,
    a,
    b,
    c,
    A,
    B,
    C,
    excessRad,
    angleSumRad,
    area,
    areaFraction,
    polarP1,
    polarP2,
    polarP3,
    polarSides: { a: pA, b: pB, c: pC },
    polarAngles: { A: polarAngA, B: polarAngB, C: polarAngC },
    involutionMaxErrorDeg,
    sideCosineResidual,
    angleCosineResidual,
    sineLawSpread,
    fourPartsResidual,
    euclideanSideADeg,
    sphericalMinusEuclideanADeg,
    isDegenerate,
    triangleInequalityHolds,
    limits,
  };
}
