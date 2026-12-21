import type { LimitNotice } from './types';
import { clamp, degToRad, radToDeg } from './vec3';

export const EARTH_RADIUS_KM = 6371.0;
export const EARTH_FLATTENING = 1 / 298.257223563; // WGS84

export interface ParallaxSolution {
  parallaxRatio: number; // r = R_obs / rho
  horizontalParallaxDeg: number; // pi_0 = arcsin(r)
  horizontalParallaxArcmin: number;
  distanceEarthRadii: number | null; // rho / R_obs
  distanceKm: number | null;
  trueZenithDeg: number; // z
  apparentZenithDeg: number; // z' >= z
  shiftExactDeg: number; // z' - z
  shiftExactArcmin: number;
  shiftApproxDeg: number; // pi_0 * sin(z)
  approxErrorArcsec: number; // (exact - approx) in arcsec
  // Horizon dip from observer elevation
  elevationMeters: number;
  dipDeg: number;
  dipArcmin: number;
  apparentHorizonZenithDeg: number; // 90 + dip
  // Oblate Earth geodetic vs geocentric latitude
  geodeticLatDeg: number;
  geocentricLatDeg: number;
  verticalDeflectionDeg: number;
  oblateEarthEnabled: boolean;
  limits: LimitNotice[];
}

/**
 * Exact spherical-triangle solution for diurnal parallax:
 *   sin(z' - z) = (R_obs / rho) * sin(z')
 * Rearranged closed-form without iteration:
 *   tan(z' - z) = (r * sin(z)) / (1 - r * cos(z))
 */
export function solveDiurnalParallax(
  trueZenithDeg: number,
  parallaxRatio: number,
  elevationMeters = 0,
  observerLatDeg = 45,
  oblateEarthEnabled = false,
): ParallaxSolution {
  const zDeg = clamp(trueZenithDeg, 0, 90);
  const r = clamp(parallaxRatio, 0, 0.25);
  const hElev = Math.max(0, elevationMeters);
  const phiG = clamp(observerLatDeg, -90, 90);

  const zRad = degToRad(zDeg);
  const pi0Rad = Math.asin(r);
  const pi0Deg = radToDeg(pi0Rad);

  // Exact closed form for shift p = z' - z
  const pExactRad = Math.atan2(r * Math.sin(zRad), 1 - r * Math.cos(zRad));
  const pExactDeg = radToDeg(pExactRad);
  const zPrimeDeg = zDeg + pExactDeg;

  // Small-angle approximation pi_0 * sin(z)
  const pApproxDeg = pi0Deg * Math.sin(zRad);
  const approxErrorArcsec = (pExactDeg - pApproxDeg) * 3600;

  // Geometric horizon dip: cos(theta_dip) = R_E / (R_E + h_elev)
  const rElevRatio = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + hElev / 1000);
  const dipRad = Math.acos(clamp(rElevRatio, 0, 1));
  const dipDeg = radToDeg(dipRad);

  // WGS84 geocentric latitude phi_c: tan(phi_c) = (1 - f)^2 * tan(phi_g)
  const phiGRad = degToRad(phiG);
  const oneMinusF2 = (1 - EARTH_FLATTENING) ** 2;
  const phiCRad = Math.atan2(oneMinusF2 * Math.sin(phiGRad), Math.cos(phiGRad));
  const phiCDeg = radToDeg(phiCRad);
  const verticalDeflectionDeg = oblateEarthEnabled ? phiG - phiCDeg : 0;

  const limits: LimitNotice[] = [];
  if (r < 1e-5) {
    limits.push({
      code: 'star_infinity',
      label: 'Stellar limit (ρ → ∞)',
      formula: '\\frac{R_{\\mathrm{obs}}}{\\rho} \\to 0 \\implies z\' = z',
      explanation:
        'At interstellar distances, diurnal parallax vanishes identically and geocentric and topocentric rays are parallel.',
      severity: 'info',
    });
  }
  if (zDeg < 0.25) {
    limits.push({
      code: 'zenith_zero_shift',
      label: 'Body at zenith (z = 0°)',
      formula: '\\sin(z\' - z) = \\frac{R_{\\mathrm{obs}}}{\\rho}\\sin(0^\\circ) = 0',
      explanation:
        'Because the observer, Earth center, and target body are collinear, topocentric displacement vanishes completely at the zenith.',
      severity: 'info',
    });
  }
  if (zDeg >= 89.5 && r > 1e-4) {
    limits.push({
      code: 'horizon_max_parallax',
      label: 'Maximum horizon parallax',
      formula: 'z\' \\approx 90^\\circ \\implies \\sin(z\' - z) = \\sin\\pi_0 = \\frac{R_{\\mathrm{obs}}}{\\rho}',
      explanation:
        'Parallax attains its maximum value near the horizon. Notice z\' exceeds 90° slightly when true zenith distance z equals 90°.',
      severity: 'warning',
    });
  }
  if (Math.abs(approxErrorArcsec) > 5) {
    limits.push({
      code: 'nonlinear_parallax',
      label: 'Small-angle approximation breaks down',
      formula: 'z\' - z \\neq \\pi_0 \\sin z',
      explanation:
        'At large ratios $R_{\\mathrm{obs}}/\\rho$ (close asteroids, LEO satellites, or precise lunar timing), use the exact $\\tan(z\' - z)$ identity instead of $\\pi_0 \\sin z$.',
      severity: 'warning',
    });
  }
  if (oblateEarthEnabled && Math.abs(verticalDeflectionDeg) > 0.05) {
    limits.push({
      code: 'oblate_azimuth_shift',
      label: 'Oblate-Earth vertical deflection',
      formula: '\\tan\\phi_c = (1-f)^2\\tan\\phi_g,\\quad \\Delta\\phi = \\phi_g - \\phi_c',
      explanation:
        'The astronomical zenith (normal to the ellipsoid) tilts away from the geocentric radius, breaking strict azimuth invariance for off-meridian bodies.',
      severity: 'info',
    });
  }

  return {
    parallaxRatio: r,
    horizontalParallaxDeg: pi0Deg,
    horizontalParallaxArcmin: pi0Deg * 60,
    distanceEarthRadii: r > 1e-6 ? 1 / r : null,
    distanceKm: r > 1e-6 ? EARTH_RADIUS_KM / r : null,
    trueZenithDeg: zDeg,
    apparentZenithDeg: zPrimeDeg,
    shiftExactDeg: pExactDeg,
    shiftExactArcmin: pExactDeg * 60,
    shiftApproxDeg: pApproxDeg,
    approxErrorArcsec,
    elevationMeters: hElev,
    dipDeg,
    dipArcmin: dipDeg * 60,
    apparentHorizonZenithDeg: 90 + dipDeg,
    geodeticLatDeg: phiG,
    geocentricLatDeg: oblateEarthEnabled ? phiCDeg : phiG,
    verticalDeflectionDeg,
    oblateEarthEnabled,
    limits,
  };
}
