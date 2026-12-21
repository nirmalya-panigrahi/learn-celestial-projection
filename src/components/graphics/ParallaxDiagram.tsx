import type { ParallaxSolution } from '../../math/parallax';
import { degToRad } from '../../math/vec3';

export function ParallaxDiagram({ solution }: { solution: ParallaxSolution }) {
  const { trueZenithDeg, apparentZenithDeg, parallaxRatio, elevationMeters, oblateEarthEnabled, verticalDeflectionDeg } = solution;

  // Cross-section geometry (exaggerated radial distances for visual clarity when r is small)
  const W = 440;
  const H = 360;
  const ox = 115; // Earth center X
  const oy = 278; // Earth center Y
  const Re = 78; // Earth radius px

  // Map parallaxRatio r in [0, 0.25] to visual body distance rhoPx
  const rhoPx = Math.max(Re * 2.1, Math.min(Re * 3.4, rToVisualRho(parallaxRatio, Re)));

  // Observer at top of Earth circle (local zenith straight up)
  const obsX = ox;
  const obsY = oy - Re - Math.min(18, (elevationMeters / 10000) * 18);

  // Target body at true zenith angle z from Earth center
  const zRad = degToRad(trueZenithDeg);
  const bodyX = ox + rhoPx * Math.sin(zRad);
  const bodyY = oy - rhoPx * Math.cos(zRad);

  // Apparent zenith ray from observer to body
  const appAngleRad = Math.atan2(bodyX - obsX, obsY - bodyY);
  const zenithTopY = 34;

  // Oblate Earth ellipse visual exaggeration when enabled
  const ellipRy = oblateEarthEnabled ? Re * 0.9 : Re;
  const ellipRx = oblateEarthEnabled ? Re * 1.07 : Re;

  // Horizon dip angle visual exaggeration
  const dipVisRad = Math.min(0.24, degToRad(solution.dipDeg * 2.4));

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900">Geocentric vs. topocentric ray geometry</div>
          <div className="text-[11px] text-slate-500">Vertical plane through Earth center O, observer S, and body M (not to scale)</div>
        </div>
      </div>

      <div className="bg-slate-50/40 flex items-center justify-center p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[460px] h-auto" role="img" aria-label="Diurnal parallax cross-section diagram">
          {/* Zenith vertical reference */}
          <line x1={ox} y1={oy} x2={obsX} y2={zenithTopY} stroke="#94A3B8" strokeWidth={1.1} strokeDasharray="4 3" />
          <text x={obsX - 6} y={zenithTopY + 10} textAnchor="end" fontSize={11} fontWeight={600} fill="#475569">
            Zenith (z = 0°)
          </text>

          {/* True horizontal through Earth center */}
          <line x1={18} y1={oy} x2={W - 18} y2={oy} stroke="#E2E8F0" strokeWidth={1} />

          {/* Observer geometric horizon */}
          <line x1={26} y1={obsY} x2={W - 22} y2={obsY} stroke="#94A3B8" strokeWidth={1.1} strokeDasharray="3 3" />
          <text x={32} y={obsY - 6} fontSize={10} fill="#64748B">
            Horizon (h = 0°)
          </text>

          {/* Dipped horizon ray when elevation > 0 */}
          {elevationMeters > 0 && (
            <>
              <line
                x1={obsX}
                y1={obsY}
                x2={obsX + 260 * Math.cos(dipVisRad)}
                y2={obsY + 260 * Math.sin(dipVisRad)}
                stroke="#0F766E"
                strokeWidth={1.4}
                strokeDasharray="5 3"
              />
              <text
                x={obsX + 185}
                y={obsY + 185 * Math.sin(dipVisRad) + 14}
                fontSize={10}
                fill="#0F766E"
                fontWeight={600}
              >
                Dip θ = {solution.dipDeg.toFixed(2)}°
              </text>
            </>
          )}

          {/* Oblate deflection reference normal */}
          {oblateEarthEnabled && Math.abs(verticalDeflectionDeg) > 0.01 && (
            <line
              x1={ox}
              y1={oy}
              x2={obsX + 24}
              y2={zenithTopY + 8}
              stroke="#4338CA"
              strokeWidth={1.2}
              strokeDasharray="2 2.5"
            />
          )}

          {/* Earth sphere / oblate ellipsoid */}
          <ellipse
            cx={ox}
            cy={oy}
            rx={ellipRx}
            ry={ellipRy}
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth={1.6}
          />
          <circle cx={ox} cy={oy} r={3.5} fill="#0F172A" />
          <text x={ox - 10} y={oy + 16} textAnchor="end" fontSize={11} fontWeight={600} fill="#0F172A">
            O (center)
          </text>

          {/* Geocentric ray OM (true z) */}
          <line x1={ox} y1={oy} x2={bodyX} y2={bodyY} stroke="#1D4ED8" strokeWidth={2} />
          {/* Topocentric ray SM (apparent z') */}
          <line x1={obsX} y1={obsY} x2={bodyX} y2={bodyY} stroke="#B91C1C" strokeWidth={2} />

          {/* Angle arc for true z */}
          <path
            d={arcPath(ox, oy, 30, 0, zRad)}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth={1.5}
          />
          <text
            x={ox + 38 * Math.sin(zRad / 2)}
            y={oy - 38 * Math.cos(zRad / 2)}
            fontSize={11}
            fontWeight={600}
            fill="#1D4ED8"
          >
            z
          </text>

          {/* Angle arc for apparent z' */}
          <path
            d={arcPath(obsX, obsY, 34, 0, appAngleRad)}
            fill="none"
            stroke="#B91C1C"
            strokeWidth={1.5}
          />
          <text
            x={obsX + 44 * Math.sin(appAngleRad / 2)}
            y={obsY - 44 * Math.cos(appAngleRad / 2)}
            fontSize={11}
            fontWeight={600}
            fill="#B91C1C"
          >
            z′
          </text>

          {/* Radius segment OS */}
          <line x1={ox} y1={oy} x2={obsX} y2={obsY} stroke="#0F172A" strokeWidth={1.8} />
          <text x={ox - 8} y={(oy + obsY) / 2 + 4} textAnchor="end" fontSize={10.5} fontFamily="IBM Plex Mono, monospace" fill="#0F172A">
            R<tspan dy="2.5" fontSize="8">obs</tspan>
          </text>

          {/* Observer S */}
          <circle cx={obsX} cy={obsY} r={4.5} fill="#0F766E" stroke="#FFFFFF" strokeWidth={1.5} />
          <text x={obsX - 10} y={obsY + 12} textAnchor="end" fontSize={11} fontWeight={600} fill="#0F766E">
            S
          </text>

          {/* Target Body M */}
          <circle cx={bodyX} cy={bodyY} r={6.5} fill="#F59E0B" stroke="#78350F" strokeWidth={1.5} />
          <text x={Math.min(W - 36, bodyX + 10)} y={Math.max(24, bodyY - 8)} fontSize={11.5} fontWeight={600} fill="#78350F">
            M (ρ)
          </text>

          {/* Summary label box inside corner */}
          <text x={W - 18} y={32} textAnchor="end" fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
            z  = {trueZenithDeg.toFixed(2)}°
          </text>
          <text x={W - 18} y={48} textAnchor="end" fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#B91C1C">
            z′ = {apparentZenithDeg.toFixed(2)}°
          </text>
          <text x={W - 18} y={64} textAnchor="end" fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#0F172A">
            p  = {solution.shiftExactDeg.toFixed(3)}°
          </text>
        </svg>
      </div>
    </div>
  );
}

