import type { AzimuthOrigin, LimitNotice, SphereState, SphericalCoord, Vec3 } from './types';
import {
  angleBetween,
  clamp,
  degToRad,
  radToDeg,
  rotateX,
  rotateZ,
  sphericalToVec,
  vecToSpherical,
  wrap180,
  wrap360,
} from './vec3';

export interface HorizontalPosition {
  hourAngleDeg: number; // H = LST - alpha in (-180, 180]
  altitudeDeg: number; // h in [-90, 90]
  zenithDeg: number; // z = 90 - h in [0, 180]
  azimuthDeg: number; // formatted per azimuthOrigin in [0, 360)
  azimuthNorthCW: number;
  azimuthSouthW: number;
  parallacticAngleDeg: number;
  // Culmination bounds
  hMaxDeg: number;
  hMinDeg: number;
  // Rising/setting state
  visibilityRegime: 'normal' | 'circumpolar' | 'never_rising' | 'polar_constant' | 'equatorial_equal';
  risingHourAngleDeg: number | null;
  risingAzimuthDeg: number | null;
  settingAzimuthDeg: number | null;
  aboveHorizonHours: number;
  limits: LimitNotice[];
}

export interface FrameTriple {
  equatorial: SphericalCoord; // (alpha, delta)
  ecliptic: SphericalCoord; // (lambda, beta)
  galactic: SphericalCoord; // (l, b)
  dDecDLambda: number;
  dRaDLambda: number | null;
  limits: LimitNotice[];
}

/**
 * Compute azimuth in the requested convention given unit-sphere horizon components:
 * n = north component, e = east component.
 */
export function azimuthFromNE(northComp: number, eastComp: number, origin: AzimuthOrigin): number {
  const azNorthCW = wrap360(radToDeg(Math.atan2(eastComp, northComp)));
  if (origin === 'north_clockwise_east') {
    return azNorthCW;
  }
  // South-westward: South = 0, West = 90, North = 180, East = 270
  return wrap360(azNorthCW - 180);
}

/**
 * Convert equatorial (alpha, delta) to horizon (h, Az) with explicit azimuthOrigin
 * and analytical branches at |phi| = 90 deg, phi = 0, z = 0/180, and circumpolar regimes.
 */
