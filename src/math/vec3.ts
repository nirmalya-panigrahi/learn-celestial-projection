import type { SphericalCoord, Vec3 } from './types';

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;
export const EPS = 1e-9;

export function degToRad(deg: number): number {
  return deg * DEG2RAD;
}

export function radToDeg(rad: number): number {
  return rad * RAD2DEG;
}

export function wrap360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function wrap180(deg: number): number {
  const w = wrap360(deg + 180) - 180;
  return w === -180 ? 180 : w;
}

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function scale(a: Vec3, s: number): Vec3 {
  return { x: a.x * s, y: a.y * s, z: a.z * s };
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function norm(a: Vec3): number {
  return Math.hypot(a.x, a.y, a.z);
}

export function normalize(a: Vec3): Vec3 {
  const n = norm(a);
  if (n < EPS) return { x: 1, y: 0, z: 0 };
  return { x: a.x / n, y: a.y / n, z: a.z / n };
}

/**
 * Numerically stable angular separation on S^2 using atan2(||a x b||, a . b).
 * Avoids precision loss of acos() near 0 and pi.
 */
export function angleBetween(a: Vec3, b: Vec3): number {
  const na = normalize(a);
  const nb = normalize(b);
  return Math.atan2(norm(cross(na, nb)), dot(na, nb));
}

export function sphericalToVec(coord: SphericalCoord): Vec3 {
  const lon = degToRad(coord.lonDeg);
  const lat = degToRad(clamp(coord.latDeg, -90, 90));
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.cos(lon),
    y: cosLat * Math.sin(lon),
    z: Math.sin(lat),
  };
}

export function vecToSpherical(v: Vec3): SphericalCoord {
  const n = normalize(v);
  const latDeg = radToDeg(Math.asin(clamp(n.z, -1, 1)));
  const rXY = Math.hypot(n.x, n.y);
  if (rXY < 1e-10) {
    return { lonDeg: 0, latDeg };
  }
  return { lonDeg: wrap360(radToDeg(Math.atan2(n.y, n.x))), latDeg };
}

export function rotateX(v: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

export function rotateY(v: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

export function rotateZ(v: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
}

/**
 * Sample points along the shortest geodesic arc between two unit vectors.
 */
export function geodesicArc(a: Vec3, b: Vec3, segments = 48): Vec3[] {
  const na = normalize(a);
  const nb = normalize(b);
  const omega = angleBetween(na, nb);
  const pts: Vec3[] = [];
  if (omega < 1e-6) {
    return [na, nb];
  }
  const sinOmega = Math.sin(omega);
  if (Math.abs(sinOmega) < 1e-6) {
    // Antipodal: pick an arbitrary perpendicular axis to render a half great circle
    const ref = Math.abs(na.z) < 0.9 ? { x: 0, y: 0, z: 1 } : { x: 1, y: 0, z: 0 };
    const perp = normalize(cross(na, ref));
    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * Math.PI;
      pts.push(add(scale(na, Math.cos(t)), scale(perp, Math.sin(t))));
    }
    return pts;
  }
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const w1 = Math.sin((1 - t) * omega) / sinOmega;
    const w2 = Math.sin(t * omega) / sinOmega;
    pts.push(normalize(add(scale(na, w1), scale(nb, w2))));
  }
  return pts;
}

/**
 * Construct an orthonormal tangent basis (east, north) at unit vector center.
 * Falls back cleanly at the north/south poles.
 */
export function tangentBasis(center: Vec3): { n: Vec3; u: Vec3; v: Vec3; atPole: boolean } {
  const n = normalize(center);
  const northPole: Vec3 = { x: 0, y: 0, z: 1 };
  const c = cross(northPole, n);
  const cNorm = norm(c);
  if (cNorm < 1e-6) {
    return {
      n,
      u: { x: 1, y: 0, z: 0 },
      v: { x: 0, y: n.z >= 0 ? -1 : 1, z: 0 },
      atPole: true,
    };
  }
  const u = scale(c, 1 / cNorm); // local East
  const v = normalize(cross(n, u)); // local North
  return { n, u, v, atPole: false };
}

/**
 * Sample a full circle on S^2 centered at unit vector `axis` with angular radius `radiusRad`.
 * `radiusRad = Math.PI / 2` yields a great circle.
 */
export function circleOnSphere(axis: Vec3, radiusRad: number, segments = 96): Vec3[] {
  const { n, u, v } = tangentBasis(axis);
  const cr = Math.cos(radiusRad);
  const sr = Math.sin(radiusRad);
  const pts: Vec3[] = [];
  for (let i = 0; i <= segments; i++) {
    const phi = (i / segments) * Math.PI * 2;
    const dir = add(scale(u, Math.cos(phi)), scale(v, Math.sin(phi)));
    pts.push(normalize(add(scale(n, cr), scale(dir, sr))));
  }
  return pts;
}

export function formatAngleDeg(deg: number, decimals = 2): string {
  if (!Number.isFinite(deg)) return 'undef';
  return `${deg.toFixed(decimals)}°`;
}

export function formatRad(rad: number, decimals = 4): string {
  if (!Number.isFinite(rad)) return 'undef';
  return `${rad.toFixed(decimals)} rad`;
}

export function degToHms(deg: number): string {
  const totalSec = wrap360(deg) * 240; // 360 deg = 86400 s
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
}
