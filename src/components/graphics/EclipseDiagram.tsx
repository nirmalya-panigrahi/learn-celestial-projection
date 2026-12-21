import type { EclipseSolution } from '../../math/eclipse';

export function EclipseConeDiagram({ solution }: { solution: EclipseSolution }) {
  const W = 480;
  const H = 260;
  const cy = H / 2;

  const sunX = 46;
  const sunR = 54;
  const moonX = 250;
  const moonR = 16;

  // Map lunar distance to Earth position relative to umbra vertex
  // Umbra vertex converges mathematically behind Moon
  const vertexX = moonX + (moonR * (moonX - sunX)) / (sunR - moonR);
  // Shift Earth X smoothly across the vertex based on umbraGapAtEarthSurfaceKm
  const earthOffset = Math.max(-55, Math.min(70, -solution.umbraGapAtEarthSurfaceKm / 1200));
  const earthX = vertexX + earthOffset;
  const earthR = 32;

  // Penumbra rays cross between Sun and Moon edges
  const penSlope = (sunR + moonR) / (moonX - sunX);
  const penEndX = Math.min(W - 18, earthX + 42);
  const penEndHalf = moonR + penSlope * (penEndX - moonX);

  // Umbra rays converge to vertexX, then open as antumbra
  const umbSlope = (sunR - moonR) / (moonX - sunX);
  const antumbraEndHalf = Math.max(0, umbSlope * (penEndX - vertexX));

  // Shift Earth vertically with node latitude beta (exaggerated for visual feedback)
  const earthShiftY = -Math.max(-68, Math.min(68, solution.nodeLatDeg * 48));

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100">
        <div className="text-xs font-semibold text-slate-900">Shadow-cone frustum (exaggerated geometry)</div>
        <div className="text-[11px] text-slate-500">Converging umbra cone, antumbra extension, and diverging penumbra envelope</div>
      </div>

      <div className="bg-slate-950 flex items-center justify-center p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Solar eclipse umbra and penumbra shadow cones">
          {/* Penumbra envelope */}
          <polygon
            points={`${moonX},${cy - moonR} ${penEndX},${cy - penEndHalf} ${penEndX},${cy + penEndHalf} ${moonX},${cy + moonR}`}
            fill="#64748B"
            fillOpacity={0.28}
          />
          {/* Umbra dark cone */}
          <polygon
            points={`${moonX},${cy - moonR} ${vertexX},${cy} ${moonX},${cy + moonR}`}
            fill="#020617"
            stroke="#94A3B8"
            strokeWidth={0.8}
            strokeOpacity={0.6}
          />
          {/* Antumbra cone beyond vertex */}
          <polygon
            points={`${vertexX},${cy} ${penEndX},${cy - antumbraEndHalf} ${penEndX},${cy + antumbraEndHalf}`}
            fill="#F59E0B"
            fillOpacity={0.18}
            stroke="#F59E0B"
            strokeWidth={0.9}
            strokeDasharray="3 2.5"
          />

          {/* Tangent construction rays */}
          <line x1={sunX} y1={cy - sunR} x2={vertexX} y2={cy} stroke="#FDE68A" strokeWidth={0.8} opacity={0.55} />
          <line x1={sunX} y1={cy + sunR} x2={vertexX} y2={cy} stroke="#FDE68A" strokeWidth={0.8} opacity={0.55} />
          <line x1={sunX} y1={cy + sunR} x2={penEndX} y2={cy - penEndHalf} stroke="#94A3B8" strokeWidth={0.7} strokeDasharray="3 3" opacity={0.55} />
          <line x1={sunX} y1={cy - sunR} x2={penEndX} y2={cy + penEndHalf} stroke="#94A3B8" strokeWidth={0.7} strokeDasharray="3 3" opacity={0.55} />

          {/* Fundamental axis */}
          <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="#334155" strokeWidth={0.8} strokeDasharray="4 4" />

          {/* Sun */}
          <circle cx={sunX} cy={cy} r={sunR} fill="#F59E0B" stroke="#FDE68A" strokeWidth={1.5} />
          <text x={sunX} y={cy + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill="#451A03">Sun</text>

          {/* Moon */}
          <circle cx={moonX} cy={cy} r={moonR} fill="#CBD5E1" stroke="#FFFFFF" strokeWidth={1.2} />
          <text x={moonX} y={cy - moonR - 8} textAnchor="middle" fontSize={10.5} fill="#E2E8F0">Moon</text>

          {/* Umbra vertex marker */}
          <circle cx={vertexX} cy={cy} r={2.8} fill="#F59E0B" />
          <text x={vertexX} y={cy + 18} textAnchor="middle" fontSize={9.5} fill="#FCD34D" fontFamily="IBM Plex Mono, monospace">
            L<tspan dy="2" fontSize="7.5">u</tspan>
          </text>

          {/* Earth */}
          <circle cx={earthX} cy={cy + earthShiftY} r={earthR} fill="#0284C7" stroke="#BAE6FD" strokeWidth={1.4} />
          <text x={earthX + earthR + 7} y={cy + earthShiftY + 4} fontSize={10.5} fill="#BAE6FD" fontWeight={600}>
            Earth
          </text>

          {/* Annotations */}
          <text x={penEndX - 6} y={cy - penEndHalf + 14} textAnchor="end" fontSize={10} fill="#CBD5E1">Penumbra</text>
          <text x={vertexX - 24} y={cy + 4} textAnchor="middle" fontSize={9.5} fill="#E2E8F0">Umbra</text>
          <text x={penEndX - 4} y={cy + 3} textAnchor="end" fontSize={9} fill="#FCD34D">Antumbra</text>
        </svg>
      </div>
    </div>
  );
}