export function solveAstronomicalTriangle(
  state: Pick<
    SphereState,
    'observerLatDeg' | 'lstDeg' | 'targetRaDeg' | 'targetDecDeg' | 'azimuthOrigin'
  >,
): HorizontalPosition {
  const phiDeg = clamp(state.observerLatDeg, -90, 90);
  const deltaDeg = clamp(state.targetDecDeg, -90, 90);
  const Hdeg = wrap180(state.lstDeg - state.targetRaDeg);

  const phi = degToRad(phiDeg);
  const delta = degToRad(deltaDeg);
  const H = degToRad(Hdeg);

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const sinDec = Math.sin(delta);
  const cosDec = Math.cos(delta);
  const cosH = Math.cos(H);
  const sinH = Math.sin(H);

  // Horizon basis components: z_up, north, east
  const sinHAlt = clamp(sinPhi * sinDec + cosPhi * cosDec * cosH, -1, 1);
  const hDeg = radToDeg(Math.asin(sinHAlt));
  const zDeg = 90 - hDeg;

  const northComp = cosPhi * sinDec - sinPhi * cosDec * cosH;
  const eastComp = -cosDec * sinH;

  const limits: LimitNotice[] = [];
  const nearNorthPole = Math.abs(phiDeg - 90) < 1e-4;
  const nearSouthPole = Math.abs(phiDeg + 90) < 1e-4;
  const nearEquator = Math.abs(phiDeg) < 1e-4;
  const nearZenith = zDeg < 0.15;
  const nearNadir = Math.abs(zDeg - 180) < 0.15;

  let azNorthCW = 0;
  let azSouthW = 0;
  if (nearZenith || nearNadir) {
    azNorthCW = NaN;
    azSouthW = NaN;
    limits.push({
      code: nearZenith ? 'zenith_singularity' : 'nadir_singularity',
      label: nearZenith ? 'Zenith singularity (z = 0°)' : 'Nadir singularity (z = 180°)',
      formula: 'z \\to 0 \\implies \\mathrm{Az}\\text{ undefined}',
      explanation:
        'At the exact zenith or nadir, all vertical circles intersect the horizon equally, so azimuth has no unique value.',
      severity: 'singularity',
    });
  } else {
    azNorthCW = azimuthFromNE(northComp, eastComp, 'north_clockwise_east');
    azSouthW = azimuthFromNE(northComp, eastComp, 'south_westward');
  }

  const azimuthDeg =
    state.azimuthOrigin === 'north_clockwise_east' ? azNorthCW : azSouthW;

  // Parallactic angle q at star (P-Z-S)
  const sinQNum = sinH * cosPhi;
  const cosQDen = sinPhi * cosDec - cosPhi * sinDec * cosH;
  const parallacticAngleDeg =
    Math.abs(sinQNum) < 1e-10 && Math.abs(cosQDen) < 1e-10
      ? NaN
      : radToDeg(Math.atan2(sinQNum, cosQDen));

  // Upper and lower meridian culmination altitudes
  const hMaxDeg = 90 - Math.abs(phiDeg - deltaDeg);
  const hMinDeg = Math.abs(phiDeg + deltaDeg) - 90;

  let visibilityRegime: HorizontalPosition['visibilityRegime'] = 'normal';
  let risingHourAngleDeg: number | null = null;
  let risingAzimuthDeg: number | null = null;
  let settingAzimuthDeg: number | null = null;
  let aboveHorizonHours = 0;

  if (nearNorthPole || nearSouthPole) {
    visibilityRegime = 'polar_constant';
    const alwaysUp = (nearNorthPole && deltaDeg > 0) || (nearSouthPole && deltaDeg < 0);
    aboveHorizonHours = Math.abs(deltaDeg) < 1e-4 ? 0 : alwaysUp ? 24 : 0;
    limits.push({
      code: nearNorthPole ? 'north_pole' : 'south_pole',
      label: nearNorthPole ? 'Observer at North Pole (φ = +90°)' : 'Observer at South Pole (φ = -90°)',
      formula: 'h = \\pm\\delta,\\quad \\cos H_0 = -\\tan\\phi\\tan\\delta \\to \\pm\\infty',
      explanation:
        'The celestial equator coincides with the horizon. Stars never rise or set; diurnal circles remain at constant altitude equal to ±δ.',
      severity: 'singularity',
    });
  } else {
    const tanProd = -Math.tan(phi) * Math.tan(delta);
    if (nearEquator) {
      visibilityRegime = 'equatorial_equal';
      risingHourAngleDeg = 90;
      aboveHorizonHours = 12;
      // At equator: cos(Az_0 from N) = sin(delta)
      const azRiseN = radToDeg(Math.acos(clamp(sinDec, -1, 1)));
      risingAzimuthDeg =
        state.azimuthOrigin === 'north_clockwise_east'
          ? wrap360(azRiseN)
          : wrap360(azRiseN - 180);
      settingAzimuthDeg =
        state.azimuthOrigin === 'north_clockwise_east'
          ? wrap360(360 - azRiseN)
          : wrap360(180 - azRiseN);
      limits.push({
        code: 'equator_limit',
        label: 'Observer at Equator (φ = 0°)',
        formula: '\\cos H_0 = 0 \\implies H_0 = 90^\\circ\\;(6^\\mathrm{h}),\\; T_{\\mathrm{up}} = 12^\\mathrm{h}',
        explanation:
          'Every declination is bisected cleanly by the horizon: all stars rise vertically and remain above the horizon for exactly 12 sidereal hours.',
        severity: 'info',
      });
    } else if (tanProd <= -1 + 1e-9) {
      visibilityRegime = 'circumpolar';
      aboveHorizonHours = 24;
      limits.push({
        code: 'circumpolar',
        label: 'Circumpolar regime (never sets)',
        formula: '\\phi\\delta > 0 \\text{ and } |\\delta| \\ge 90^\\circ - |\\phi|',
        explanation:
          'The diurnal circle never intersects the horizon because $|\\tan\\phi\\tan\\delta| \\ge 1$. Do not apply $\\arccos(-\\tan\\phi\\tan\\delta)$; the star remains continuously above $h = 0^\\circ$.',
        severity: 'warning',
      });
    } else if (tanProd >= 1 - 1e-9) {
      visibilityRegime = 'never_rising';
      aboveHorizonHours = 0;
      limits.push({
        code: 'never_rising',
        label: 'Never-rising regime (below horizon)',
        formula: '\\phi\\delta < 0 \\text{ and } |\\delta| \\ge 90^\\circ - |\\phi|',
        explanation:
          'The upper culmination $h_{\\max}$ is $\\le 0^\\circ$. The body stays hidden below the horizon for all hour angles $H$.',
        severity: 'warning',
      });
    } else {
      const H0 = Math.acos(clamp(tanProd, -1, 1));
      risingHourAngleDeg = radToDeg(H0);
      aboveHorizonHours = (2 * risingHourAngleDeg) / 15;
      const cosAz0 = clamp(sinDec / cosPhi, -1, 1);
      const azRiseN = radToDeg(Math.acos(cosAz0));
      risingAzimuthDeg =
        state.azimuthOrigin === 'north_clockwise_east'
          ? wrap360(azRiseN)
          : wrap360(azRiseN - 180);
      settingAzimuthDeg =
        state.azimuthOrigin === 'north_clockwise_east'
          ? wrap360(360 - azRiseN)
          : wrap360(180 - azRiseN);
    }
  }

  return {
    hourAngleDeg: Hdeg,
    altitudeDeg: hDeg,
    zenithDeg: zDeg,
    azimuthDeg,
    azimuthNorthCW: azNorthCW,
    azimuthSouthW: azSouthW,
    parallacticAngleDeg,
    hMaxDeg,
    hMinDeg,
    visibilityRegime,
    risingHourAngleDeg,
    risingAzimuthDeg,
    settingAzimuthDeg,
    aboveHorizonHours,
    limits,
  };
}