function rToVisualRho(r: number, Re: number): number {
  if (r <= 0.001) return Re * 3.4;
  // Smooth mapping so changing R/rho visibly shrinks/expands the triangle
  const t = Math.min(1, r / 0.25);
  return Re * (3.35 - 1.2 * t);
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const x0 = cx + r * Math.sin(a0);
  const y0 = cy - r * Math.cos(a0);
  const x1 = cx + r * Math.sin(a1);
  const y1 = cy - r * Math.cos(a1);
  const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large},1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
}

/**
 * Plot exact shift vs small-angle approximation π₀ sin(z) across z in [0°, 90°].
 */
export function ParallaxErrorCurve({ parallaxRatio }: { parallaxRatio: number }) {
  const W = 440;
  const H = 200;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const r = Math.max(0.0001, parallaxRatio);
  const pi0Deg = (Math.asin(Math.min(0.25, r)) * 180) / Math.PI;
  const maxVal = Math.max(pi0Deg * 1.12, 0.2);

  const exactPts: string[] = [];
  const approxPts: string[] = [];
  for (let z = 0; z <= 90; z += 3) {
    const zRad = degToRad(z);
    const pExact = (Math.atan2(r * Math.sin(zRad), 1 - r * Math.cos(zRad)) * 180) / Math.PI;
    const pApprox = pi0Deg * Math.sin(zRad);
    const x = padL + (z / 90) * plotW;
    const yE = padT + plotH - (pExact / maxVal) * plotH;
    const yA = padT + plotH - (pApprox / maxVal) * plotH;
    exactPts.push(`${x.toFixed(1)},${yE.toFixed(1)}`);
    approxPts.push(`${x.toFixed(1)},${yA.toFixed(1)}`);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-100">
        <div className="text-xs font-semibold text-slate-900">Exact vs. small-angle shift p(z)</div>
        <div className="text-[11px] text-slate-500">Gap grows rapidly for large Rₒᵦₛ / ρ (Moon, asteroids, LEO)</div>
      </div>
      <div className="p-2 bg-slate-50/40">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Parallax shift exact versus approximation curve">
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#CBD5E1" />
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#CBD5E1" />

          <polyline fill="none" stroke="#1D4ED8" strokeWidth={2} points={exactPts.join(' ')} />
          <polyline fill="none" stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="5 3" points={approxPts.join(' ')} />

          <text x={padL} y={H - 8} fontSize={10} fill="#64748B" fontFamily="IBM Plex Mono, monospace">0°</text>
          <text x={padL + plotW / 2} y={H - 8} textAnchor="middle" fontSize={10} fill="#64748B" fontFamily="IBM Plex Mono, monospace">z = 45°</text>
          <text x={W - padR} y={H - 8} textAnchor="end" fontSize={10} fill="#64748B" fontFamily="IBM Plex Mono, monospace">90°</text>

          <text x={padL - 6} y={padT + 8} textAnchor="end" fontSize={9.5} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            {maxVal.toFixed(1)}°
          </text>
          <text x={padL - 6} y={padT + plotH} textAnchor="end" fontSize={9.5} fill="#64748B" fontFamily="IBM Plex Mono, monospace">
            0°
          </text>

          <g transform={`translate(${padL + 10}, ${padT + 10})`}>
            <line x1={0} y1={0} x2={16} y2={0} stroke="#1D4ED8" strokeWidth={2} />
            <text x={22} y={3} fontSize={10} fill="#1E293B">Exact tan(z′−z)</text>
            <line x1={120} y1={0} x2={136} y2={0} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="4 2.5" />
            <text x={142} y={3} fontSize={10} fill="#475569">π₀ sin z</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
