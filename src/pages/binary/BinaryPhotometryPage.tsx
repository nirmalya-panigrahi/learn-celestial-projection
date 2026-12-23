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

export function BinaryPhotometryPage() {
  const { state, observables: obs, updateState } = useBinaryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 7 of 8 · Binaries</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Photometric Depths, Grazing Morphology & Limb Darkening
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Compare sharp piecewise-linear **uniform-disk** curves (dashed) with **quadratic limb-darkened** curves (solid) $I(\mu)/I(1) = 1 - u_1(1-\mu) - u_2(1-\mu)^2$ integrated over 48 concentric annuli." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Primary depth (LD)', symbolTex: '\\delta_1', value: `${(obs.primaryDepthLD * 100).toFixed(2)}%`, subtext: `Uniform: ${(obs.primaryDepthUniform * 100).toFixed(2)}%` },
          { label: 'Secondary depth', symbolTex: '\\delta_2', value: `${(obs.secondaryDepthLD * 100).toFixed(2)}%`, subtext: `Uniform: ${(obs.secondaryDepthUniform * 100).toFixed(2)}%` },
          { label: 'Radius ratio', symbolTex: 'R_2/R_1', value: (state.r2OverA / state.r1OverA).toFixed(3), subtext: `Bright: $J_2/J_1 = ${state.j2OverJ1.toFixed(2)}$` },
          { label: 'Profile shape', value: obs.priMorphology === 'grazing' ? 'V-shaped' : obs.priMorphology === 'no_eclipse' ? 'Flat' : 'U-shaped', subtext: obs.priMorphology.replace(/_/g, ' ') },
        ]}
      />

      <LimitAlertList limits={obs.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BinarySynchronizedPanels />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Morphology presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ r1OverA: 0.2, r2OverA: 0.08, j2OverJ1: 0, u1: 0.6, u2: 0.2, iDeg: 90, e: 0, l3Fraction: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Dark transit (LD)
              </button>
              <button
                type="button"
                onClick={() => updateState({ r1OverA: 0.2, r2OverA: 0.08, j2OverJ1: 0, u1: 0, u2: 0, iDeg: 90, e: 0, l3Fraction: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Uniform disk
              </button>
              <button
                type="button"
                onClick={() => updateState({ r1OverA: 0.16, r2OverA: 0.1, j2OverJ1: 0.6, iDeg: 78, e: 0, l3Fraction: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Grazing V-shape
              </button>
              <button
                type="button"
                onClick={() => updateState({ r1OverA: 0.15, r2OverA: 0.15, j2OverJ1: 1.0, iDeg: 90, e: 0, l3Fraction: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Equal twins
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl id="ph-r1" label="Primary radius" symbolTex="R_1/a" value={state.r1OverA} min={0.04} max={0.35} step={0.01} onChange={(r1OverA) => updateState({ r1OverA })} />
            <SliderControl id="ph-r2" label="Secondary radius" symbolTex="R_2/a" value={state.r2OverA} min={0.02} max={0.3} step={0.01} onChange={(r2OverA) => updateState({ r2OverA })} />
            <SliderControl id="ph-j" label="Brightness ratio" symbolTex="J_2/J_1" value={state.j2OverJ1} min={0} max={1.5} step={0.05} onChange={(j2OverJ1) => updateState({ j2OverJ1 })} />
            <SliderControl id="ph-u1" label="Linear LD" symbolTex="u_1" value={state.u1} min={0} max={0.9} step={0.02} onChange={(u1) => updateState({ u1 })} />
            <SliderControl id="ph-u2" label="Quadratic LD" symbolTex="u_2" value={state.u2} min={-0.2} max={0.6} step={0.02} onChange={(u2) => updateState({ u2 })} />
            <SliderControl id="ph-i" label="Inclination" symbolTex="i" value={state.iDeg} min={68} max={90} step={0.5} unit="°" onChange={(iDeg) => updateState({ iDeg })} />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Surface brightness ratios & center-to-limb darkening"
        lead="Outside eclipse, normalized baseline flux is $L_1 + L_2 + L_3$. Inside a **total** or **annular** phase, uniform-disk bottoms stay perfectly flat while limb darkening curves the trough deeper at center ($\mu = 1$) and shallower near the limb ($\mu \to 0$)."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Quadratic Limb-Darkening Law & Disk Flux"
            tex="\frac{I(\mu)}{I(1)} = 1 - u_1(1 - \mu) - u_2(1 - \mu)^2, \qquad L = \pi R^2 I(1)\!\left(1 - \frac{u_1}{3} - \frac{u_2}{6}\right)"
            caption="Bluer photometric bands exhibit steeper limb darkening ($u_1$ larger), creating wavelength-dependent transit depths."
          />
          <FormulaCard
            title="Uniform-Disk Depth Ratio"
            tex="\frac{\delta_{\mathrm{sec}}}{\delta_{\mathrm{pri}}} = \frac{J_2}{J_1} \;\xrightarrow{\text{bolometric}}\; \left(\frac{T_{\mathrm{eff},2}}{T_{\mathrm{eff},1}}\right)^4"
            caption="Exact $(T_2/T_1)^4$ scaling holds **only** for bolometric flux—narrowband optical/IR depths must use Planck band ratios."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Morphology rules',
              items: [
                'Flat bottom ($T_{23} > 0$) requires $b + \\min(R_1, R_2) \\le \\max(R_1, R_2)$ (total or annular eclipse).',
                'V-shaped troughs occur during grazing eclipses ($|R_1 - R_2| < d < R_1 + R_2$) **or** for equal radii ($R_1 = R_2$).',
              ],
            },
            {
              heading: 'Common pitfalls',
              items: [
                'Concluding $R_1 = R_2$ just because an eclipse looks V-shaped.',
                'Omitting the normalization factor $1 - u_1/3 - u_2/6$ when predicting central limb-darkened transit depth.',
              ],
            },
            {
              heading: 'Wavelength dependence',
              items: [
                'At infrared wavelengths, $u_1 \\to 0$ and transit bottoms flatten sharply—making radius ratios cleaner to measure.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="binary-photometry-ld" />

      <BinarySampleProblemCard problem={BINARY_SAMPLE_PROBLEMS['binary-photometry-ld']} />
    </div>
  );
}