/**
 * Equatorial (alpha, delta) -> Ecliptic (lambda, beta) via SO(3) rotation about vernal equinox (+X) by +epsilon.
 */
export function equatorialToEcliptic(eq: SphericalCoord, obliquityDeg: number): SphericalCoord {
  const vEq = sphericalToVec(eq);
  // Active rotation of coordinate axes by +epsilon around X-axis
  const vEc = rotateX(vEq, degToRad(obliquityDeg));
  return vecToSpherical(vEc);
}

/**
 * Ecliptic (lambda, beta) -> Equatorial (alpha, delta).
 */
export function eclipticToEquatorial(ec: SphericalCoord, obliquityDeg: number): SphericalCoord {
  const vEc = sphericalToVec(ec);
  const vEq = rotateX(vEc, -degToRad(obliquityDeg));
  return vecToSpherical(vEq);
}

/**
 * Equatorial (alpha, delta) -> Galactic (l, b) using configurable NGP parameters (default J2000).
 */
export function equatorialToGalactic(
  eq: SphericalCoord,
  nodeRaDeg = 192.85948,
  nodeDecDeg = 27.12825,
  lNcpDeg = 122.93192,
): SphericalCoord {
  const alphaG = degToRad(nodeRaDeg);
  const deltaG = degToRad(nodeDecDeg);
  const a = degToRad(eq.lonDeg);
  const d = degToRad(eq.latDeg);

  const sinB =
    Math.sin(deltaG) * Math.sin(d) +
    Math.cos(deltaG) * Math.cos(d) * Math.cos(a - alphaG);
  const bRad = Math.asin(clamp(sinB, -1, 1));
  const y = Math.cos(d) * Math.sin(a - alphaG);
  const x =
    Math.cos(deltaG) * Math.sin(d) -
    Math.sin(deltaG) * Math.cos(d) * Math.cos(a - alphaG);
  if (Math.hypot(x, y) < 1e-10) {
    return { lonDeg: 0, latDeg: radToDeg(bRad) };
  }
  const lDeg = wrap360(lNcpDeg - radToDeg(Math.atan2(y, x)));
  return { lonDeg: lDeg, latDeg: radToDeg(bRad) };
}

/**
 * Galactic pole vector in Equatorial Cartesian coordinates.
 */
export function galacticPoleVector(nodeRaDeg = 192.85948, nodeDecDeg = 27.12825): Vec3 {
  return sphericalToVec({ lonDeg: nodeRaDeg, latDeg: nodeDecDeg });
}

/**
 * Ecliptic pole vector in Equatorial Cartesian coordinates.
 */
export function eclipticPoleVector(obliquityDeg: number): Vec3 {
  return rotateX({ x: 0, y: 0, z: 1 }, -degToRad(obliquityDeg));
}

