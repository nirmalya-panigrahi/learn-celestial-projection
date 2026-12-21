import { useCallback, useMemo, useRef, useState, type PointerEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Vec3 } from '../../math/types';
import { circleOnSphere, degToRad, geodesicArc, rotateX, rotateZ, sphericalToVec } from '../../math/vec3';

export interface SphereCurve {
  id: string;
  points: Vec3[];
  color: string;
  width?: number;
  dashedBack?: boolean;
  alwaysDashed?: boolean;
  opacity?: number;
}

export interface SpherePolygon {
  id: string;
  vertices: Vec3[];
  fill: string;
  opacity?: number;
  stroke?: string;
}

export interface SphereMarker {
  id: string;
  position: Vec3;
  label: string;
  color: string;
  radius?: number;
  showBack?: boolean;
}

export interface SphereArcLabel {
  id: string;
  from: Vec3;
  to: Vec3;
  label: string;
  color: string;
}

interface CelestialSphere3DProps {
  title: string;
  subtitle?: string;
  curves?: SphereCurve[];
  polygons?: SpherePolygon[];
  markers?: SphereMarker[];
  arcLabels?: SphereArcLabel[];
  initialYawDeg?: number;
  initialPitchDeg?: number;
  showGraticule?: boolean;
  radiusPx?: number;
  size?: number;
  legend?: Array<{ label: string; color: string }>;
}

function cameraProject(
  p: Vec3,
  yawRad: number,
  pitchRad: number,
  cx: number,
  cy: number,
  R: number,
): { sx: number; sy: number; depth: number } {
  // Rotate world around Z (yaw), then around X (pitch) so +Z tilts toward viewer
  const rz = rotateZ(p, -yawRad);
  const rx = rotateX(rz, pitchRad);
  return {
    sx: cx + rx.x * R,
    sy: cy - rx.z * R,
    depth: -rx.y, // +depth faces viewer
  };
}

function buildSegmentedPaths(
  points: Vec3[],
  yawRad: number,
  pitchRad: number,
  cx: number,
  cy: number,
  R: number,
): { front: string; back: string } {
  let front = '';
  let back = '';
  let prevFront: boolean | null = null;
  let prevPt: { sx: number; sy: number } | null = null;

  for (let i = 0; i < points.length; i++) {
    const pr = cameraProject(points[i], yawRad, pitchRad, cx, cy, R);
    const isFront = pr.depth >= 0;
    const cmd =
      prevPt === null || prevFront !== isFront
        ? `${prevPt !== null ? `M${prevPt.sx.toFixed(1)},${prevPt.sy.toFixed(1)} L` : 'M'}${pr.sx.toFixed(1)},${pr.sy.toFixed(1)}`
        : ` L${pr.sx.toFixed(1)},${pr.sy.toFixed(1)}`;
    if (isFront) {
      front += ` ${cmd}`;
    } else {
      back += ` ${cmd}`;
    }
    prevFront = isFront;
    prevPt = { sx: pr.sx, sy: pr.sy };
  }
  return { front: front.trim(), back: back.trim() };
}

