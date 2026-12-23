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

export function BinaryRVCouplingPage() {
  const { state, observables: obs, updateState } = useBinaryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 6 of 8 · Binaries</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Coupled Radial Velocities & Mass-Function Inversion
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Barycentric Doppler curves $v_{r,1}, v_{r,2}$ cross systemic velocity $\gamma$ at the eclipsing conjunctions—**not** at RV extrema. Combining $K_1, K_2$ with inclination $i$ from the light curve breaks the $\sin^3 i$ mass degeneracy." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Semi-amplitudes', symbolTex: 'K_1, K_2', value: `${obs.k1Kms.toFixed(1)}, ${obs.k2Kms.toFixed(1)}`, subtext: 'km/s · $K_1/K_2 = q$' },
          { label: 'Mass ratio', symbolTex: 'q = m_2/m_1', value: state.qMassRatio.toFixed(2), subtext: 'Independent of $i, e$' },
          { label: 'Component masses', symbolTex: 'm_1, m_2', value: `${obs.m1Solar.toFixed(2)}, ${obs.m2Solar.toFixed(2)}`, subtext: '$M_\\odot$ (exact with $i$)' },
          { label: 'SB1 mass func.', symbolTex: 'f(m)', value: `${obs.massFunction1Solar.toFixed(3)}`, subtext: '$M_\\odot$ (from $K_1$ alone)' },
        ]}
      />

      <LimitAlertList limits={obs.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BinarySynchronizedPanels />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-4">
            <SliderControl id="rv-q" label="Mass ratio" symbolTex="q = m_2/m_1" value={state.qMassRatio} min={0.1} max={1.4} step={0.05} onChange={(qMassRatio) => updateState({ qMassRatio })} />
            <SliderControl id="rv-p" label="Period" symbolTex="P" value={state.periodDays} min={0.8} max={20} step={0.2} unit=" d" onChange={(periodDays) => updateState({ periodDays })} />
            <SliderControl id="rv-a" label="Total axis" symbolTex="a" value={state.aTotalSolarRadii} min={6} max={40} step={0.5} unit=" R☉" onChange={(aTotalSolarRadii) => updateState({ aTotalSolarRadii })} />
            <SliderControl id="rv-i" label="Inclination" symbolTex="i" value={state.iDeg} min={0} max={90} step={0.5} unit="°" onChange={(iDeg) => updateState({ iDeg })} />
            <SliderControl id="rv-e" label="Eccentricity" symbolTex="e" value={state.e} min={0} max={0.8} step={0.01} onChange={(e) => updateState({ e })} />
            <SliderControl id="rv-g" label="Systemic velocity" symbolTex="\\gamma" value={state.gammaKms} min={-80} max={80} step={2} unit=" km/s" onChange={(gammaKms) => updateState({ gammaKms })} />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Linking Doppler semi-amplitudes to dynamical masses"
        lead="Spectroscopy alone measures only $m\sin^3 i$ and $a\sin i$. Pairing radial velocities with an eclipsing light curve pins down $i$, turning minimum masses into exact stellar masses."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="SB1 Mass Function"
            tex="f(m) = \frac{m_2^3 \sin^3 i}{(m_1 + m_2)^2} = \frac{P K_1^3 (1 - e^2)^{3/2}}{2\pi G}"
            caption="Equals the exact companion mass $m_2$ only in the extreme limit $i = 90^\circ$ and $m_1 \to 0$."
          />
          <FormulaCard
            title="SB2 Semimajor Axis Integral"
            tex="(a_1 + a_2)\sin i = \frac{P}{2\pi}\sqrt{1 - e^2}\,(K_1 + K_2), \qquad \frac{K_1}{K_2} = \frac{m_2}{m_1}"
            caption="Always keep the $\sqrt{1 - e^2}$ factor for eccentric orbits—dropping it overestimates $a$ and $m$."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Phase alignment check',
              items: [
                'Watch the vertical dashed lines linking the Light Curve and RV Curve: mid-eclipses align with $v_r = \\gamma$ crossings (for $e = 0$ exact; shifted by $K e\\cos\\omega$ when $e > 0$).',
                'For circular orbits, RV extrema occur exactly a quarter-period ($0.25\\,P$) away from eclipses.',
              ],
            },
            {
              heading: 'Common pitfalls',
              items: [
                'Confusing RV extrema (max redshift/blueshift) with conjunctions.',
                'Forgetting $(1 - e^2)^{3/2}$ in the mass function $f(m)$.',
              ],
            },
            {
              heading: 'Diagnostic anomalies',
              items: [
                'If photometric mid-eclipses slowly drift relative to RV crossings over years, check for apsidal precession or a distant third-body light-time effect.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="binary-rv-coupling" />

      <BinarySampleProblemCard problem={BINARY_SAMPLE_PROBLEMS['binary-rv-coupling']} />
    </div>
  );
}