export function transformAllFrames(
  eq: SphericalCoord,
  obliquityDeg: number,
  nodeRaDeg = 192.85948,
  nodeDecDeg = 27.12825,
  lNcpDeg = 122.93192,
): FrameTriple {
  const ecliptic = equatorialToEcliptic(eq, obliquityDeg);
  const galactic = equatorialToGalactic(eq, nodeRaDeg, nodeDecDeg, lNcpDeg);
  const eps = degToRad(obliquityDeg);
  const lam = degToRad(ecliptic.lonDeg);
  const decRad = degToRad(eq.latDeg);

  // Along the ecliptic (beta = 0): sin(delta) = sin(eps) sin(lambda)
  // d(delta)/d(lambda) = sin(eps) cos(lambda) / cos(delta)
  // d(alpha)/d(lambda) = cos(eps) / cos^2(delta)
  const cosDec = Math.cos(decRad);
  const dDecDLambda =
    Math.abs(cosDec) < 1e-5
      ? 0
      : (Math.sin(eps) * Math.cos(lam)) / cosDec;
  const dRaDLambda =
    Math.abs(cosDec) < 1e-5 ? null : Math.cos(eps) / (cosDec * cosDec);

  const limits: LimitNotice[] = [];
  if (Math.abs(eq.latDeg) > 89.2 || Math.abs(galactic.latDeg) > 89.2) {
    limits.push({
      code: 'pole_longitude_undefined',
      label: 'Coordinate pole singularity',
      formula: '|\\delta| = 90^\\circ \\text{ or } |b| = 90^\\circ \\implies \\text{longitude undef}',
      explanation:
        'At a frame pole, meridians converge to one point, so right ascension $\\alpha$ or galactic longitude $l$ loses geometric meaning.',
      severity: 'singularity',
    });
  }

  const nearEquinox =
    Math.abs(wrap180(ecliptic.lonDeg)) < 4 || Math.abs(wrap180(ecliptic.lonDeg - 180)) < 4;
  const nearSolstice =
    Math.abs(wrap180(ecliptic.lonDeg - 90)) < 4 || Math.abs(wrap180(ecliptic.lonDeg + 90)) < 4;

  if (nearEquinox && Math.abs(ecliptic.latDeg) < 3) {
    limits.push({
      code: 'equinox_point',
      label: 'Near equinox crossing',
      formula: '\\delta \\approx 0,\\quad \\frac{d\\delta}{d\\lambda} = \\pm\\sin\\varepsilon',
      explanation:
        'The declination changes at its steepest annual rate here ($\\pm\\sin\\varepsilon$), while the ecliptic and celestial equator intersect at dihedral angle $\\varepsilon$.',
      severity: 'info',
    });
  } else if (nearSolstice && Math.abs(ecliptic.latDeg) < 3) {
    limits.push({
      code: 'solstice_point',
      label: 'Near solstice turning point',
      formula: '|\\delta| \\approx \\varepsilon,\\quad \\frac{d\\delta}{d\\lambda} = 0',
      explanation:
        'Declination reaches its stationary extremum ($\\pm\\varepsilon$). Nearly all ecliptic motion converts into right ascension rate $d\\alpha/d\\lambda = \\sec\\varepsilon$.',
      severity: 'info',
    });
  }

  return { equatorial: eq, ecliptic, galactic, dDecDLambda, dRaDLambda, limits };
}

/**
 * Verify angular separation invariance across Equatorial, Ecliptic, and Galactic frames.
 */
export function verifySeparationInvariance(
  s1: SphericalCoord,
  s2: SphericalCoord,
  obliquityDeg: number,
): { eqDeg: number; ecDeg: number; galDeg: number; maxDriftDeg: number } {
  const eqDeg = radToDeg(angleBetween(sphericalToVec(s1), sphericalToVec(s2)));
  const ecDeg = radToDeg(
    angleBetween(
      sphericalToVec(equatorialToEcliptic(s1, obliquityDeg)),
      sphericalToVec(equatorialToEcliptic(s2, obliquityDeg)),
    ),
  );
  const galDeg = radToDeg(
    angleBetween(
      sphericalToVec(equatorialToGalactic(s1)),
      sphericalToVec(equatorialToGalactic(s2)),
    ),
  );
  return {
    eqDeg,
    ecDeg,
    galDeg,
    maxDriftDeg: Math.max(Math.abs(eqDeg - ecDeg), Math.abs(eqDeg - galDeg)),
  };
}

/**
 * Rotate a vector from Equatorial to Horizon (X=South, Y=East, Z=Zenith) for 3D viewer alignment.
 */
export function equatorialToHorizonVec(vEq: Vec3, latDeg: number, lstDeg: number): Vec3 {
  // First rotate around Z by LST to bring local meridian to X=0 plane
  const vHA = rotateZ(vEq, -degToRad(lstDeg));
  // Flip Y so hour angle increases westward, then tilt by colatitude (90 - phi)
  const vWest = { x: vHA.x, y: -vHA.y, z: vHA.z };
  const colat = degToRad(90 - latDeg);
  return rotateZ(
    {
      x: vWest.x * Math.cos(colat) - vWest.z * Math.sin(colat),
      y: -vWest.y,
      z: vWest.x * Math.sin(colat) + vWest.z * Math.cos(colat),
    },
    0,
  );
}
