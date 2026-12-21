import type { LimitNotice } from './types';
import { clamp, radToDeg } from './vec3';
import { EARTH_RADIUS_KM } from './parallax';

export const SOLAR_RADIUS_KM = 696340;
export const LUNAR_RADIUS_KM = 1737.4;
export const AU_KM = 149597870.7;

export type EclipseRegime =
  | 'total'
  | 'annular'
  | 'hybrid_tangent'
  | 'partial'
  | 'grazing_contact'
  | 'no_eclipse';

export interface EclipseSolution {
  lunarDistKm: number;
  sunDistKm: number;
  sunAngularRadiusArcmin: number;
  moonGeoAngularRadiusArcmin: number;
  moonEffectiveAngularRadiusArcmin: number;
  // Shadow cone semi-angles (radians & degrees)
  alphaUmbraDeg: number; // signed (R_m - R_s) / D_sm
  alphaPenumbraDeg: number; // (R_m + R_s) / D_sm
  umbraLengthKm: number; // distance behind Moon where umbra cone converges to vertex
  umbraGapAtEarthSurfaceKm: number; // positive = reaches surface (total), negative = stops short (annular)
  umbraRadiusAtEarthSurfaceKm: number; // signed radius
  penumbraRadiusAtEarthSurfaceKm: number;
  // Fundamental plane contact values (arcminutes)
  separationArcmin: number;
  externalContactArcmin: number; // r_s + r_m
  internalContactArcmin: number; // |r_s - r_m|
  magnitude: number;
  obscurationAreaFraction: number;
  chordLengthArcmin: number;
  // Node latitude limit
  nodeLatDeg: number;
  maxCentralNodeLatDeg: number;
  regime: EclipseRegime;
  limits: LimitNotice[];
}

function circleOverlapArea(r1: number, r2: number, d: number): number {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) {
    const rMin = Math.min(r1, r2);
    return Math.PI * rMin * rMin;
  }
  const part1 = r1 * r1 * Math.acos(clamp((d * d + r1 * r1 - r2 * r2) / (2 * d * r1), -1, 1));
  const part2 = r2 * r2 * Math.acos(clamp((d * d + r2 * r2 - r1 * r1) / (2 * d * r2), -1, 1));
  const part3 = 0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
  return part1 + part2 - part3;
}

