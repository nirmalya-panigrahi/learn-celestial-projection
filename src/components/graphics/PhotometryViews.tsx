import { useMemo } from 'react';
import {
  computeAirmass,
  FILTER_BANDS,
  planckLambda,
  type FilterBand,
  type PhotometryObservables,
  type PhotometryState,
} from '../../math/photometryEngine';

// ---------------------------------------------------------------------------
// 1. Pogson Flux vs. Magnitude Visualizer
// ---------------------------------------------------------------------------

export function PogsonFluxVisualizer({
  state,
  obs,
}: {
  state: PhotometryState;
  obs: PhotometryObservables;
}) {
  const f1 = Math.pow(10, -0.4 * state.m1);
  const f2 = Math.pow(10, -0.4 * state.m2);
  const fTot = f1 + f2;
  const maxF = Math.max(fTot, 1e-12);
  const share1 = (f1 / maxF) * 100;
  const share2 = (f2 / maxF) * 100;

  // Magnitude ruler domain spanning min/max magnitudes cleanly
  const mLow = Math.min(obs.combinedMag, state.m1, state.m2) - 0.6;
  const mHigh = Math.max(state.m1, state.m2) + 0.6;
  const mSpan = Math.max(1.5, mHigh - mLow);
  const xOfMag = (m: number) => 56 + ((m - mLow) / mSpan) * 528;
  const naiveAvg = 0.5 * (state.m1 + state.m2);

  // Distance modulus ladder points
  const mUnreddened = obs.combinedMag - state.extinctionAv;
  const dLow = Math.min(obs.absMagCombined, mUnreddened, obs.combinedMag) - 1;
  const dHigh = Math.max(obs.absMagCombined, mUnreddened, obs.combinedMag) + 1;
  const dSpan = Math.max(2, dHigh - dLow);
  const xOfDist = (m: number) => 56 + ((m - dLow) / dSpan) * 528;

  const bars = [
    { label: 'Star 1', fluxPct: share1, color: '#1D4ED8', mag: state.m1.toFixed(2) },
    { label: 'Star 2', fluxPct: share2, color: '#B45309', mag: state.m2.toFixed(2) },
    { label: 'Combined', fluxPct: 100, color: '#0F766E', mag: obs.combinedMag.toFixed(3) },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-900">Linear flux addition</div>
            <div className="text-[11px] text-slate-500">
              Fluxes sum linearly before converting back via <span className="font-mono">−2.5 log₁₀(F)</span>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            F₁/F₂ = {obs.fluxRatioF1OverF2 >= 100 ? obs.fluxRatioF1OverF2.toExponential(2) : obs.fluxRatioF1OverF2.toFixed(2)}
          </span>
        </div>

        <svg
          viewBox="0 0 640 250"
          className="w-full h-auto block"
          role="img"
          aria-label="Linear flux bars and inverted logarithmic magnitude ruler"
        >
          {/* Linear flux bars */}
          {bars.map((b, i) => {
            const y = 26 + i * 34;
            const w = Math.max(2, (b.fluxPct / 100) * 420);
            return (
              <g key={b.label}>
                <text x="56" y={y + 15} className="fill-slate-700 text-[12px] font-medium" textAnchor="end">
                  {b.label}
                </text>
                <rect x="70" y={y} width="420" height="20" rx="4" className="fill-slate-100" />
                {b.label === 'Combined' ? (
                  <>
                    <rect x="70" y={y} width={Math.max(0, (share1 / 100) * 420)} height="20" rx="4" fill="#1D4ED8" />
                    <rect
                      x={70 + (share1 / 100) * 420}
                      y={y}
                      width={Math.max(0, (share2 / 100) * 420)}
                      height="20"
                      rx="2"
                      fill="#B45309"
                    />
                  </>
                ) : (
                  <rect x="70" y={y} width={w} height="20" rx="4" fill={b.color} />
                )}
                <text x="502" y={y + 14} className="fill-slate-700 text-[11.5px] font-mono" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {b.fluxPct.toFixed(1)}% (m={b.mag})
                </text>
              </g>
            );
          })}

          {/* Divider */}
          <line x1="24" y1="138" x2="616" y2="138" stroke="#E2E8F0" strokeWidth="1" />

          {/* Magnitude ruler */}
          <text x="56" y="160" className="fill-slate-900 text-[11.5px] font-semibold">
            Magnitude axis (brighter ← · → fainter)
          </text>
          <line x1="56" y1="194" x2="584" y2="194" stroke="#94A3B8" strokeWidth="2" />
          <polygon points="50,194 59,189 59,199" fill="#94A3B8" />
          <polygon points="590,194 581,189 581,199" fill="#94A3B8" />

          {/* Naive average marker (common trap) */}
          <line
            x1={xOfMag(naiveAvg)}
            y1="176"
            x2={xOfMag(naiveAvg)}
            y2="208"
            stroke="#B91C1C"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <text x={xOfMag(naiveAvg)} y="226" textAnchor="middle" className="fill-red-700 text-[10.5px]">
            Naive avg ({naiveAvg.toFixed(2)})
          </text>

          {/* Star 1, Star 2, Combined markers */}
          {[
            { x: xOfMag(state.m1), label: `m₁=${state.m1.toFixed(2)}`, color: '#1D4ED8', yOff: -12 },
            { x: xOfMag(state.m2), label: `m₂=${state.m2.toFixed(2)}`, color: '#B45309', yOff: -12 },
            { x: xOfMag(obs.combinedMag), label: `mtot=${obs.combinedMag.toFixed(2)}`, color: '#0F766E', yOff: 20 },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy="194" r="6" fill={pt.color} stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={pt.x}
                y={pt.yOff < 0 ? 178 : 240}
                textAnchor="middle"
                fill={pt.color}
                className="text-[10.5px] font-semibold font-mono"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Distance modulus & extinction ladder */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-900">Distance modulus & extinction ladder</div>
            <div className="text-[11px] text-slate-500">
              Absolute magnitude Mtot shifted right by distance modulus μ and dust extinction AV
            </div>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            μ = {obs.distanceModulus.toFixed(2)} mag
          </span>
        </div>

        <svg
          viewBox="0 0 640 120"
          className="w-full h-auto block"
          role="img"
          aria-label="Distance modulus and extinction shift from absolute magnitude to observed apparent magnitude"
        >
          <line x1="40" y1="62" x2="600" y2="62" stroke="#CBD5E1" strokeWidth="2" />

          {/* Distance shift arrow */}
          <line
            x1={xOfDist(obs.absMagCombined)}
            y1="62"
            x2={xOfDist(mUnreddened)}
            y2="62"
            stroke="#1D4ED8"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text
            x={(xOfDist(obs.absMagCombined) + xOfDist(mUnreddened)) / 2}
            y="44"
            textAnchor="middle"
            className="fill-blue-700 text-[10.5px] font-mono"
          >
            +μ ({obs.distanceModulus >= 0 ? '+' : ''}{obs.distanceModulus.toFixed(2)})
          </text>

          {/* Extinction shift arrow */}
          {state.extinctionAv > 0.01 && (
            <>
              <line
                x1={xOfDist(mUnreddened)}
                y1="62"
                x2={xOfDist(obs.combinedMag)}
                y2="62"
                stroke="#B45309"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <text
                x={(xOfDist(mUnreddened) + xOfDist(obs.combinedMag)) / 2}
                y="88"
                textAnchor="middle"
                className="fill-amber-700 text-[10.5px] font-mono"
              >
                +AV ({state.extinctionAv.toFixed(2)})
              </text>
            </>
          )}

          {/* Nodes */}
          <circle cx={xOfDist(obs.absMagCombined)} cy="62" r="6" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
          <text x={xOfDist(obs.absMagCombined)} y="102" textAnchor="middle" className="fill-teal-700 text-[11px] font-mono font-semibold">
            M = {obs.absMagCombined.toFixed(2)}
          </text>

          <circle cx={xOfDist(obs.combinedMag)} cy="62" r="6" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
          <text x={xOfDist(obs.combinedMag)} y="24" textAnchor="middle" className="fill-slate-900 text-[11px] font-mono font-semibold">
            m = {obs.combinedMag.toFixed(2)}
          </text>
        </svg>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Planck Blackbody Spectrum & Band-Ratio Comparator
// ---------------------------------------------------------------------------

export function PlanckSpectrumChart({
  state,
  obs,
  onSelectBand,
}: {
  state: PhotometryState;
  obs: PhotometryObservables;
  onSelectBand: (code: FilterBand['code']) => void;
}) {
  const minLam = 180;
  const maxLam = 2800;
  const logMin = Math.log10(minLam);
  const logMax = Math.log10(maxLam);
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const W = 640;
  const H = 260;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOfLam = (lam: number) =>
    padL + ((Math.log10(Math.max(minLam, Math.min(maxLam, lam))) - logMin) / (logMax - logMin)) * plotW;

  const { path1, path2, maxVal } = useMemo(() => {
    const n = 140;
    const vals1: Array<{ lam: number; y: number }> = [];
    const vals2: Array<{ lam: number; y: number }> = [];
    let mx = 1e-12;
    for (let i = 0; i <= n; i++) {
      const lam = Math.pow(10, logMin + (i / n) * (logMax - logMin));
      const v1 = planckLambda(lam, state.t1Kelvin);
      const v2 = planckLambda(lam, state.t2Kelvin);
      vals1.push({ lam, y: v1 });
      vals2.push({ lam, y: v2 });
      if (v1 > mx) mx = v1;
      if (v2 > mx) mx = v2;
    }
    const yOf = (v: number) => padT + plotH - (v / mx) * (plotH - 12);
    const toPath = (arr: Array<{ lam: number; y: number }>) =>
      arr.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${xOfLam(p.lam).toFixed(1)},${yOf(p.y).toFixed(1)}`).join(' ');
    return { path1: toPath(vals1), path2: toPath(vals2), maxVal: mx };
  }, [state.t1Kelvin, state.t2Kelvin]);

  const lamTicks = [200, 365, 551, 806, 1200, 2200];
  const maxRatio = Math.max(obs.bolometricRatioJ2OverJ1 * 1.15, ...obs.bandComparisons.map((b) => b.ratio), 0.1);

  return (
    <div className="space-y-4">
      {/* Main Planck curves on log wavelength axis */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-900">
              Planck spectral radiance Bλ(T) (log wavelength scale)
            </div>
            <div className="text-[11px] text-slate-500">
              Click any shaded filter band (U, B, V, R, I, K) to compare its exact flux ratio against Stefan–Boltzmann
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-blue-700">
              <span className="w-2.5 h-0.5 bg-blue-700 inline-block" /> T₁={state.t1Kelvin.toLocaleString()} K
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <span className="w-2.5 h-0.5 bg-amber-700 inline-block" /> T₂={state.t2Kelvin.toLocaleString()} K
            </span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Normalized Planck blackbody curves for primary and secondary stars across U B V R I and K filter bands"
        >
          {/* Clickable filter bands */}
          {FILTER_BANDS.map((band) => {
            const x1 = xOfLam(band.lambdaNm - band.widthNm / 2);
            const x2 = xOfLam(band.lambdaNm + band.widthNm / 2);
            const isActive = band.code === state.activeBand;
            return (
              <g
                key={band.code}
                onClick={() => onSelectBand(band.code)}
                className="cursor-pointer"
                role="button"
                aria-label={`Select ${band.name} (${band.code}) band at ${band.lambdaNm} nm`}
              >
                <rect
                  x={x1}
                  y={padT}
                  width={Math.max(6, x2 - x1)}
                  height={plotH}
                  fill={band.color}
                  fillOpacity={isActive ? 0.18 : 0.06}
                  stroke={isActive ? band.color : 'none'}
                  strokeWidth={isActive ? 1.5 : 0}
                />
                <text
                  x={(x1 + x2) / 2}
                  y={padT + 14}
                  textAnchor="middle"
                  fill={band.color}
                  className={`text-[11px] font-mono ${isActive ? 'font-bold' : 'font-medium'}`}
                >
                  {band.code}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#CBD5E1" strokeWidth="1" />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#CBD5E1" strokeWidth="1" />

          {/* Wien peak markers */}
          {obs.wienPeak1Nm >= minLam && obs.wienPeak1Nm <= maxLam && (
            <line
              x1={xOfLam(obs.wienPeak1Nm)}
              y1={padT}
              x2={xOfLam(obs.wienPeak1Nm)}
              y2={padT + plotH}
              stroke="#1D4ED8"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity={0.55}
            />
          )}
          {obs.wienPeak2Nm >= minLam && obs.wienPeak2Nm <= maxLam && (
            <line
              x1={xOfLam(obs.wienPeak2Nm)}
              y1={padT}
              x2={xOfLam(obs.wienPeak2Nm)}
              y2={padT + plotH}
              stroke="#B45309"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity={0.55}
            />
          )}

          {/* Planck curves */}
          <path d={path1} fill="none" stroke="#1D4ED8" strokeWidth="2.4" />
          <path d={path2} fill="none" stroke="#B45309" strokeWidth="2.4" />

          {/* Wavelength ticks */}
          {lamTicks.map((lam) => (
            <g key={lam}>
              <line x1={xOfLam(lam)} y1={padT + plotH} x2={xOfLam(lam)} y2={padT + plotH + 4} stroke="#94A3B8" />
              <text x={xOfLam(lam)} y={padT + plotH + 17} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                {lam}
              </text>
            </g>
          ))}
          <text x={padL + plotW / 2} y={H - 5} textAnchor="middle" className="fill-slate-600 text-[11px]">
            Wavelength λ (nm, log scale)
          </text>
          <text
            x={16}
            y={padT + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${padT + plotH / 2})`}
            className="fill-slate-600 text-[11px]"
          >
            Relative Bλ(T)
          </text>
          <text x={padL - 8} y={padT + 14} textAnchor="end" className="fill-slate-400 text-[9.5px] font-mono">
            {maxVal >= 1 ? '1.0' : 'peak'}
          </text>
        </svg>
      </div>

      {/* Band-by-band ratio bar comparison */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-900">
              Surface-brightness ratio Bλ(T₂)/Bλ(T₁) vs. bolometric (T₂/T₁)⁴
            </div>
            <div className="text-[11px] text-slate-500">
              Dashed line shows Stefan–Boltzmann; notice blue bands diverge low and IR bands converge toward T₂/T₁
            </div>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            (T₂/T₁)⁴ = {(obs.bolometricRatioJ2OverJ1 * 100).toFixed(1)}%
          </span>
        </div>

        <svg
          viewBox="0 0 640 165"
          className="w-full h-auto block"
          role="img"
          aria-label="Bar chart comparing Planck surface brightness ratio across U B V R I K bands against the bolometric Stefan-Boltzmann line"
        >
          <line x1="56" y1="130" x2="604" y2="130" stroke="#CBD5E1" strokeWidth="1" />
          {/* Bolometric reference line */}
          {(() => {
            const yBol = 130 - Math.min(1, obs.bolometricRatioJ2OverJ1 / maxRatio) * 100;
            return (
              <g>
                <line x1="56" y1={yBol} x2="604" y2={yBol} stroke="#0F172A" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x="602" y={Math.max(14, yBol - 5)} textAnchor="end" className="fill-slate-900 text-[10px] font-mono">
                  bol = {(obs.bolometricRatioJ2OverJ1 * 100).toFixed(1)}%
                </text>
              </g>
            );
          })()}

          {obs.bandComparisons.map((b, i) => {
            const barW = 52;
            const gap = (548 - obs.bandComparisons.length * barW) / (obs.bandComparisons.length + 1);
            const x = 56 + gap + i * (barW + gap);
            const h = Math.max(2, Math.min(100, (b.ratio / maxRatio) * 100));
            const isActive = b.code === state.activeBand;
            return (
              <g
                key={b.code}
                onClick={() => onSelectBand(b.code)}
                className="cursor-pointer"
                role="button"
                aria-label={`Highlight ${b.code} band ratio ${(b.ratio * 100).toFixed(1)}%`}
              >
                <rect
                  x={x}
                  y={130 - h}
                  width={barW}
                  height={h}
                  rx="4"
                  fill={b.color}
                  fillOpacity={isActive ? 0.92 : 0.45}
                  stroke={isActive ? '#0F172A' : 'none'}
                  strokeWidth={isActive ? 1.5 : 0}
                />
                <text x={x + barW / 2} y={Math.max(18, 130 - h - 5)} textAnchor="middle" className="fill-slate-700 text-[10px] font-mono">
                  {(b.ratio * 100).toFixed(b.ratio < 0.1 ? 1 : 0)}%
                </text>
                <text x={x + barW / 2} y={148} textAnchor="middle" className={`text-[11px] font-mono ${isActive ? 'fill-slate-900 font-bold' : 'fill-slate-500'}`}>
                  {b.code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Bouguer Atmospheric Extinction & Airmass Plot
// ---------------------------------------------------------------------------

export function BouguerExtinctionPlot({
  state,
  obs,
}: {
  state: PhotometryState;
  obs: PhotometryObservables;
}) {
  const padL = 58;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const W = 640;
  const H = 250;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxX = Math.max(4.5, Math.min(12, obs.airmassSecZ * 1.12));
  const mMin = state.m0True - 0.15;
  const mMax = state.m0True + Math.max(1.2, state.kExtinction * maxX * 1.05);

  const sx = (x: number) => padL + (x / maxX) * plotW;
  const sy = (m: number) => padT + ((m - mMin) / (mMax - mMin)) * plotH; // fainter downward

  const { youngCurve, secCurve, errPath } = useMemo(() => {
    const youngPts: string[] = [];
    const secPts: string[] = [];
    const errPts: string[] = [];
    for (let z = 0; z <= 86; z += 2) {
      const am = computeAirmass(z);
      if (am.young1994 <= maxX) {
        youngPts.push(`${youngPts.length === 0 ? 'M' : 'L'}${sx(am.young1994).toFixed(1)},${sy(state.m0True + state.kExtinction * am.young1994).toFixed(1)}`);
      }
      if (am.secZ <= maxX) {
        secPts.push(`${secPts.length === 0 ? 'M' : 'L'}${sx(am.secZ).toFixed(1)},${sy(state.m0True + state.kExtinction * am.secZ).toFixed(1)}`);
      }
      const ex = 56 + (z / 88) * 560;
      const errMag = Math.min(3.5, Math.abs(am.planeParallelError * state.kExtinction));
      const ey = 104 - (errMag / 3.5) * 76;
      errPts.push(`${errPts.length === 0 ? 'M' : 'L'}${ex.toFixed(1)},${ey.toFixed(1)}`);
    }
    return {
      youngCurve: youngPts.join(' '),
      secCurve: secPts.join(' '),
      errPath: errPts.join(' '),
    };
  }, [state.m0True, state.kExtinction, maxX]);

  const xCurYoung = Math.min(maxX, obs.airmassYoung);
  const xCurSec = Math.min(maxX, obs.airmassSecZ);
  const errX = 56 + (state.zenithDeg / 88) * 560;
  const errY = 104 - (Math.min(3.5, Math.abs(obs.airmassErrorMag)) / 3.5) * 76;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-slate-900">Bouguer extinction diagram (mobs vs. airmass X)</div>
            <div className="text-[11px] text-slate-500">
              Extrapolate slope kλ back to X = 0 to recover true above-atmosphere magnitude m₀
            </div>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            T = {(obs.fluxTransmission * 100).toFixed(1)}%
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Bouguer linear extinction plot comparing plane-parallel sec(z) airmass and Young 1994 spherical-shell airmass"
        >
          {/* X=1 atmosphere floor */}
          <line x1={sx(1)} y1={padT} x2={sx(1)} y2={padT + plotH} stroke="#E2E8F0" strokeDasharray="3 3" />
          <text x={sx(1)} y={padT + 12} textAnchor="middle" className="fill-slate-400 text-[9.5px] font-mono">
            zenith (X=1)
          </text>

          {/* Axes */}
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#CBD5E1" strokeWidth="1" />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#CBD5E1" strokeWidth="1" />

          {/* Extrapolated dashed region [0, 1] */}
          <line
            x1={sx(0)}
            y1={sy(state.m0True)}
            x2={sx(1)}
            y2={sy(state.m0True + state.kExtinction)}
            stroke="#0F766E"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Bouguer lines */}
          <path d={secCurve} fill="none" stroke="#B91C1C" strokeWidth="1.8" strokeDasharray="5 4" />
          <path d={youngCurve} fill="none" stroke="#0F766E" strokeWidth="2.4" />

          {/* Zero-airmass intercept m0 */}
          <circle cx={sx(0)} cy={sy(state.m0True)} r="5.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
          <text x={sx(0) + 10} y={sy(state.m0True) + 4} className="fill-blue-700 text-[10.5px] font-mono font-semibold">
            m₀ = {state.m0True.toFixed(2)}
          </text>

          {/* Active zenith markers */}
          <circle cx={sx(xCurYoung)} cy={sy(obs.mObsYoung)} r="5.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
          {state.zenithDeg >= 65 && obs.airmassSecZ <= maxX && (
            <circle cx={sx(xCurSec)} cy={sy(obs.mObsPlane)} r="5" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
          )}

          {/* Legend */}
          <text x={W - padR} y={padT + 12} textAnchor="end" className="fill-teal-700 text-[10px] font-mono">
            Young (1994): X={obs.airmassYoung.toFixed(2)}
          </text>
          <text x={W - padR} y={padT + 26} textAnchor="end" className="fill-red-700 text-[10px] font-mono">
            sec z: X={obs.airmassSecZ.toFixed(2)}
          </text>

          <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" className="fill-slate-600 text-[11px]">
            Airmass X (atmospheres along line of sight)
          </text>
          <text
            x={16}
            y={padT + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${padT + plotH / 2})`}
            className="fill-slate-600 text-[11px]"
          >
            Observed mag (fainter ↓)
          </text>
        </svg>
      </div>

      {/* Spherical-shell divergence strip */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-900">
            Plane-parallel error Δm = kλ(sec z − XYoung)
          </div>
          <span className="text-[11px] font-mono text-slate-500 tabular-nums">
            At z={state.zenithDeg}°: {obs.airmassErrorMag.toFixed(3)} mag
          </span>
        </div>
        <svg viewBox="0 0 640 124" className="w-full h-auto block" role="img" aria-label="Divergence between secant z and spherical shell airmass near horizon">
          <rect x={56 + (70 / 88) * 560} y="24" width={(18 / 88) * 560} height="80" fill="#FEF2F2" />
          <line x1="56" y1="104" x2="616" y2="104" stroke="#CBD5E1" strokeWidth="1" />
          <line x1={56 + (70 / 88) * 560} y1="24" x2={56 + (70 / 88) * 560} y2="104" stroke="#DC2626" strokeWidth="1" strokeDasharray="3 3" />
          <path d={errPath} fill="none" stroke="#B91C1C" strokeWidth="2" />
          <circle cx={errX} cy={errY} r="5" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="2" />
          <text x={56 + (70 / 88) * 560 + 4} y="36" className="fill-red-700 text-[9.5px] font-mono">
            z ≥ 70° breakdown
          </text>
          {[0, 30, 60, 70, 85].map((z) => (
            <text key={z} x={56 + (z / 88) * 560} y="118" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-mono">
              {z}°
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
