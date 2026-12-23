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

export function BinaryDegeneraciesPage() {
  const { state, observables: obs, updateState } = useBinaryState();
  const naiveRadiusRatio = Math.sqrt(Math.max(0, obs.primaryDepthLD));
  const trueRadiusRatio = Math.sqrt(Math.max(0, obs.primaryDepthIntrinsic));

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 8 of 8 · Binaries</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Third-Light Dilution & Observational Degeneracies
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Unresolved background or triple-star flux $L_3$ compresses **both** eclipse depths by $(1 - l_3)$ while leaving period $P$, phase offset, duration, and RV semi-amplitudes $K_1, K_2$ completely untouched." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Third-light frac.', symbolTex: 'l_3', value: `${(state.l3Fraction * 100).toFixed(0)}%`, subtext: `Scale factor: ${(1 - state.l3Fraction).toFixed(2)}×` },
          { label: 'Observed depth', symbolTex: '\\delta_{\\mathrm{obs}}', value: `${(obs.primaryDepthLD * 100).toFixed(2)}%`, subtext: `True: ${(obs.primaryDepthIntrinsic * 100).toFixed(2)}%` },
          { label: 'Biased R₂/R₁', value: naiveRadiusRatio.toFixed(3), subtext: `De-diluted: ${trueRadiusRatio.toFixed(3)}` },
          { label: 'Timing invariant', symbolTex: '\\phi_{\\mathrm{sec}}', value: obs.phaseSec.toFixed(4), subtext: 'Unchanged by $l_3$' },
        ]}
      />

      <LimitAlertList limits={obs.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BinarySynchronizedPanels />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Blend scenarios</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ l3Fraction: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Unblended (0%)
              </button>
              <button
                type="button"
                onClick={() => updateState({ l3Fraction: 0.5 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                50% blend
              </button>
              <button
                type="button"
                onClick={() => updateState({ l3Fraction: 0.8 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                80% diluted
              </button>
              <button
                type="button"
                onClick={() => updateState({ l3Fraction: 0.65, r1OverA: 0.16, r2OverA: 0.15, iDeg: 78, j2OverJ1: 0.85 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                False transit
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl id="dg-l3" label="Third-light fraction" symbolTex="l_3" value={state.l3Fraction} min={0} max={0.85} step={0.02} formatValue={(v) => `${(v * 100).toFixed(0)}%`} onChange={(l3Fraction) => updateState({ l3Fraction })} />
            <SliderControl id="dg-j" label="Brightness ratio" symbolTex="J_2/J_1" value={state.j2OverJ1} min={0} max={1.5} step={0.05} onChange={(j2OverJ1) => updateState({ j2OverJ1 })} />
            <SliderControl id="dg-i" label="Inclination" symbolTex="i" value={state.iDeg} min={68} max={90} step={0.5} unit="°" onChange={(iDeg) => updateState({ iDeg })} />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="How dilution & blends disguise eclipsing binaries as planets"
        lead="Watch the **Radial Velocity Curve** and **eclipse phase markers** as you slide $l_3$ from $0\\%$ to $80\\%$: the photometry flattens dramatically while the dynamics stay frozen."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Third-Light Depth Scaling"
            tex="\delta_{\mathrm{obs}} = \delta_{\mathrm{true}} \cdot \frac{L_1 + L_2}{L_1 + L_2 + L_3} = (1 - l_3)\,\delta_{\mathrm{true}}"
            caption="Because $(1 - l_3)$ multiplies both eclipses identically in the same band, the **depth ratio** $\delta_{\mathrm{sec}}/\delta_{\mathrm{pri}}$ remains unchanged."
          />
          <FormulaCard
            title="Downward Radius-Ratio Bias"
            tex="\left(\frac{R_2}{R_1}\right)_{\mathrm{obs}} = \sqrt{1 - l_3}\left(\frac{R_2}{R_1}\right)_{\mathrm{true}}"
            caption="A grazing eclipsing binary diluted by a bright foreground star can mimic a crisp $1\\%$ planetary transit."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Invariant checks',
              items: [
                'Orbital period $P$, secondary phase $\\phi_{\\mathrm{sec}}$, and total duration $T_{14}$ are unaffected by third light.',
                'High-resolution spectra often reveal a stationary or slowly drifting third line set.',
              ],
            },
            {
              heading: 'Multi-band breakouts',
              items: [
                'If the contaminating star has a different color temperature, $l_3(\\lambda)$ varies with bandpass—breaking the degeneracy.',
                'Grazing V-shapes also collapse $R_1, R_2, i$ into a correlated valley requiring multi-color or RV constraints.',
              ],
            },
            {
              heading: 'Common pitfalls',
              items: [
                'Explaining a shallower single-band eclipse solely by lowering $T_2/T_1$ without testing for background dilution.',
                'Forgetting that $l_3$ rescales the **baseline** flux normalization $F_{\\mathrm{out}}$.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="binary-degeneracies" />

      <BinarySampleProblemCard problem={BINARY_SAMPLE_PROBLEMS['binary-degeneracies']} />
    </div>
  );
}
