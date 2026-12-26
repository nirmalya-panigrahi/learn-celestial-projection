import { useBinaryState } from '../../context/BinaryStateContext';
import { BinarySynchronizedPanels } from '../../components/graphics/BinaryViews';
import { ConceptDeepDive } from '../../components/ConceptDeepDive';
import { BinarySampleProblemCard } from '../../components/BinarySampleProblemCard';
import { BINARY_SAMPLE_PROBLEMS } from '../../data/binarySampleProblems';
import { MathProse } from '../../components/MathText';
import {
  ConceptNotes,
  DetailListGrid,
  FormulaCard,
  LimitAlertList,
  ReadoutStrip,
  SliderControl,
} from '../../components/ui/ControlPrimitives';

export function BinaryPhaseTimingPage() {
  const { state, observables: obs, updateState } = useBinaryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Phase Timing Offset & Eccentric Duration Ratio
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Eccentricity decouples orbital phase $\phi$ (mean anomaly fraction) from true anomaly $\nu$. The secondary phase shift $\phi_{\mathrm{sec}} - 0.5$ measures $e\cos\omega$, while the duration ratio $T_{\mathrm{sec}}/T_{\mathrm{pri}}$ probes $e\sin\omega$." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Secondary phase', symbolTex: '\\phi_{\\mathrm{sec}}', value: obs.phaseSec.toFixed(4), subtext: `Offset: ${obs.phaseOffsetFromHalf >= 0 ? '+' : ''}${obs.phaseOffsetFromHalf.toFixed(4)}` },
          { label: '1st-order approx', symbolTex: '-\\tfrac{2}{\\pi}e\\cos\\omega', value: `${obs.phaseOffsetApprox >= 0 ? '+' : ''}${obs.phaseOffsetApprox.toFixed(4)}`, subtext: 'Exact uses Kepler eq.' },
          { label: 'Duration ratio', symbolTex: 'T_{\\mathrm{s}}/T_{\\mathrm{p}}', value: obs.durationRatioSecOverPri !== null ? `${obs.durationRatioSecOverPri.toFixed(3)}×` : 'undef', subtext: 'Inverse of $v_{\\perp}$' },
          { label: 'Primary duration', symbolTex: 'T_{\\mathrm{pri}}', value: `${(obs.durationPriPhase * state.periodDays * 24).toFixed(2)} h`, subtext: `${(obs.durationPriPhase * 100).toFixed(2)}% of $P$` },
        ]}
      />

      <LimitAlertList limits={obs.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BinarySynchronizedPanels />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Timing presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ e: 0.4, omegaDeg: 0, iDeg: 88 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Max shift (ω=0°)
              </button>
              <button
                type="button"
                onClick={() => updateState({ e: 0.45, omegaDeg: 90, iDeg: 88 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Zero shift (ω=90°)
              </button>
              <button
                type="button"
                onClick={() => updateState({ e: 0, omegaDeg: 0, iDeg: 87 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Circular (e=0)
              </button>
              <button
                type="button"
                onClick={() => updateState({ e: 0.55, omegaDeg: 270, iDeg: 88 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Fast sec (ω=270°)
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl id="pt-e" label="Eccentricity" symbolTex="e" value={state.e} min={0} max={0.8} step={0.01} onChange={(e) => updateState({ e })} />
            <SliderControl id="pt-om" label="Periastron arg." symbolTex="\\omega" value={state.omegaDeg} min={0} max={359} step={1} unit="°" onChange={(omegaDeg) => updateState({ omegaDeg })} />
            <SliderControl id="pt-i" label="Inclination" symbolTex="i" value={state.iDeg} min={60} max={90} step={0.5} unit="°" onChange={(iDeg) => updateState({ iDeg })} />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Orthogonal constraints on e cos ω and e sin ω"
        lead="Because phase timing and duration ratio depend on **perpendicular projections** of the eccentricity vector, combining both lets you determine $e$ and $\omega$ photometrically before a single spectrum is taken."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Secondary Phase Offset (Keplerian 1st Order)"
            tex="\phi_{\mathrm{sec}} - \phi_{\mathrm{pri}} \approx \frac{1}{2} - \frac{2}{\pi}\,e\cos\omega"
            caption="Here $\omega$ refers to star 2’s relative orbit around star 1. Textbooks defining $\omega_1 = \omega + \pi$ for star 1’s barycentric orbit use $+\frac{2}{\pi}e\cos\omega_1$, flipping the sign of $e\cos\omega$ (e.g., $-0.138$ instead of $+0.138$). For $\omega = 90^\circ$ or $270^\circ$, the secondary stays locked at phase $0.500$."
          />
          <FormulaCard
            title="Duration Ratio & Transverse Speed"
            tex="\frac{T_{\mathrm{sec}}}{T_{\mathrm{pri}}} \approx \frac{1 - e\sin\omega}{1 + e\sin\omega}\,\sqrt{\frac{1 - b_{\mathrm{sec}}^2}{1 - b_{\mathrm{pri}}^2}}"
            caption="Angular momentum conservation forces $v_\perp \propto 1/r$. Passage near periastron sweeps across the host star far faster than apastron."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Key invariants',
              items: [
                'Conjunction timing depends strictly on $M(\\nu)$ and $P$, completely independent of systemic velocity $\\gamma$.',
                'At $\\omega = 90^\\circ, 270^\\circ$, timing offset vanishes while duration asymmetry peaks.',
              ],
            },
            {
              heading: 'Common pitfalls',
              items: [
                'Mixing up $\\omega$ conventions: star 2’s relative orbit ($\\omega$) and star 1’s barycentric orbit ($\\omega_1 = \\omega + \\pi$) flip the sign of both $e\\cos\\omega$ and $e\\sin\\omega$.',
                'Concluding $e = 0$ simply because $\\phi_{\\mathrm{sec}} = 0.500$ (check duration asymmetry first!).',
                'Ignoring the chord factor $\\sqrt{1 - b^2}$ when one eclipse is nearly grazing.',
              ],
            },
            {
              heading: 'IOAA inversion recipe',
              items: [
                'Extract $e\\cos\\omega \\approx -\\tfrac{\\pi}{2}(\\phi_{\\mathrm{sec}} - 0.5)$ and $e\\sin\\omega \\approx (T_{\\mathrm{pri}} - T_{\\mathrm{sec}})/(T_{\\mathrm{pri}} + T_{\\mathrm{sec}})$ (flip both signs for $\\omega_1 = \\omega + \\pi$).',
                'Recover $e = \\sqrt{(e\\cos\\omega)^2 + (e\\sin\\omega)^2}$ and $\\omega = \\mathrm{atan2}(e\\sin\\omega, e\\cos\\omega)$.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="binary-phase-timing" />

      <BinarySampleProblemCard problem={BINARY_SAMPLE_PROBLEMS['binary-phase-timing']} />
    </div>
  );
}