export function BesselianDiskPlane({ solution }: { solution: EclipseSolution }) {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const pxPerArcmin = 3.2;

  const rSun = solution.sunAngularRadiusArcmin * pxPerArcmin;
  const rMoon = solution.moonEffectiveAngularRadiusArcmin * pxPerArcmin;
  const sepPx = solution.separationArcmin * pxPerArcmin;
  const rExt = solution.externalContactArcmin * pxPerArcmin;
  const rInt = solution.internalContactArcmin * pxPerArcmin;

  const moonCy = cy - sepPx;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900">Besselian fundamental plane</div>
          <div className="text-[11px] text-slate-500">Disk overlap & tangent contact circles (arcminutes)</div>
        </div>
        <span className="font-mono text-[11px] text-slate-600 capitalize">
          {solution.regime.replace('_', ' ')}
        </span>
      </div>

      <div className="bg-slate-50/40 flex items-center justify-center p-2">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[360px] aspect-square" role="img" aria-label="Besselian plane solar and lunar disk overlap">
          {/* Fundamental axes */}
          <line x1={18} y1={cy} x2={size - 18} y2={cy} stroke="#E2E8F0" />
          <line x1={cx} y1={18} x2={cx} y2={size - 18} stroke="#E2E8F0" />

          {/* External contact circle r1 + r2 */}
          <circle cx={cx} cy={cy} r={rExt} fill="none" stroke="#94A3B8" strokeWidth={1} strokeDasharray="4 3" />
          <text x={cx + rExt * 0.72 + 4} y={cy - rExt * 0.72} fontSize={9.5} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            r₁+r₂
          </text>

          {/* Internal contact circle |r1 - r2| */}
          {rInt > 1.5 && (
            <circle cx={cx} cy={cy} r={rInt} fill="none" stroke="#B91C1C" strokeWidth={1} strokeDasharray="2.5 2.5" />
          )}

          {/* Solar disk */}
          <circle cx={cx} cy={cy} r={rSun} fill="#FCD34D" fillOpacity={0.85} stroke="#B45309" strokeWidth={1.6} />

          {/* Lunar disk */}
          <circle cx={cx} cy={moonCy} r={rMoon} fill="#0F172A" fillOpacity={0.88} stroke="#CBD5E1" strokeWidth={1.3} />

          {/* Separation line */}
          {sepPx > 2 && (
            <line x1={cx} y1={cy} x2={cx} y2={moonCy} stroke="#FFFFFF" strokeWidth={1.4} strokeDasharray="2.5 2" />
          )}

          <text x={cx} y={size - 14} textAnchor="middle" fontSize={10.5} fontFamily="IBM Plex Mono, monospace" fill="#475569">
            Δ = {solution.separationArcmin.toFixed(1)}′ · Mag = {solution.magnitude.toFixed(3)} · Obsc = {(solution.obscurationAreaFraction * 100).toFixed(1)}%
          </text>
        </svg>
      </div>
    </div>
  );
}
