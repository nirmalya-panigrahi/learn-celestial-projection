import { usePhotometryState } from '../../context/PhotometryStateContext';
import { PogsonFluxVisualizer } from '../../components/graphics/PhotometryViews';
import { ConceptDeepDive } from '../../components/ConceptDeepDive';
import { PhotometrySampleProblemCard } from '../../components/PhotometrySampleProblemCard';
import { PHOTOMETRY_SAMPLE_PROBLEMS } from '../../data/photometrySampleProblems';
import { MathProse } from '../../components/MathText';
import {
  ConceptNotes,
  DetailListGrid,
  FormulaCard,
  LimitAlertList,
  ReadoutStrip,
  SliderControl,
} from '../../components/ui/ControlPrimitives';

export function PhotometryPogsonPage() {
  const { state, observables: obs, updateState } = usePhotometryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 1 of 8 · Basics</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Magnitude Scale, Pogson’s Law & Distance Modulus
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Stellar magnitudes invert and compress linear fluxes onto a logarithmic scale: every $5\text{ mag}$ step equals an exact factor of $100$ in flux. Always **add fluxes linearly** before converting back to combined magnitude." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          {
            label: 'Combined mag',
            symbolTex: 'm_{\\mathrm{tot}}',
            value: obs.combinedMag.toFixed(3),
            subtext: `Δm from star 1: ${(-obs.magDropStar1).toFixed(3)}`,
          },
          {
            label: 'Flux ratio',
            symbolTex: 'F_1/F_2',
            value: obs.fluxRatioF1OverF2 >= 100 ? obs.fluxRatioF1OverF2.toExponential(2) : obs.fluxRatioF1OverF2.toFixed(2),
            subtext: `Δm = ${obs.deltaM >= 0 ? '+' : ''}${obs.deltaM.toFixed(2)} mag`,
          },
          {
            label: 'Distance modulus',
            symbolTex: '\\mu',
            value: obs.distanceModulus.toFixed(2),
            subtext: `d = ${state.distancePc} pc`,
          },
          {
            label: 'Absolute mag',
            symbolTex: 'M_{\\mathrm{tot}}',
            value: obs.absMagCombined.toFixed(2),
            subtext: `M₁ = ${obs.absMag1.toFixed(2)}, M₂ = ${obs.absMag2.toFixed(2)}`,
          },
        ]}
      />

      <LimitAlertList limits={obs.pogsonLimits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <PogsonFluxVisualizer state={state} obs={obs} />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Benchmark pairs</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ m1: 2.0, m2: 2.0, distancePc: 10, extinctionAv: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Equal twins
              </button>
              <button
                type="button"
                onClick={() => updateState({ m1: 2.0, m2: 3.5, distancePc: 25, extinctionAv: 0.2 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                1.5 mag pair
              </button>
              <button
                type="button"
                onClick={() => updateState({ m1: 1.0, m2: 6.0, distancePc: 100, extinctionAv: 0.5 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                100× ratio (Δm=5)
              </button>
              <button
                type="button"
                onClick={() => updateState({ m1: 4.83, m2: 12.0, distancePc: 10, extinctionAv: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Solar + faint
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="pog-m1"
              label="Primary magnitude"
              symbolTex="m_1"
              value={state.m1}
              min={-2}
              max={15}
              step={0.1}
              onChange={(m1) => updateState({ m1 })}
            />
            <SliderControl
              id="pog-m2"
              label="Secondary magnitude"
              symbolTex="m_2"
              value={state.m2}
              min={-2}
              max={15}
              step={0.1}
              onChange={(m2) => updateState({ m2 })}
            />
            <SliderControl
              id="pog-d"
              label="Distance"
              symbolTex="d"
              value={state.distancePc}
              min={1}
              max={1000}
              step={1}
              unit=" pc"
              onChange={(distancePc) => updateState({ distancePc })}
            />
            <SliderControl
              id="pog-av"
              label="Interstellar extinction"
              symbolTex="A_V"
              value={state.extinctionAv}
              min={0}
              max={4}
              step={0.05}
              unit=" mag"
              onChange={(extinctionAv) => updateState({ extinctionAv })}
            />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Pogson’s ratio, linear superposition & extinction"
        lead="Magnitudes act like inverted logarithms of flux. Averaging two stars’ magnitudes never gives their combined brightness—even a faint companion **always** makes the unresolved pair strictly brighter than either component alone."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Pogson’s Law & Combined Magnitude"
            tex="m_2 - m_1 = -2.5\log_{10}\!\left(\frac{F_2}{F_1}\right), \qquad m_{\mathrm{tot}} = m_1 - 2.5\log_{10}\!\left(1 + 10^{-0.4(m_2 - m_1)}\right)"
            caption="For small fractional flux changes $\Delta F/F \ll 1$, differentiate to get $\Delta m \approx -1.0857\,(\Delta F/F)$."
          />
          <FormulaCard
            title="Distance Modulus with Dust Extinction"
            tex="m - M = 5\log_{10}\!\left(\frac{d}{10\text{ pc}}\right) + A_\lambda = 5\log_{10}(d_{\text{pc}}) - 5 + A_\lambda"
            caption="Standard visual extinction links to color excess via $A_V \approx R_V E(B-V)$ with Milky Way mean $R_V \approx 3.1$."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Quick mental anchors',
              items: [
                '$\\Delta m = 0.753 \\iff$ flux ratio $2:1$ (identical twin binary).',
                '$\\Delta m = 1.000 \\iff$ flux ratio $10^{0.4} \\approx 2.512$ (Pogson’s base ratio).',
                '$\\Delta m = 5.000 \\iff$ exact flux ratio $100:1$.',
              ],
            },
            {
              heading: 'Olympiad pitfalls',
              items: [
                'Forgetting $A_V$ when solving for distance causes $d$ to be systematically **overestimated** by $10^{0.2 A_V}$.',
                'Sign confusion: brighter stars have **smaller** (even negative) magnitudes, and $m_{\\mathrm{tot}} < \\min(m_1, m_2)$.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="photometry-pogson" />

      <PhotometrySampleProblemCard problem={PHOTOMETRY_SAMPLE_PROBLEMS['photometry-pogson']} />
    </div>
  );
}
