export type AzimuthOrigin = 'north_clockwise_east' | 'south_westward';

export type ProjectionMode = 'orthographic' | 'stereographic' | 'gnomonic';

export type SectionId =
  | 'home'
  | 'foundations'
  | 'frames'
  | 'projections'
  | 'parallax'
  | 'eclipses'
  | 'photometry'
  | 'binaries';

export type PageId =
  | 'home'
  | 'triangle-laws'
  | 'girard-polar'
  | 'astronomical-triangle'
  | 'frame-rotations'
  | 'stereographic'
  | 'gnomonic'
  | 'parallax'
  | 'eclipses'
  | 'photometry-pogson'
  | 'photometry-blackbody'
  | 'photometry-extinction'
  | 'binary-sky-geometry'
  | 'binary-phase-timing'
  | 'binary-rv-coupling'
  | 'binary-photometry-ld'
  | 'binary-degeneracies';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SphericalCoord {
  lonDeg: number;
  latDeg: number;
}

export interface LimitNotice {
  code: string;
  label: string;
  formula: string;
  explanation: string;
  severity: 'info' | 'warning' | 'singularity';
}

export interface SphereState {
  // Core observer & sky orientation
  observerLatDeg: number; // phi in [-90, 90]
  observerLonDeg: number; // lambda_obs in [-180, 180]
  lstDeg: number; // Local Sidereal Time in [0, 360)
  obliquityDeg: number; // epsilon, default 23.439
  azimuthOrigin: AzimuthOrigin;
  projectionMode: ProjectionMode;

  // Target body in equatorial coordinates
  targetRaDeg: number; // alpha in [0, 360)
  targetDecDeg: number; // delta in [-90, 90]

  // Galactic frame J2000 pole parameters (editable node coupling)
  galacticNodeRaDeg: number; // alpha_NGP
  galacticNodeDecDeg: number; // delta_NGP
  galacticAscNodeLonDeg: number; // l_NCP / node offset

  // Spherical triangle vertices (lon/lat on unit sphere)
  v1: SphericalCoord;
  v2: SphericalCoord;
  v3: SphericalCoord;
  curvatureRadiusR: number; // R scale for Euclidean limit visualization
  showPolarDual: boolean;

  // Projection plane parameters
  projCenterLonDeg: number;
  projCenterLatDeg: number;
  smallCircleRadiusDeg: number;
  showTissot: boolean;

  // Topocentric parallax & horizon dip
  parallaxRatio: number; // R_obs / rho in [0, 0.25]
  trueZenithDeg: number; // z in [0, 90]
  elevationMeters: number; // h_elev in [0, 10000]
  oblateEarthEnabled: boolean;

  // Eclipse geometry parameters
  eclipseLunarDistKm: number; // geocentric lunar distance rho_m
  eclipseNodeLatDeg: number; // ecliptic latitude beta near node
  eclipseSeparationArcmin: number; // separation along fundamental plane
  eclipseTopocentricAug: boolean; // apply topocentric lunar radius augmentation
}

export const DEFAULT_SPHERE_STATE: SphereState = {
  observerLatDeg: 35,
  observerLonDeg: 0,
  lstDeg: 75,
  obliquityDeg: 23.439,
  azimuthOrigin: 'north_clockwise_east',
  projectionMode: 'stereographic',

  targetRaDeg: 35,
  targetDecDeg: 28,

  galacticNodeRaDeg: 192.85948,
  galacticNodeDecDeg: 27.12825,
  galacticAscNodeLonDeg: 122.93192,

  v1: { lonDeg: -35, latDeg: 12 },
  v2: { lonDeg: 38, latDeg: 8 },
  v3: { lonDeg: 8, latDeg: 62 },
  curvatureRadiusR: 1,
  showPolarDual: true,

  projCenterLonDeg: 0,
  projCenterLatDeg: 35,
  smallCircleRadiusDeg: 26,
  showTissot: true,

  parallaxRatio: 0.0166, // Moon mean ~ R_E / 384400
  trueZenithDeg: 58,
  elevationMeters: 0,
  oblateEarthEnabled: false,

  eclipseLunarDistKm: 372000,
  eclipseNodeLatDeg: 0.12,
  eclipseSeparationArcmin: 0,
  eclipseTopocentricAug: true,
};