export function CelestialSphere3D({
  title,
  subtitle,
  curves = [],
  polygons = [],
  markers = [],
  arcLabels = [],
  initialYawDeg = 32,
  initialPitchDeg = 22,
  showGraticule = true,
  size = 420,
  legend = [],
}: CelestialSphere3DProps) {
  const [yawDeg, setYawDeg] = useState(initialYawDeg);
  const [pitchDeg, setPitchDeg] = useState(initialPitchDeg);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.39;

  const yawRad = degToRad(yawDeg);
  const pitchRad = degToRad(pitchDeg);

  const handlePointerDown = useCallback(
    (e: PointerEvent<SVGSVGElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { x: e.clientX, y: e.clientY, yaw: yawDeg, pitch: pitchDeg };
    },
    [yawDeg, pitchDeg],
  );

  const handlePointerMove = useCallback((e: PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    setYawDeg(d.yaw - dx * 0.55);
    setPitchDeg(Math.max(-85, Math.min(85, d.pitch + dy * 0.45)));
  }, []);

  const handlePointerUp = useCallback((e: PointerEvent<SVGSVGElement>) => {
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }, []);

  const graticuleCurves = useMemo(() => {
    if (!showGraticule) return [];
    const list: Vec3[][] = [];
    // Latitude parallels every 30 deg
    for (const lat of [-60, -30, 0, 30, 60]) {
      list.push(circleOnSphere({ x: 0, y: 0, z: 1 }, degToRad(90 - lat), 72));
    }
    // Longitude meridians every 45 deg
    for (let lon = 0; lon < 180; lon += 45) {
      const axis = sphericalToVec({ lonDeg: lon + 90, latDeg: 0 });
      list.push(circleOnSphere(axis, Math.PI / 2, 72));
    }
    return list;
  }, [showGraticule]);

  const renderedPolygons = useMemo(() => {
    return polygons.map((poly) => {
      const [a, b, c] = poly.vertices;
      if (!a || !b || !c) return null;
      const edgeAB = geodesicArc(a, b, 20);
      const edgeBC = geodesicArc(b, c, 20);
      const edgeCA = geodesicArc(c, a, 20);
      const loop = [...edgeAB, ...edgeBC.slice(1), ...edgeCA.slice(1)];
      const pts = loop.map((p) => cameraProject(p, yawRad, pitchRad, cx, cy, R));
      const d = pts
        .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.sx.toFixed(1)},${pt.sy.toFixed(1)}`)
        .join(' ') + ' Z';
      return { id: poly.id, d, fill: poly.fill, opacity: poly.opacity ?? 0.16, stroke: poly.stroke };
    });
  }, [polygons, yawRad, pitchRad, cx, cy, R]);

  const gradId = useMemo(
    () => `sphere-shade-${title.replace(/[^a-z0-9]/gi, '').toLowerCase()}`,
    [title],
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 truncate">{title}</div>
          {subtitle && <div className="text-[11px] text-slate-500 truncate">{subtitle}</div>}
        </div>
        <button
          type="button"
          onClick={() => {
            setYawDeg(initialYawDeg);
            setPitchDeg(initialPitchDeg);
          }}
          title="Reset camera angle"
          aria-label="Reset camera angle"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>View</span>
        </button>
      </div>

      <div className="relative bg-slate-50/40 flex items-center justify-center select-none">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[440px] aspect-square cursor-grab active:cursor-grabbing touch-none"
          role="img"
          aria-label={title}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <radialGradient id={gradId} cx="38%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </radialGradient>
          </defs>

          {/* Unit sphere shading */}
          <circle
            cx={cx}
            cy={cy}
            r={R}
            fill={`url(#${gradId})`}
            stroke="#94A3B8"
            strokeWidth={1.2}
          />

          {/* Graticule */}
          {graticuleCurves.map((pts, idx) => {
            const { front, back } = buildSegmentedPaths(pts, yawRad, pitchRad, cx, cy, R);
            return (
              <g key={`grat-${idx}`}>
                {back && (
                  <path d={back} fill="none" stroke="#CBD5E1" strokeWidth={0.65} strokeDasharray="2 3" opacity={0.55} />
                )}
                {front && (
                  <path d={front} fill="none" stroke="#CBD5E1" strokeWidth={0.8} opacity={0.8} />
                )}
              </g>
            );
          })}

          {/* Shaded spherical polygons */}
          {renderedPolygons.map(
            (p) =>
              p && (
                <path
                  key={p.id}
                  d={p.d}
                  fill={p.fill}
                  fillOpacity={p.opacity}
                  stroke={p.stroke || 'none'}
                  strokeWidth={p.stroke ? 0.8 : 0}
                />
              ),
          )}

          {/* Custom back-hemisphere curves */}
          {curves.map((c) => {
            const { back } = buildSegmentedPaths(c.points, yawRad, pitchRad, cx, cy, R);
            if (!back) return null;
            return (
              <path
                key={`${c.id}-back`}
                d={back}
                fill="none"
                stroke={c.color}
                strokeWidth={(c.width ?? 1.8) * 0.85}
                strokeDasharray={c.dashedBack === false ? undefined : '4 3.5'}
                opacity={(c.opacity ?? 1) * 0.38}
                strokeLinecap="round"
              />
            );
          })}

          {/* Custom front-hemisphere curves */}
          {curves.map((c) => {
            const { front } = buildSegmentedPaths(c.points, yawRad, pitchRad, cx, cy, R);
            if (!front) return null;
            return (
              <path
                key={`${c.id}-front`}
                d={front}
                fill="none"
                stroke={c.color}
                strokeWidth={c.width ?? 1.8}
                strokeDasharray={c.alwaysDashed ? '5 3.5' : undefined}
                opacity={c.opacity ?? 1}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Arc midpoint labels */}
          {arcLabels.map((al) => {
            const mid = geodesicArc(al.from, al.to, 2)[1];
            const pr = cameraProject(mid, yawRad, pitchRad, cx, cy, R);
            if (pr.depth < -0.15) return null;
            return (
              <text
                key={al.id}
                x={pr.sx}
                y={pr.sy - 6}
                textAnchor="middle"
                fill={al.color}
                fontSize={11}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={600}
                opacity={pr.depth >= 0 ? 1 : 0.45}
                style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3 }}
              >
                {al.label}
              </text>
            );
          })}

          {/* Markers */}
          {markers.map((m) => {
            const pr = cameraProject(m.position, yawRad, pitchRad, cx, cy, R);
            const front = pr.depth >= 0;
            if (!front && m.showBack === false) return null;
            return (
              <g key={m.id} opacity={front ? 1 : 0.42}>
                <circle
                  cx={pr.sx}
                  cy={pr.sy}
                  r={m.radius ?? 4.8}
                  fill={front ? m.color : '#FFFFFF'}
                  stroke={front ? '#FFFFFF' : m.color}
                  strokeWidth={1.8}
                />
                {m.label && (
                  <text
                    x={pr.sx + 8}
                    y={pr.sy + 4}
                    fill={m.color}
                    fontSize={11.5}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight={600}
                    style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 3 }}
                  >
                    {m.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute bottom-2 right-3 text-[10.5px] text-slate-400">
          Drag to orbit
        </div>
      </div>

      {legend.length > 0 && (
        <div className="px-4 py-2.5 border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-3 h-0.5 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
