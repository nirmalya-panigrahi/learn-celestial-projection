import { usePhotometryState } from '../../context/PhotometryStateContext';
import { BouguerExtinctionPlot } from '../../components/graphics/PhotometryViews';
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

export function PhotometryExtinctionPage() {
  const { state, observables: obs, updateState } = usePhotometryState();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-amber-700">Photometry · Concept 3 of 8 · Atmosphere</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Atmospheric Extinction, Airmass & Zero-Points
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Ground-based photometry dims linearly with **airmass** $X$ along the Bouguer line $m_{\mathrm{obs}} = m_0 + k_\lambda X$. Near the horizon ($z \ge 70^\circ$), the flat-slab approximation $X = \sec z$ breaks down and must be replaced by spherical-shell geometry." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          {
            label: 'Observed mag',
            symbolTex: 'm_{\\mathrm{obs}}',
            value: obs.mObsYoung.toFixed(3),
            subtext: `sec z gives ${obs.mObsPlane.toFixed(3)}`,
          },
          {
            label: 'Airmass (Young)',
            symbolTex: 'X_{\\mathrm{Young}}',
            value: obs.airmassYoung.toFixed(3),
            subtext: `sec z = ${obs.airmassSecZ.toFixed(3)}`,
          },
          {
            label: 'Transmission',
            symbolTex: 'F/F_0',
            value: `${(obs.fluxTransmission * 100).toFixed(1)}%`,
            subtext: `Δm = ${(obs.mObsYoung - state.m0True).toFixed(3)} mag`,
          },
          {
            label: 'Photon noise',
            symbolTex: '\\sigma_m',
            value: `±${obs.magUncertaintyFromSNR.toFixed(4)}`,
            subtext: `SNR = ${state.snrTarget}`,
          },
        ]}
      />

      <LimitAlertList limits={obs.extinctionLimits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <BouguerExtinctionPlot state={state} obs={obs} />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Observing conditions</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ m0True: 8.1, kExtinction: 0.28, zenithDeg: 30, snrTarget: 100 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Good V-band site
              </button>
              <button
                type="button"
                onClick={() => updateState({ m0True: 8.1, kExtinction: 0.55, zenithDeg: 45, snrTarget: 60 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Dusty / B-band
              </button>
              <button
                type="button"
                onClick={() => updateState({ m0True: 8.1, kExtinction: 0.28, zenithDeg: 82, snrTarget: 100 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Low horizon (82°)
              </button>
              <button
                type="button"
                onClick={() => updateState({ m0True: 8.1, kExtinction: 0.08, zenithDeg: 40, snrTarget: 500 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Near-IR dry peak
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="ext-m0"
              label="True magnitude"
              symbolTex="m_0"
              value={state.m0True}
              min={0}
              max={18}
              step={0.1}
              onChange={(m0True) => updateState({ m0True })}
            />
            <SliderControl
              id="ext-k"
              label="Extinction coeff."
              symbolTex="k_\lambda"
              value={state.kExtinction}
              min={0.02}
              max={0.8}
              step={0.01}
              unit=" mag/X"
              onChange={(kExtinction) => updateState({ kExtinction })}
            />
            <SliderControl
              id="ext-z"
              label="Zenith distance"
              symbolTex="z"
              value={state.zenithDeg}
              min={0}
              max={88}
              step={1}
              unit="°"
              onChange={(zenithDeg) => updateState({ zenithDeg })}
            />
            <SliderControl
              id="ext-snr"
              label="Target SNR"
              symbolTex="\mathrm{SNR}"
              value={state.snrTarget}
              min={5}
              max={1000}
              step={5}
              onChange={(snrTarget) => updateState({ snrTarget })}
            />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Bouguer law, differential photometry & photon-noise floor"
        lead="Because Rayleigh scattering scales as $\lambda^{-4}$, extinction coefficient $k_\lambda$ rises sharply from infrared ($k_K \approx 0.05$) through visual ($k_V \approx 0.15\text{–}0.30$) to blue/UV ($k_U \approx 0.5\text{–}0.7$)."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Bouguer Extinction & Plane-Parallel Slope"
            tex="m_{\mathrm{obs}}(z) = m_0 + k_\lambda X(z), \qquad X(z) \approx \sec z = \frac{1}{\cos z} \;\;(z < 70^\circ)"
            caption="Plotting $m_{\mathrm{obs}}$ against $X$ yields slope $k_\lambda$ and $y$-intercept $m_0$ (the flux above Earth’s atmosphere)."
          />
          <FormulaCard
            title="Magnitude Uncertainty from Signal-to-Noise"
            tex="\sigma_m = \frac{2.5}{\ln 10} \cdot \frac{\sigma_F}{F} \approx \frac{1.0857}{\mathrm{SNR}}"
            caption="Detecting a $10\text{ mmag}$ ($0.01\text{ mag}$) exoplanet transit at $1\sigma$ requires $\mathrm{SNR} \gtrsim 109$; at $5\sigma$ requires $\mathrm{SNR} \gtrsim 543$."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Curved-atmosphere limit',
              items: [
                'At $z = 82^\\circ$, plane-parallel $\\sec z = 7.19$ overpredicts the true spherical-shell airmass ($X_{\\mathrm{Young}} \\approx 6.72$).',
                'At the geometric horizon ($z = 90^\\circ$), $\\sec z \\to \\infty$ whereas real airmass saturates near $X \\approx 32\\text{–}38$.',
              ],
            },
            {
              heading: 'Practical IOAA calibration',
              items: [
                'Differential photometry ($m_{\\mathrm{target}} - m_{\\mathrm{comp}}$) cancels first-order airmass extinction when stars sit close together on the sky.',
                "Color-dependent (second-order) extinction $k''_\\lambda (B-V) X$ matters when comparing hot and cool stars through wide blue filters.",
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="photometry-extinction" />

      <PhotometrySampleProblemCard problem={PHOTOMETRY_SAMPLE_PROBLEMS['photometry-extinction']} />
    </div>
  );
}
