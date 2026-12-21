import { useMemo } from 'react';
import type { ProjectionMode, SphericalCoord, Vec3 } from '../../math/types';
import { circleOnSphere, degToRad, geodesicArc, sphericalToVec } from '../../math/vec3';
import { projectPoint, sampleTissotEllipse } from '../../math/projections';

export interface PlaneCurve {
  id: string;
  points: Vec3[];
  color: string;
  width?: number;
  dashed?: boolean;
}

export interface PlaneMarker {
  id: string;
  position: Vec3;
  label: string;
  color: string;
  radius?: number;
}

interface ProjectionPlane2DProps {
  title: string;
  subtitle?: string;
  center: SphericalCoord;
  mode: ProjectionMode;
  curves?: PlaneCurve[];
  markers?: PlaneMarker[];
  showTissot?: boolean;
  scaleLimit?: number; // coordinate radius shown on plane
  size?: number;
  highlightPoleMarker?: { x: number; y: number; color: string; label: string } | null;
  highlightGeomCenter?: { x: number; y: number; color: string; label: string } | null;
  connectChord?: [Vec3, Vec3] | null;
}

function buildProjectedPath(
  points: Vec3[],
  center: SphericalCoord,
  mode: ProjectionMode,
  cx: number,
  cy: number,
  unitPx: number,
  maxCoord: number,
): string {
  let d = '';
  let penDown = false;
  let prevX = 0;
  let prevY = 0;

  for (const pt of points) {
    const pp = projectPoint(pt, center, mode);
    if (!pp.valid || !Number.isFinite(pp.x) || !Number.isFinite(pp.y)) {
      penDown = false;
      continue;
    }
    if (Math.hypot(pp.x, pp.y) > maxCoord * 1.65) {
      penDown = false;
      continue;
    }
    const sx = cx + pp.x * unitPx;
    const sy = cy - pp.y * unitPx;
    if (penDown && Math.hypot(sx - prevX, sy - prevY) > unitPx * 1.4) {
      penDown = false;
    }
    d += penDown ? ` L${sx.toFixed(1)},${sy.toFixed(1)}` : ` M${sx.toFixed(1)},${sy.toFixed(1)}`;
    penDown = true;
    prevX = sx;
    prevY = sy;
  }
  return d.trim();
}