export function solveEclipseGeometry(
  lunarDistKm: number,
  nodeLatDeg: number,
  topocentricAug = true,
): EclipseSolution {
  const rhoM = clamp(lunarDistKm, 352000, 412000);
  const D_sm = AU_KM - rhoM;

  const rSunRad = Math.asin(SOLAR_RADIUS_KM / AU_KM);
  const rSunArcmin = radToDeg(rSunRad) * 60;

  const rMoonGeoRad = Math.asin(LUNAR_RADIUS_KM / rhoM);
  const rMoonGeoArcmin = radToDeg(rMoonGeoRad) * 60;

  // At sub-lunar zenith, topocentric distance shrinks by Earth's radius R_E
  const rhoTopo = topocentricAug ? Math.max(1000, rhoM - EARTH_RADIUS_KM) : rhoM;
  const rMoonEffRad = Math.asin(LUNAR_RADIUS_KM / rhoTopo);
  const rMoonEffArcmin = radToDeg(rMoonEffRad) * 60;

  // Small-angle shadow cone semi-angles (signed for umbra: negative means converging cone)
  const alphaUmbraRad = (LUNAR_RADIUS_KM - SOLAR_RADIUS_KM) / D_sm;
  const alphaPenumbraRad = (LUNAR_RADIUS_KM + SOLAR_RADIUS_KM) / D_sm;

  // Exact vertex distance behind Moon where umbra terminates
  const umbraLengthKm = (LUNAR_RADIUS_KM * D_sm) / (SOLAR_RADIUS_KM - LUNAR_RADIUS_KM);
  const distToSurface = rhoM - EARTH_RADIUS_KM;
  const umbraGapAtEarthSurfaceKm = umbraLengthKm - distToSurface;

  const umbraRadiusAtEarthSurfaceKm = LUNAR_RADIUS_KM + alphaUmbraRad * distToSurface;
  const penumbraRadiusAtEarthSurfaceKm = LUNAR_RADIUS_KM + alphaPenumbraRad * distToSurface;

  // Nodal separation: ecliptic latitude beta maps directly onto center separation near syzygy
  const betaDeg = clamp(nodeLatDeg, -1.6, 1.6);
  const separationArcmin = Math.abs(betaDeg) * 60;

  const externalContactArcmin = rSunArcmin + rMoonEffArcmin;
  const internalContactArcmin = Math.abs(rSunArcmin - rMoonEffArcmin);

  const overlapArea = circleOverlapArea(rSunArcmin, rMoonEffArcmin, separationArcmin);
  const obscurationAreaFraction = overlapArea / (Math.PI * rSunArcmin * rSunArcmin);

  const magnitude = Math.max(0, (rSunArcmin + rMoonEffArcmin - separationArcmin) / (2 * rSunArcmin));

  // Common chord length between solar and lunar disk rims when intersecting
  let chordLengthArcmin = 0;
  if (separationArcmin > internalContactArcmin && separationArcmin < externalContactArcmin) {
    const d = separationArcmin;
    const r1 = rSunArcmin;
    const r2 = rMoonEffArcmin;
    const x = (d * d - r2 * r2 + r1 * r1) / (2 * d);
    chordLengthArcmin = 2 * Math.sqrt(Math.max(0, r1 * r1 - x * x));
  }

  const maxCentralNodeLatDeg = (rSunArcmin + rMoonEffArcmin) / 60;

  let regime: EclipseRegime = 'no_eclipse';
  const limits: LimitNotice[] = [];
  const equalTol = 0.08;

  if (Math.abs(separationArcmin - externalContactArcmin) < 0.25) {
    regime = 'grazing_contact';
    limits.push({
      code: 'grazing_contact',
      label: 'Grazing external tangency (C1 = C4)',
      formula: '\\Delta = r_\\odot + r_{\\mathrm{M}}',
      explanation:
        'The lunar and solar limbs kiss at a single tangent point with zero eclipse duration.',
      severity: 'warning',
    });
  } else if (separationArcmin > externalContactArcmin) {
    regime = 'no_eclipse';
    limits.push({
      code: 'outside_node_limit',
      label: 'Outside eclipse node limit',
      formula: '|\\beta| > r_\\odot + r_{\\mathrm{M}}',
      explanation:
        'The shadow cone misses Earth entirely because the Moon is too far north or south of the ecliptic plane at New Moon.',
      severity: 'info',
    });
  } else if (Math.abs(rMoonEffArcmin - rSunArcmin) < equalTol && separationArcmin < 0.5) {
    regime = 'hybrid_tangent';
    limits.push({
      code: 'hybrid_limit',
      label: 'Hybrid / tangent radius equality',
      formula: 'r_{\\mathrm{M}} = r_\\odot \\implies L_u \\approx \\rho - R_E',
      explanation:
        'The umbra tip lands right on Earth’s surface. Annularity collapses to zero duration; Earth’s curvature shifts the eclipse between total and annular.',
      severity: 'warning',
    });
  } else if (separationArcmin <= internalContactArcmin) {
    if (rMoonEffArcmin >= rSunArcmin) {
      regime = 'total';
    } else {
      regime = 'annular';
      limits.push({
        code: 'antumbra_regime',
        label: 'Antumbra / annular regime',
        formula: 'L_u < \\rho - R_E \\iff r_{\\mathrm{M}} < r_\\odot',
        explanation:
          'The converging umbra terminates before reaching Earth. Observers inside the antumbra extension see a bright ring (annulus) of the Sun.',
        severity: 'warning',
      });
    }
  } else {
    regime = 'partial';
  }

  if (Math.abs(betaDeg) < 0.02 && regime !== 'no_eclipse') {
    limits.push({
      code: 'central_syzygy',
      label: 'Central syzygy (β = 0°)',
      formula: '\\beta = 0 \\implies \\Delta_{\\min} = 0',
      explanation:
        'The shadow axis intersects the center of the solar-terrestrial line, maximizing path duration and symmetry between ingress and egress contacts.',
      severity: 'info',
    });
  }

  if (
    topocentricAug &&
    rMoonGeoArcmin < rSunArcmin &&
    rMoonEffArcmin >= rSunArcmin
  ) {
    limits.push({
      code: 'topocentric_flip',
      label: 'Topocentric augmentation flipped annular → total',
      formula: 'r_{\\mathrm{M,topo}} = \\arcsin\\!\\left(\\tfrac{R_M}{\\rho - R_E}\\right) > r_\\odot',
      explanation:
        'At the sub-lunar point, the observer is one Earth radius closer to the Moon, enlarging its apparent disk enough to turn a geocentric annular event into a total eclipse.',
      severity: 'info',
    });
  }

  return {
    lunarDistKm: rhoM,
    sunDistKm: AU_KM,
    sunAngularRadiusArcmin: rSunArcmin,
    moonGeoAngularRadiusArcmin: rMoonGeoArcmin,
    moonEffectiveAngularRadiusArcmin: rMoonEffArcmin,
    alphaUmbraDeg: radToDeg(alphaUmbraRad),
    alphaPenumbraDeg: radToDeg(alphaPenumbraRad),
    umbraLengthKm,
    umbraGapAtEarthSurfaceKm,
    umbraRadiusAtEarthSurfaceKm,
    penumbraRadiusAtEarthSurfaceKm,
    separationArcmin,
    externalContactArcmin,
    internalContactArcmin,
    magnitude,
    obscurationAreaFraction,
    chordLengthArcmin,
    nodeLatDeg: betaDeg,
    maxCentralNodeLatDeg,
    regime,
    limits,
  };
}
