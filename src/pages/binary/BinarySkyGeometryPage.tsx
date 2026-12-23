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

export function BinarySkyGeometryPage() {
  const { state, observables: obs, updateState } = useBinaryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 4 of 8 · Binaries</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Eccentric Impact Parameter & Conjunction Separation
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="For an eccentric orbit ($e > 0$), the two conjunctions sit at unequal radial distances $r_{\mathrm{conj}} = a(1-e^2)/(1 \mp e\sin\omega)$, creating asymmetric impact parameters $b_{\mathrm{pri}}$ and $b_{\mathrm{sec}}$ and distinct minimum eclipse inclinations." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Primary', symbolTex: 'b_{\\mathrm{pri}}', value: obs.bPriNorm.toFixed(3), subtext: `$i_{\\min} = ${obs.iMinPriDeg.toFixed(1)}^\\circ$` },
          { label: 'Secondary', symbolTex: 'b_{\\mathrm{sec}}', value: obs.bSecNorm.toFixed(3), subtext: `$i_{\\min} = ${obs.iMinSecDeg.toFixed(1)}^\\circ$` },
          { label: 'Conj. radii', symbolTex: 'r_{\\mathrm{p}}, r_{\\mathrm{s}}', value: `${obs.rPriOverA.toFixed(2)}, ${obs.rSecOverA.toFixed(2)} a`, subtext: 'In units of $a$' },
          { label: 'Morphology', value: obs.priMorphology.replace(/_/g, ' '), subtext: `Sec: ${obs.secMorphology.replace(/_/g, ' ')}` },
        ]}
      />

      <LimitAlertList limits={obs.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BinarySynchronizedPanels />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Geometry presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ iDeg: 90, e: 0.35, omegaDeg: 90 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Edge-on (90°)
              </button>
              <button
                type="button"
                onClick={() => updateState({ iDeg: 0, e: 0.25 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Face-on (0°)
              </button>
              <button
                type="button"
                onClick={() => updateState({ iDeg: 68, e: 0.45, omegaDeg: 90, r1OverA: 0.15, r2OverA: 0.1 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                One-sided
              </button>
              <button
                type="button"
                onClick={() => updateState({ e: 0, iDeg: 84 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Circular
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl id="bg-i" label="Inclination" symbolTex="i" value={state.iDeg} min={0} max={90} step={0.5} unit="°" onChange={(iDeg) => updateState({ iDeg })} />
            <SliderControl id="bg-e" label="Eccentricity" symbolTex="e" value={state.e} min={0} max={0.8} step={0.01} onChange={(e) => updateState({ e })} />
            <SliderControl id="bg-om" label="Periastron arg." symbolTex="\\omega" value={state.omegaDeg} min={0} max={359} step={1} unit="°" onChange={(omegaDeg) => updateState({ omegaDeg })} />
            <SliderControl id="bg-r1" label="Primary radius" symbolTex="R_1/a" value={state.r1OverA} min={0.04} max={0.35} step={0.01} onChange={(r1OverA) => updateState({ r1OverA })} />
            <SliderControl id="bg-r2" label="Secondary radius" symbolTex="R_2/a" value={state.r2OverA} min={0.02} max={0.3} step={0.01} onChange={(r2OverA) => updateState({ r2OverA })} />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Line-of-sight conjunctions & eclipse threshold"
        lead="Swapping $\omega \to \omega + 180^\circ$ exchanges which component passes closer to periastron at conjunction—turning a grazing transit into a clean miss without changing $e$ or $i$."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Conjunction Separation & Impact Parameter"
            tex="r_{\mathrm{conj}} = \frac{a(1 - e^2)}{1 \mp e\sin\omega}, \qquad b = \frac{r_{\mathrm{conj}}\cos i}{R_1 + R_2}"
            caption="Primary transit ($Z < 0$, $\nu = \tfrac{3\pi}{2}-\omega$) uses $1 - e\sin\omega$; secondary occultation ($Z > 0$, $\nu = \tfrac{\pi}{2}-\omega$) uses $1 + e\sin\omega$."
          />
          <FormulaCard
            title="Minimum Inclination to Eclipse"
            tex="\cos i_{\min} = \frac{R_1 + R_2}{r_{\mathrm{conj}}}"
            caption="Eclipses occur whenever $b < 1$. Total/annular phases require $b < |R_1 - R_2|/(R_1 + R_2)$."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Boundary limits',
              items: [
                'Face-on ($i = 0^\\circ$): $b = r_{\\mathrm{conj}}/(R_1+R_2) > 1$ always; no eclipses occur.',
                'Edge-on ($i = 90^\\circ$): $b = 0$ at both conjunctions regardless of $e$ and $\\omega$.',
                'Circular ($e = 0$): both conjunctions share $r = a$ and identical $b = a\\cos i/(R_1+R_2)$.',
              ],
            },
            {
              heading: 'IOAA use cases',
              items: [
                'Finding minimum inclination $i_{\\min}$ for primary vs. secondary eclipses in eccentric binaries.',
                'Explaining single-eclipse systems where only periastron conjunction crosses the star.',
              ],
            },
            {
              heading: 'Common pitfalls',
              items: [
                'Applying circular $b = (a/R_*)\\cos i$ to eccentric systems.',
                'Flipping the sign of $e\\sin\\omega$ between transit and occultation.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="binary-sky-geometry" />

      <BinarySampleProblemCard problem={BINARY_SAMPLE_PROBLEMS['binary-sky-geometry']} />
    </div>
  );
}
