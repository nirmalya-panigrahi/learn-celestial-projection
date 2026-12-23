import { useSpherePipeline, useSphereState } from '../context/SphereStateContext';
import { BesselianDiskPlane, EclipseConeDiagram } from '../components/graphics/EclipseDiagram';
import { MathFormula, MathProse } from '../components/MathText';
import { ConceptDeepDive } from '../components/ConceptDeepDive';
import { SampleProblemCard } from '../components/SampleProblemCard';
import { SAMPLE_PROBLEMS } from '../data/sampleProblems';
import {
  ConceptNotes,
  DetailListGrid,
  FormulaCard,
  LimitAlertList,
  ReadoutStrip,
  SliderControl,
} from '../components/ui/ControlPrimitives';

export function EclipsePage() {
  const { state, updateState } = useSphereState();
  const { eclipse: sol } = useSpherePipeline();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 8 of 8 · Eclipses</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Shadow Cones, Node Limits & Contact Mechanics
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Whether a central solar eclipse is **total**, **hybrid**, or **annular** hinges on whether the converging umbra vertex $L_u$ extends past Earth’s surface ($\rho - R_E$) and whether ecliptic latitude $|\beta|$ stays inside $r_\odot + r_{\mathrm{M}}$." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Regime', value: sol.regime.replace('_', ' '), subtext: `$L_u = ${(sol.umbraLengthKm / 1000).toFixed(1)}$k km` },
          { label: 'Angular radii', symbolTex: 'r_\\odot, r_{\\mathrm{M}}', value: `${sol.sunAngularRadiusArcmin.toFixed(2)}′, ${sol.moonEffectiveAngularRadiusArcmin.toFixed(2)}′`, subtext: `Geo $r_{\\mathrm{M}} = ${sol.moonGeoAngularRadiusArcmin.toFixed(2)}'$` },
          { label: 'Contacts', symbolTex: 'r_1 \\pm r_2', value: `${sol.externalContactArcmin.toFixed(1)}′ / ${sol.internalContactArcmin.toFixed(1)}′`, subtext: `$\\Delta = ${sol.separationArcmin.toFixed(1)}'$` },
          { label: 'Magnitude', value: sol.magnitude.toFixed(3), subtext: `Obsc: ${(sol.obscurationAreaFraction * 100).toFixed(1)}%` },
        ]}
      />

      <LimitAlertList limits={sol.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <EclipseConeDiagram solution={sol} />
          <BesselianDiskPlane solution={sol} />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Eclipse regime presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ eclipseLunarDistKm: 363000, eclipseNodeLatDeg: 0, eclipseTopocentricAug: true })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Total (perigee)
              </button>
              <button
                type="button"
                onClick={() => updateState({ eclipseLunarDistKm: 404000, eclipseNodeLatDeg: 0, eclipseTopocentricAug: true })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Annular (apogee)
              </button>
              <button
                type="button"
                onClick={() => updateState({ eclipseLunarDistKm: 379600, eclipseNodeLatDeg: 0, eclipseTopocentricAug: true })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Hybrid limit
              </button>
              <button
                type="button"
                onClick={() => updateState({ eclipseLunarDistKm: 372000, eclipseNodeLatDeg: 0.72, eclipseTopocentricAug: true })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Outside node
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="ec-dist"
              label="Lunar distance"
              symbolTex="\\rho_{\\mathrm{M}}"
              value={state.eclipseLunarDistKm}
              min={356000}
              max={408000}
              step={500}
              formatValue={(v) => `${(v / 1000).toFixed(1)}k km`}
              hint={sol.umbraGapAtEarthSurfaceKm >= 0 ? 'Umbra reaches ground' : 'Vertex stops short'}
              onChange={(eclipseLunarDistKm) => updateState({ eclipseLunarDistKm })}
            />
            <SliderControl
              id="ec-beta"
              label="Ecliptic latitude"
              symbolTex="\\beta"
              value={state.eclipseNodeLatDeg}
              min={-1.2}
              max={1.2}
              step={0.01}
              unit="°"
              hint={`Limit ±${sol.maxCentralNodeLatDeg.toFixed(2)}°`}
              onChange={(eclipseNodeLatDeg) => updateState({ eclipseNodeLatDeg })}
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50">
            <span className="text-xs font-medium text-slate-800">Topocentric lunar augmentation</span>
            <input
              type="checkbox"
              checked={state.eclipseTopocentricAug}
              onChange={(e) => updateState({ eclipseTopocentricAug: e.target.checked })}
              className="h-4 w-4 rounded accent-blue-700"
            />
          </label>

          <div className="border-t border-slate-100 pt-4 text-xs font-mono tabular-nums text-slate-700 space-y-1.5">
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">
                Signed <MathFormula tex="\alpha_u" />
              </span>
              <span>{sol.alphaUmbraDeg.toFixed(4)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">
                Penumbra <MathFormula tex="\alpha_p" />
              </span>
              <span>{sol.alphaPenumbraDeg.toFixed(4)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">
                Umbra tip gap (<MathFormula tex="L_u - d" />)
              </span>
              <span>{sol.umbraGapAtEarthSurfaceKm.toFixed(0)} km</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">Common chord length</span>
              <span>{sol.chordLengthArcmin.toFixed(2)}′</span>
            </div>
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Cone frustum semi-angles & Besselian tangency conditions"
        lead="For solar radius $R_\odot$, lunar radius $R_{\mathrm{M}}$, and separation $D_{sm}$, similar triangles yield both shadow cone angles and exact vertex lengths directly."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Umbra & Penumbra Semi-Angles"
            tex="\alpha_u = \frac{R_{\mathrm{M}} - R_\odot}{D_{sm}} < 0, \qquad \alpha_p = \frac{R_{\mathrm{M}} + R_\odot}{D_{sm}} > 0"
            caption="Umbra length behind the Moon is $L_u = \dfrac{R_{\mathrm{M}} D_{sm}}{R_\odot - R_{\mathrm{M}}}$. Totality requires $L_u > \rho_{\mathrm{M}} - R_E$."
          />
          <FormulaCard
            title="Contact Tangency Conditions"
            tex="\text{External (C1, C4): } \Delta = r_\odot + r_{\mathrm{M}} \qquad \text{Internal (C2, C3): } \Delta = |r_\odot - r_{\mathrm{M}}|"
            caption="Eclipse magnitude measures the fraction of solar diameter covered: $M = \dfrac{r_\odot + r_{\mathrm{M}} - \Delta}{2 r_\odot}$."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Geometric invariants',
              items: [
                'External tangency ($C_1, C_4$) occurs exactly at separation $\\Delta = r_1 + r_2$.',
                'Internal tangency ($C_2, C_3$) occurs exactly at separation $\\Delta = |r_1 - r_2|$.',
                'Eclipse magnitude exceeds $1.0$ during totality (and equals $1.0$ at grazing hybrid tangency).',
              ],
            },
            {
              heading: 'Boundary & hybrid limits',
              items: [
                'Equal apparent radii ($r_{\\mathrm{M}} = r_\\odot$): totality/annularity collapses to zero duration at the vertex.',
                'Central eclipse ($\\beta = 0^\\circ$): longest duration and symmetric ingress/egress chord timings.',
                'Try turning off topocentric augmentation around $\\rho_{\\mathrm{M}} \\approx 379\\text{k km}$ to see how $R_E$ flips annular to total.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Using geocentric lunar radius without subtracting $R_E$ for the sub-lunar site.',
                'Forgetting the negative sign of $(R_{\\mathrm{M}} - R_\\odot)$ when testing if the umbra reaches Earth.',
                'Treating eclipse seasons as fixed calendar months while ignoring nodal regression ($P_\\Omega \\approx 18.6\\text{ yr}$).',
              ],
            },
          ]}
        />

        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <MathFormula
            tex={`L_u = ${sol.umbraLengthKm.toFixed(0)}\\text{ km}, \\quad d_{\\text{surf}} = ${(sol.lunarDistKm - 6371).toFixed(0)}\\text{ km} \\implies L_u - d_{\\text{surf}} = ${sol.umbraGapAtEarthSurfaceKm.toFixed(0)}\\text{ km}`}
            display
          />
        </div>
      </ConceptNotes>

      <ConceptDeepDive pageId="eclipses" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS.eclipses} />
    </div>
  );
}