export function ProjectionPlane2D({
  title,
  subtitle,
  center,
  mode,
  curves = [],
  markers = [],
  showTissot = false,
  scaleLimit,
  size = 420,
  highlightPoleMarker,
  highlightGeomCenter,
  connectChord,
}: ProjectionPlane2DProps) {
  const cx = size / 2;
  const cy = size / 2;
  const maxCoord = scaleLimit ?? (mode === 'orthographic' ? 1.15 : mode === 'stereographic' ? 1.65 : 2.1);
  const unitPx = (size * 0.42) / maxCoord;

  const graticulePaths = useMemo(() => {
    const list: string[] = [];
    for (const lat of [-60, -30, 0, 30, 60]) {
      list.push(
        buildProjectedPath(
          circleOnSphere({ x: 0, y: 0, z: 1 }, degToRad(90 - lat), 96),
          center,
          mode,
          cx,
          cy,
          unitPx,
          maxCoord,
        ),
      );
    }
    for (let lon = 0; lon < 180; lon += 30) {
      const axis = sphericalToVec({ lonDeg: lon + 90, latDeg: 0 });
      list.push(
        buildProjectedPath(
          circleOnSphere(axis, Math.PI / 2, 96),
          center,
          mode,
          cx,
          cy,
          unitPx,
          maxCoord,
        ),
      );
    }
    return list.filter(Boolean);
  }, [center, mode, cx, cy, unitPx, maxCoord]);

  const tissotEllipses = useMemo(() => {
    if (!showTissot) return [];
    const samples: Vec3[] = [];
    for (const lat of [-30, 0, 30, 60]) {
      for (let lon = -60; lon <= 60; lon += 30) {
        samples.push(sphericalToVec({ lonDeg: center.lonDeg + lon, latDeg: lat }));
      }
    }
    return samples
      .map((sp, i) => {
        const { pts, centerPt } = sampleTissotEllipse(sp, center, mode, 5, 28);
        if (pts.length < 3 || Math.hypot(centerPt.x, centerPt.y) > maxCoord * 1.1) return null;
        const d =
          pts
            .map(
              (p, idx) =>
                `${idx === 0 ? 'M' : 'L'}${(cx + p.x * unitPx).toFixed(1)},${(cy - p.y * unitPx).toFixed(1)}`,
            )
            .join(' ') + ' Z';
        return { id: `tissot-${i}`, d, aniso: centerPt.kRad / Math.max(1e-4, centerPt.kTan) };
      })
      .filter((x): x is { id: string; d: string; aniso: number } => x !== null);
  }, [showTissot, center, mode, cx, cy, unitPx, maxCoord]);

  const referenceRings = useMemo(() => {
    if (mode === 'orthographic') {
      return [{ r: 1 * unitPx, label: 'θ = 90° limb' }];
    }
    if (mode === 'stereographic') {
      return [{ r: 1 * unitPx, label: 'ζ = 90° (r = 1)' }];
    }
    // Gnomonic tangent scale rings: tan(30°), tan(45°), tan(60°)
    return [
      { r: Math.tan(degToRad(30)) * unitPx, label: '30°' },
      { r: Math.tan(degToRad(45)) * unitPx, label: '45°' },
      { r: Math.tan(degToRad(60)) * unitPx, label: '60°' },
    ];
  }, [mode, unitPx]);

  const clipId = useMemo(
    () => `proj-clip-${title.replace(/[^a-z0-9]/gi, '').toLowerCase()}-${mode}`,
    [title, mode],
  );

  const chordLine = useMemo(() => {
    if (!connectChord) return null;
    const p1 = projectPoint(connectChord[0], center, mode);
    const p2 = projectPoint(connectChord[1], center, mode);
    if (!p1.valid || !p2.valid) return null;
    const arcPath = buildProjectedPath(
      geodesicArc(connectChord[0], connectChord[1], 40),
      center,
      mode,
      cx,
      cy,
      unitPx,
      maxCoord,
    );
    return {
      x1: cx + p1.x * unitPx,
      y1: cy - p1.y * unitPx,
      x2: cx + p2.x * unitPx,
      y2: cy - p2.y * unitPx,
      arcPath,
    };
  }, [connectChord, center, mode, cx, cy, unitPx, maxCoord]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 truncate">{title}</div>
          {subtitle && <div className="text-[11px] text-slate-500 truncate">{subtitle}</div>}
        </div>
        <span className="font-mono text-[11px] text-slate-500 shrink-0 capitalize">{mode}</span>
      </div>

      <div className="relative bg-slate-50/40 flex items-center justify-center">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[440px] aspect-square" role="img" aria-label={title}>
          <defs>
            <clipPath id={clipId}>
              <rect x={16} y={16} width={size - 32} height={size - 32} rx={8} />
            </clipPath>
          </defs>

          <rect x={16} y={16} width={size - 32} height={size - 32} rx={8} fill="#FFFFFF" stroke="#E2E8F0" />

          <g clipPath={`url(#${clipId})`}>
            {/* Axes */}
            <line x1={16} y1={cy} x2={size - 16} y2={cy} stroke="#F1F5F9" strokeWidth={1} />
            <line x1={cx} y1={16} x2={cx} y2={size - 16} stroke="#F1F5F9" strokeWidth={1} />

            {/* Graticule */}
            {graticulePaths.map((d, idx) => (
              <path key={`pg-${idx}`} d={d} fill="none" stroke="#CBD5E1" strokeWidth={0.85} />
            ))}

            {/* Reference angular rings */}
            {referenceRings.map((ring) => (
              <g key={ring.label}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={ring.r}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={cx + ring.r * 0.71 + 4}
                  y={cy - ring.r * 0.71 - 2}
                  fill="#64748B"
                  fontSize={9.5}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {ring.label}
                </text>
              </g>
            ))}

            {/* Tissot indicatrix field */}
            {tissotEllipses.map((t) => (
              <path
                key={t.id}
                d={t.d}
                fill={mode === 'stereographic' ? '#0F766E' : '#B45309'}
                fillOpacity={0.14}
                stroke={mode === 'stereographic' ? '#0F766E' : '#B45309'}
                strokeWidth={0.95}
              />
            ))}

            {/* Chord vs geodesic arc */}
            {chordLine && (
              <>
                <line
                  x1={chordLine.x1}
                  y1={chordLine.y1}
                  x2={chordLine.x2}
                  y2={chordLine.y2}
                  stroke="#94A3B8"
                  strokeWidth={1.4}
                  strokeDasharray="4 3"
                />
                {chordLine.arcPath && (
                  <path d={chordLine.arcPath} fill="none" stroke="#1D4ED8" strokeWidth={2.2} />
                )}
              </>
            )}

            {/* Custom curves */}
            {curves.map((c) => {
              const d = buildProjectedPath(c.points, center, mode, cx, cy, unitPx, maxCoord);
              if (!d) return null;
              return (
                <path
                  key={c.id}
                  d={d}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={c.width ?? 2}
                  strokeDasharray={c.dashed ? '5 3.5' : undefined}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Stereographic center vs pole drift vector */}
            {highlightPoleMarker && highlightGeomCenter && (
              <line
                x1={cx + highlightPoleMarker.x * unitPx}
                y1={cy - highlightPoleMarker.y * unitPx}
                x2={cx + highlightGeomCenter.x * unitPx}
                y2={cy - highlightGeomCenter.y * unitPx}
                stroke="#B91C1C"
                strokeWidth={1.6}
                strokeDasharray="3 2"
              />
            )}
            {highlightPoleMarker && (
              <g>
                <circle
                  cx={cx + highlightPoleMarker.x * unitPx}
                  cy={cy - highlightPoleMarker.y * unitPx}
                  r={4.2}
                  fill="#FFFFFF"
                  stroke={highlightPoleMarker.color}
                  strokeWidth={2}
                />
                <text
                  x={cx + highlightPoleMarker.x * unitPx + 7}
                  y={cy - highlightPoleMarker.y * unitPx - 6}
                  fontSize={10.5}
                  fontWeight={600}
                  fill={highlightPoleMarker.color}
                >
                  {highlightPoleMarker.label}
                </text>
              </g>
            )}
            {highlightGeomCenter && (
              <g>
                <circle
                  cx={cx + highlightGeomCenter.x * unitPx}
                  cy={cy - highlightGeomCenter.y * unitPx}
                  r={4.2}
                  fill={highlightGeomCenter.color}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
                <text
                  x={cx + highlightGeomCenter.x * unitPx + 7}
                  y={cy - highlightGeomCenter.y * unitPx + 12}
                  fontSize={10.5}
                  fontWeight={600}
                  fill={highlightGeomCenter.color}
                >
                  {highlightGeomCenter.label}
                </text>
              </g>
            )}

            {/* Center crosshair */}
            <circle cx={cx} cy={cy} r={2.4} fill="#475569" />

            {/* Projected markers */}
            {markers.map((m) => {
              const pp = projectPoint(m.position, center, mode);
              if (!pp.valid || !Number.isFinite(pp.x) || Math.hypot(pp.x, pp.y) > maxCoord * 1.12) {
                return null;
              }
              const sx = cx + pp.x * unitPx;
              const sy = cy - pp.y * unitPx;
              return (
                <g key={m.id}>
                  <circle cx={sx} cy={sy} r={m.radius ?? 4.6} fill={m.color} stroke="#FFFFFF" strokeWidth={1.6} />
                  <text
                    x={sx + 7}
                    y={sy + 4}
                    fill={m.color}
                    fontSize={11}
                    fontWeight={600}
                    style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3 }}
                  >
                    {m.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="px-4 py-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between gap-2">
        <span>
          {mode === 'stereographic'
            ? 'Conformal: circles stay circles, zero angular shear'
            : mode === 'gnomonic'
              ? 'Geodesic: great circles are straight lines, θ < 90°'
              : 'Orthographic: parallel view of visible hemisphere'}
        </span>
      </div>
    </div>
  );
}
