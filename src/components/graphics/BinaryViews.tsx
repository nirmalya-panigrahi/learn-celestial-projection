import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Pause, Play } from 'lucide-react';
import type { BinaryObservables } from '../../math/binaryEngine';
import { useBinaryState } from '../../context/BinaryStateContext';
import { MathProse } from '../MathText';

const PHASE_MIN = -0.15;
const PHASE_MAX = 0.85;
const PHASE_SPAN = PHASE_MAX - PHASE_MIN;

function wrapDisplayPhase(p: number): number {
  let w = p % 1;
  if (w < 0) w += 1;
  return w >= PHASE_MAX ? w - 1 : w;
}

export function BinaryOrbitViewport({ observables }: { observables: BinaryObservables }) {
  const { state, observables: obs } = { state: observables.state, observables };
  const [viewMode, setViewMode] = useState<'sky' | 'true'>('sky');
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const scalePx = 86;

  // Map orbit points to either sky-plane projection (X, Y, Z) or true orbital plane (r cos nu, r sin nu)
  const mapPoint = (pt: { xSky: number; ySky: number; zLos: number; rOverA: number; nuRad: number }) => {
    if (viewMode === 'sky') {
      return { sx: cx + pt.xSky * scalePx, sy: cy - pt.ySky * scalePx, z: pt.zLos };
    }
    return {
      sx: cx + pt.rOverA * Math.cos(pt.nuRad) * scalePx * 0.88,
      sy: cy - pt.rOverA * Math.sin(pt.nuRad) * scalePx * 0.88,
      z: 0,
    };
  };

  const { frontPath, backPath } = useMemo(() => {
    let front = '';
    let back = '';
    let prevFront: boolean | null = null;
    let prevPt: { sx: number; sy: number } | null = null;
    for (const s of obs.samples) {
      const p = mapPoint(s);
      const isFront = viewMode === 'true' || p.z <= 0;
      const cmd =
        prevPt === null || prevFront !== isFront
          ? `${prevPt !== null ? `M${prevPt.sx.toFixed(1)},${prevPt.sy.toFixed(1)} L` : 'M'}${p.sx.toFixed(1)},${p.sy.toFixed(1)}`
          : ` L${p.sx.toFixed(1)},${p.sy.toFixed(1)}`;
      if (isFront) front += ` ${cmd}`;
      else back += ` ${cmd}`;
      prevFront = isFront;
      prevPt = { sx: p.sx, sy: p.sy };
    }
    return { frontPath: front.trim(), backPath: back.trim() };
  }, [obs.samples, viewMode]);

  const cur = mapPoint(obs.current);
  const r1Px = state.r1OverA * scalePx * (viewMode === 'sky' ? 1 : 0.88);
  const r2Px = state.r2OverA * scalePx * (viewMode === 'sky' ? 1 : 0.88);
  const star2InFront = viewMode === 'true' || obs.current.zLos <= 0;

  const peri =
    viewMode === 'sky'
      ? { sx: cx + obs.periastron.xSky * scalePx, sy: cy - obs.periastron.ySky * scalePx }
      : { sx: cx + (1 - state.e) * scalePx * 0.88, sy: cy };
  const apa =
    viewMode === 'sky'
      ? { sx: cx + obs.apastron.xSky * scalePx, sy: cy - obs.apastron.ySky * scalePx }
      : { sx: cx - (1 + state.e) * scalePx * 0.88, sy: cy };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 truncate">
            {viewMode === 'sky' ? 'Sky-plane projection' : 'True orbital plane'}
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            {viewMode === 'sky' ? 'Solid = front (Z < 0), dashed = behind' : 'Face-on view with periastron P'}
          </div>
        </div>
        <div className="inline-flex rounded-md bg-slate-100 p-0.5 gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('sky')}
            className={`px-2 py-1 text-[10.5px] font-medium rounded cursor-pointer ${
              viewMode === 'sky' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Sky
          </button>
          <button
            type="button"
            onClick={() => setViewMode('true')}
            className={`px-2 py-1 text-[10.5px] font-medium rounded cursor-pointer ${
              viewMode === 'true' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            True
          </button>
        </div>
      </div>

      <div className="bg-slate-50/40 flex items-center justify-center p-2 flex-1">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[360px] aspect-square" role="img" aria-label="Binary relative orbit viewport">
          <line x1={18} y1={cy} x2={size - 18} y2={cy} stroke="#E2E8F0" strokeWidth={1} />
          <line x1={cx} y1={18} x2={cx} y2={size - 18} stroke="#E2E8F0" strokeWidth={1} />

          {/* Behind-plane dashed orbit */}
          {backPath && (
            <path d={backPath} fill="none" stroke="#94A3B8" strokeWidth={1.3} strokeDasharray="4 3" />
          )}
          {/* Front-plane solid orbit */}
          {frontPath && (
            <path d={frontPath} fill="none" stroke="#1D4ED8" strokeWidth={1.7} />
          )}

          {/* Periastron & Apastron markers */}
          <circle cx={peri.sx} cy={peri.sy} r={3} fill="#B91C1C" />
          <text x={peri.sx + 5} y={peri.sy - 5} fontSize={9.5} fontWeight={600} fill="#B91C1C">P</text>
          <circle cx={apa.sx} cy={apa.sy} r={3} fill="#475569" />
          <text x={apa.sx + 5} y={apa.sy - 5} fontSize={9.5} fontWeight={600} fill="#475569">A</text>

          {/* Separation chord at active phase */}
          <line x1={cx} y1={cy} x2={cur.sx} y2={cur.sy} stroke="#64748B" strokeWidth={1} strokeDasharray="2.5 2.5" />

          {/* Render stars in exact z-depth order for real transit/occultation occlusion */}
          {!star2InFront && (
            <circle cx={cur.sx} cy={cur.sy} r={Math.max(4, r2Px)} fill="#F59E0B" stroke="#78350F" strokeWidth={1.2} />
          )}
          <circle cx={cx} cy={cy} r={Math.max(6, r1Px)} fill="#3B82F6" fillOpacity={0.92} stroke="#1E3A8A" strokeWidth={1.3} />
          {star2InFront && (
            <circle cx={cur.sx} cy={cur.sy} r={Math.max(4, r2Px)} fill="#F59E0B" stroke="#78350F" strokeWidth={1.2} />
          )}

          <text x={14} y={size - 12} fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#475569">
            φ = {state.activePhase.toFixed(3)} · d/a = {obs.current.projSepOverA.toFixed(3)}
          </text>
        </svg>
      </div>
    </div>
  );
}

export function BinaryLightCurve({
  observables,
  onScrubPhase,
}: {
  observables: BinaryObservables;
  onScrubPhase?: (phase: number) => void;
}) {
  const W = 420;
  const H = 220;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { minF, ldPts, uniPts } = useMemo(() => {
    const sorted = observables.samples
      .map((s) => ({ dp: wrapDisplayPhase(s.phase), ld: s.fluxLD, uni: s.fluxUniform }))
      .sort((a, b) => a.dp - b.dp);
    const minFlux = Math.min(...sorted.map((s) => Math.min(s.ld, s.uni)), 0.92);
    const floor = Math.max(0, minFlux - 0.04);
    const xOf = (dp: number) => padL + ((dp - PHASE_MIN) / PHASE_SPAN) * plotW;
    const yOf = (f: number) => padT + ((1.02 - f) / (1.02 - floor)) * plotH;
    return {
      minF: floor,
      ldPts: sorted.map((s) => `${xOf(s.dp).toFixed(1)},${yOf(s.ld).toFixed(1)}`).join(' '),
      uniPts: sorted.map((s) => `${xOf(s.dp).toFixed(1)},${yOf(s.uni).toFixed(1)}`).join(' '),
    };
  }, [observables.samples]);

  const xOf = (dp: number) => padL + ((dp - PHASE_MIN) / PHASE_SPAN) * plotW;
  const yOf = (f: number) => padT + ((1.02 - f) / (1.02 - minF)) * plotH;
  const secDp = wrapDisplayPhase(observables.phaseSec);
  const curDp = wrapDisplayPhase(observables.state.activePhase);

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (!onScrubPhase) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const dp = PHASE_MIN + ((x - padL) / plotW) * PHASE_SPAN;
    if (dp >= PHASE_MIN && dp <= PHASE_MAX) {
      onScrubPhase(((dp % 1) + 1) % 1);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900">Normalized flux light curve</div>
          <div className="text-[11px] text-slate-500">Solid = limb-darkened · dashed = uniform disk</div>
        </div>
        <span className="font-mono text-[10.5px] text-slate-500 whitespace-nowrap">
          <MathProse text={`$\\phi_{\\mathrm{sec}} = ${observables.phaseSec.toFixed(3)}$`} />
        </span>
      </div>
      <div className="bg-slate-50/40 p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair"
          role="img"
          aria-label="Binary star normalized flux light curve"
          onClick={handleClick}
        >
          {/* Baseline F = 1.0 */}
          <line x1={padL} y1={yOf(1)} x2={W - padR} y2={yOf(1)} stroke="#E2E8F0" strokeWidth={1} />
          {/* Primary conjunction line phi = 0 */}
          <line x1={xOf(0)} y1={padT} x2={xOf(0)} y2={padT + plotH} stroke="#CBD5E1" strokeDasharray="3 3" />
          {/* Circular phi = 0.5 reference */}
          <line x1={xOf(0.5)} y1={padT} x2={xOf(0.5)} y2={padT + plotH} stroke="#94A3B8" strokeDasharray="2 3" opacity={0.6} />
          {/* Actual eccentric secondary */}
          <line x1={xOf(secDp)} y1={padT} x2={xOf(secDp)} y2={padT + plotH} stroke="#B45309" strokeDasharray="4 2.5" opacity={0.75} />

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#94A3B8" />
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#94A3B8" />

          {/* Uniform disk comparison */}
          <polyline fill="none" stroke="#94A3B8" strokeWidth={1.3} strokeDasharray="4 3" points={uniPts} />
          {/* Limb-darkened curve */}
          <polyline fill="none" stroke="#1D4ED8" strokeWidth={2} points={ldPts} />

          {/* Active phase cursor */}
          <circle cx={xOf(curDp)} cy={yOf(observables.current.fluxLD)} r={4} fill="#B91C1C" stroke="#FFFFFF" strokeWidth={1.4} />

          {/* Ticks */}
          {[0, 0.25, 0.5, 0.75].map((t) => (
            <text key={t} x={xOf(t)} y={H - 9} textAnchor="middle" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
              {t.toFixed(2)}
            </text>
          ))}
          <text x={padL - 6} y={yOf(1) + 3} textAnchor="end" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#64748B">1.00</text>
          <text x={padL - 6} y={padT + plotH} textAnchor="end" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#64748B">{minF.toFixed(2)}</text>
        </svg>
      </div>
    </div>
  );
}

export function BinaryRVCurve({
  observables,
  onScrubPhase,
}: {
  observables: BinaryObservables;
  onScrubPhase?: (phase: number) => void;
}) {
  const W = 420;
  const H = 220;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { minV, maxV, v1Pts, v2Pts } = useMemo(() => {
    const sorted = observables.samples
      .map((s) => ({ dp: wrapDisplayPhase(s.phase), v1: s.vr1Kms, v2: s.vr2Kms }))
      .sort((a, b) => a.dp - b.dp);
    const allV = sorted.flatMap((s) => [s.v1, s.v2]);
    const g = observables.state.gammaKms;
    const span = Math.max(20, Math.max(...allV.map((v) => Math.abs(v - g))) * 1.18);
    const lo = g - span;
    const hi = g + span;
    const xOf = (dp: number) => padL + ((dp - PHASE_MIN) / PHASE_SPAN) * plotW;
    const yOf = (v: number) => padT + ((hi - v) / (hi - lo)) * plotH;
    return {
      minV: lo,
      maxV: hi,
      v1Pts: sorted.map((s) => `${xOf(s.dp).toFixed(1)},${yOf(s.v1).toFixed(1)}`).join(' '),
      v2Pts: sorted.map((s) => `${xOf(s.dp).toFixed(1)},${yOf(s.v2).toFixed(1)}`).join(' '),
    };
  }, [observables.samples, observables.state.gammaKms]);

  const xOf = (dp: number) => padL + ((dp - PHASE_MIN) / PHASE_SPAN) * plotW;
  const yOf = (v: number) => padT + ((maxV - v) / (maxV - minV)) * plotH;
  const secDp = wrapDisplayPhase(observables.phaseSec);
  const curDp = wrapDisplayPhase(observables.state.activePhase);

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (!onScrubPhase) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const dp = PHASE_MIN + ((x - padL) / plotW) * PHASE_SPAN;
    if (dp >= PHASE_MIN && dp <= PHASE_MAX) {
      onScrubPhase(((dp % 1) + 1) % 1);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900">Radial velocity curves</div>
          <div className="text-[11px] text-slate-500">Blue = primary (v₁) · amber = secondary (v₂)</div>
        </div>
        <span className="font-mono text-[10.5px] text-slate-500 whitespace-nowrap">
          K₁={observables.k1Kms.toFixed(0)} · K₂={observables.k2Kms.toFixed(0)} km/s
        </span>
      </div>
      <div className="bg-slate-50/40 p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto cursor-crosshair"
          role="img"
          aria-label="Binary radial velocity curves"
          onClick={handleClick}
        >
          {/* Systemic velocity gamma */}
          <line x1={padL} y1={yOf(observables.state.gammaKms)} x2={W - padR} y2={yOf(observables.state.gammaKms)} stroke="#64748B" strokeDasharray="3 3" />
          {/* Conjunction vertical alignment lines */}
          <line x1={xOf(0)} y1={padT} x2={xOf(0)} y2={padT + plotH} stroke="#CBD5E1" strokeDasharray="3 3" />
          <line x1={xOf(secDp)} y1={padT} x2={xOf(secDp)} y2={padT + plotH} stroke="#B45309" strokeDasharray="4 2.5" opacity={0.7} />

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#94A3B8" />
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#94A3B8" />

          {/* v1 and v2 curves */}
          <polyline fill="none" stroke="#1D4ED8" strokeWidth={2} points={v1Pts} />
          <polyline fill="none" stroke="#D97706" strokeWidth={1.8} points={v2Pts} />

          {/* Active phase markers */}
          <circle cx={xOf(curDp)} cy={yOf(observables.current.vr1Kms)} r={3.8} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={1.3} />
          <circle cx={xOf(curDp)} cy={yOf(observables.current.vr2Kms)} r={3.8} fill="#D97706" stroke="#FFFFFF" strokeWidth={1.3} />

          {[0, 0.25, 0.5, 0.75].map((t) => (
            <text key={t} x={xOf(t)} y={H - 9} textAnchor="middle" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
              {t.toFixed(2)}
            </text>
          ))}
          <text x={padL - 6} y={padT + 8} textAnchor="end" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#64748B">{maxV.toFixed(0)}</text>
          <text x={padL - 6} y={yOf(observables.state.gammaKms) + 3} textAnchor="end" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#475569">γ</text>
          <text x={padL - 6} y={padT + plotH} textAnchor="end" fontSize={9.5} fontFamily="IBM Plex Mono, monospace" fill="#64748B">{minV.toFixed(0)}</text>
        </svg>
      </div>
    </div>
  );
}

/**
 * Synchronized 3-panel layout (Orbit + Light Curve + RV Curve) with phase scrubber & Play/Pause.
 */
export function BinarySynchronizedPanels() {
  const { state, observables, updateState } = useBinaryState();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      updateState({ activePhase: (state.activePhase + dt * 0.14) % 1 });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, state.activePhase, updateState]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BinaryOrbitViewport observables={observables} />
        <div className="space-y-4">
          <BinaryLightCurve
            observables={observables}
            onScrubPhase={(activePhase) => updateState({ activePhase })}
          />
          <BinaryRVCurve
            observables={observables}
            onScrubPhase={(activePhase) => updateState({ activePhase })}
          />
        </div>
      </div>

      {/* Clean phase playback strip */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex items-center gap-4">
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[34px] cursor-pointer"
        >
          {playing ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{playing ? 'Pause' : 'Animate'}</span>
        </button>
        <div className="flex-1 flex items-center gap-3 min-w-0">
          <label htmlFor="binary-phase-scrub" className="text-xs font-medium text-slate-600 whitespace-nowrap">
            Orbital phase <MathProse text="$\phi$" />
          </label>
          <input
            id="binary-phase-scrub"
            type="range"
            min={0}
            max={0.999}
            step={0.002}
            value={state.activePhase}
            onChange={(e) => {
              setPlaying(false);
              updateState({ activePhase: parseFloat(e.target.value) });
            }}
            className="studio-slider flex-1"
          />
          <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums w-12 text-right">
            {state.activePhase.toFixed(3)}
          </span>
        </div>
      </div>
    </div>
  );
}
