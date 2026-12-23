import { usePhotometryState } from '../../context/PhotometryStateContext';
import { FILTER_BANDS } from '../../math/photometryEngine';
import { PlanckSpectrumChart } from '../../components/graphics/PhotometryViews';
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

export function PhotometryBlackbodyPage() {
  const { state, observables: obs, updateState } = usePhotometryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 2 of 8 · Spectra</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Blackbody Spectra, Filter Bands & Color Index
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Bolometric flux scales steeply as $T^4$, yet real telescopes measure through **narrow passbands** ($U, B, V, R, I, K$). Short wavelengths sample the exponential **Wien** tail, while infrared wavelengths flatten toward the linear **Rayleigh–Jeans** limit." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          {
            label: `${obs.activeFilter.code}-band ratio`,
            symbolTex: `B_{\\mathrm{${obs.activeFilter.code}}}(T_2)/B_{\\mathrm{${obs.activeFilter.code}}}(T_1)`,
            value: `${(obs.bandRatioJ2OverJ1 * 100).toFixed(obs.bandRatioJ2OverJ1 < 0.1 ? 2 : 1)}%`,
            subtext: `λ = ${obs.activeFilter.lambdaNm} nm`,
          },
          {
            label: 'Bolometric ratio',
            symbolTex: '(T_2/T_1)^4',
            value: `${(obs.bolometricRatioJ2OverJ1 * 100).toFixed(2)}%`,
            subtext: 'Stefan–Boltzmann',
          },
          {
            label: 'Wien peaks',
            symbolTex: '\\lambda_{\\max}',
            value: `${Math.round(obs.wienPeak1Nm)} / ${Math.round(obs.wienPeak2Nm)} nm`,
            subtext: 'Primary / secondary',
          },
          {
            label: 'Color index (est.)',
            symbolTex: 'B-V',
            value: `${obs.colorBV1 >= 0 ? '+' : ''}${obs.colorBV1.toFixed(2)} / ${obs.colorBV2 >= 0 ? '+' : ''}${obs.colorBV2.toFixed(2)}`,
            subtext: 'Ballesteros (2012)',
          },
        ]}
      />

      <LimitAlertList limits={obs.blackbodyLimits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <PlanckSpectrumChart
            state={state}
            obs={obs}
            onSelectBand={(activeBand) => updateState({ activeBand })}
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Active filter band</div>
            <div className="grid grid-cols-3 gap-1.5">
              {FILTER_BANDS.map((band) => {
                const active = band.code === state.activeBand;
                return (
                  <button
                    key={band.code}
                    type="button"
                    onClick={() => updateState({ activeBand: band.code })}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {band.code} <span className={active ? 'text-slate-300' : 'text-slate-400'}>({band.lambdaNm})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">Spectral type pairs</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ t1Kelvin: 10000, t2Kelvin: 5000, activeBand: 'K' })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                A0V + K2V (IR)
              </button>
              <button
                type="button"
                onClick={() => updateState({ t1Kelvin: 10000, t2Kelvin: 5000, activeBand: 'B' })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                A0V + K2V (Blue)
              </button>
              <button
                type="button"
                onClick={() => updateState({ t1Kelvin: 5772, t2Kelvin: 3500, activeBand: 'V' })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Sun + M2V
              </button>
              <button
                type="button"
                onClick={() => updateState({ t1Kelvin: 25000, t2Kelvin: 10000, activeBand: 'U' })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                B1V + A0V (UV)
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="bb-t1"
              label="Primary temperature"
              symbolTex="T_1"
              value={state.t1Kelvin}
              min={2500}
              max={30000}
              step={100}
              unit=" K"
              onChange={(t1Kelvin) => updateState({ t1Kelvin })}
            />
            <SliderControl
              id="bb-t2"
              label="Secondary temperature"
              symbolTex="T_2"
              value={state.t2Kelvin}
              min={2500}
              max={30000}
              step={100}
              unit=" K"
              onChange={(t2Kelvin) => updateState({ t2Kelvin })}
            />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Planck function limits & why eclipse depths depend on wavelength"
        lead="Using the dimensionless photon energy $x = hc/(\lambda k_B T)$, the exact same pair of stars can show a tiny secondary eclipse in $B$ and a deep one in $K$—a prime multi-band probe of temperature ratios."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Exact Planck Surface-Brightness Ratio"
            tex="\frac{B_\lambda(T_2)}{B_\lambda(T_1)} = \frac{e^{hc/(\lambda k_B T_1)} - 1}{e^{hc/(\lambda k_B T_2)} - 1}, \qquad \lambda_{\max} T = 2.898 \times 10^6\text{ nm}\cdot\text{K}"
            caption="Constant $hc/k_B = 1.4388 \times 10^7\text{ nm}\cdot\text{K}$. The $\lambda^{-5}$ prefactor cancels cleanly at fixed filter wavelength."
          />
          <FormulaCard
            title="Wien vs. Rayleigh–Jeans Asymptotics"
            tex="\frac{B_\lambda(T_2)}{B_\lambda(T_1)} \;\approx\; \begin{cases} \exp\!\left[\frac{hc}{\lambda k_B}\!\left(\frac{1}{T_1} - \frac{1}{T_2}\right)\right] & x \gg 1\;\text{(Wien)} \\[6pt] T_2 / T_1 & x \ll 1\;\text{(Rayleigh–Jeans)} \end{cases}"
            caption="Color index $B - V = m_B - m_V$ shifts negative (bluer) for hot stars and positive (redder) for cool stars."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Observational connection to binaries',
              items: [
                'Multi-band eclipse depth ratio $\\delta_{\\mathrm{sec}}/\\delta_{\\mathrm{pri}} = B_\\lambda(T_2)/B_\\lambda(T_1)$ breaks temperature–radius degeneracies.',
                'Cool brown-dwarf or M-dwarf companions appear almost invisible in optical $U/B$ light but brighten sharply in near-IR $K$ band.',
              ],
            },
            {
              heading: 'Common mistakes',
              items: [
                'Applying Stefan–Boltzmann $(T_2/T_1)^4$ to a single filter band—it matches Planck only near one crossover wavelength (here near $V$ for A0+K2).',
                'Confusing Wien’s peak in wavelength ($\\lambda_{\\max} \\propto T^{-1}$) with the peak in frequency ($\\nu_{\\max} \\propto T$).',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="photometry-blackbody" />

      <PhotometrySampleProblemCard problem={PHOTOMETRY_SAMPLE_PROBLEMS['photometry-blackbody']} />
    </div>
  );
}
