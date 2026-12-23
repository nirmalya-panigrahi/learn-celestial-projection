import { useSpherePipeline, useSphereState } from '../context/SphereStateContext';
import { ParallaxDiagram, ParallaxErrorCurve } from '../components/graphics/ParallaxDiagram';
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

export function ParallaxPage() {
  const { state, updateState } = useSphereState();
  const { parallax: sol } = useSpherePipeline();

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 7 of 8 · Parallax</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Diurnal Parallax, Apparent Zenith Shift & Horizon Dip
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Shifting the origin from Earth’s center $O$ to an observer $S$ on the surface displaces nearby bodies **away from the zenith** ($z' \ge z$) according to the exact sine law on $\triangle OSM$." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Horiz. parallax', symbolTex: '\\pi_0', value: `${sol.horizontalParallaxArcmin.toFixed(2)}′`, subtext: `${sol.horizontalParallaxDeg.toFixed(3)}°` },
          { label: 'Exact shift', symbolTex: "z'-z", value: `${sol.shiftExactArcmin.toFixed(2)}′`, subtext: `z′ = ${sol.apparentZenithDeg.toFixed(2)}°` },
          { label: 'Approx error', value: `${sol.approxErrorArcsec.toFixed(1)}″`, subtext: 'Exact − π₀ sin z' },
          { label: 'Horizon dip', symbolTex: '\\theta_{\\text{dip}}', value: `${sol.dipArcmin.toFixed(2)}′`, subtext: `Elev: ${sol.elevationMeters.toFixed(0)} m` },
        ]}
      />

      <LimitAlertList limits={sol.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <ParallaxDiagram solution={sol} />
          <ParallaxErrorCurve parallaxRatio={state.parallaxRatio} />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Body distance presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ parallaxRatio: 0.0166, trueZenithDeg: 58 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Moon (mean)
              </button>
              <button
                type="button"
                onClick={() => updateState({ parallaxRatio: 0.14, trueZenithDeg: 65 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close LEO / Neo
              </button>
              <button
                type="button"
                onClick={() => updateState({ parallaxRatio: 0.0, trueZenithDeg: 58 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Star (ρ → ∞)
              </button>
              <button
                type="button"
                onClick={() => updateState({ trueZenithDeg: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Zenith (z = 0°)
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="px-ratio"
              label="Distance ratio"
              symbolTex="R_{\\text{obs}}/\\rho"
              value={state.parallaxRatio}
              min={0}
              max={0.25}
              step={0.002}
              formatValue={(v) => `${v.toFixed(3)}`}
              hint={sol.distanceEarthRadii ? `ρ = ${sol.distanceEarthRadii.toFixed(1)} R⊕` : 'ρ = ∞'}
              onChange={(parallaxRatio) => updateState({ parallaxRatio })}
            />
            <SliderControl
              id="px-zenith"
              label="True zenith distance"
              symbolTex="z"
              value={state.trueZenithDeg}
              min={0}
              max={90}
              step={0.5}
              unit="°"
              onChange={(trueZenithDeg) => updateState({ trueZenithDeg })}
            />
            <SliderControl
              id="px-elev"
              label="Observer elevation"
              symbolTex="h_{\\text{elev}}"
              value={state.elevationMeters}
              min={0}
              max={8000}
              step={100}
              unit=" m"
              onChange={(elevationMeters) => updateState({ elevationMeters })}
            />
            <SliderControl
              id="px-lat"
              label="Geodetic latitude"
              symbolTex="\\phi_g"
              value={state.observerLatDeg}
              min={-90}
              max={90}
              step={1}
              unit="°"
              onChange={(observerLatDeg) => updateState({ observerLatDeg })}
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50">
            <span className="text-xs font-medium text-slate-800">Oblate Earth (WGS84 flattening)</span>
            <input
              type="checkbox"
              checked={state.oblateEarthEnabled}
              onChange={(e) => updateState({ oblateEarthEnabled: e.target.checked })}
              className="h-4 w-4 rounded accent-blue-700"
            />
          </label>

          {state.oblateEarthEnabled && (
            <div className="text-xs font-mono tabular-nums text-slate-700 space-y-1">
              <div className="flex justify-between">
                <span className="font-sans text-slate-500">
                  Geocentric lat <MathFormula tex="\phi_c" />
                </span>
                <span>{sol.geocentricLatDeg.toFixed(3)}°</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-slate-500">
                  Deflection <MathFormula tex="\phi_g - \phi_c" />
                </span>
                <span>{sol.verticalDeflectionDeg.toFixed(3)}°</span>
              </div>
            </div>
          )}
        </aside>
      </div>

      <ConceptNotes
        title="Exact parallax triangle vs. small-angle shortcuts"
        lead="Applying the Law of Sines directly to the Earth-observer-body triangle $\triangle OSM$ relates true geocentric zenith distance $z$ to apparent topocentric zenith distance $z'$ without approximation."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Exact Diurnal Parallax Relations"
            tex="\sin(z' - z) = \frac{R_{\text{obs}}}{\rho}\sin z' \iff \tan(z' - z) = \frac{r\sin z}{1 - r\cos z}"
            caption="The $\tan$ form solves $p = z' - z$ explicitly from true $z$ and $r = R_{\text{obs}}/\rho$ with zero iteration error."
          />
          <FormulaCard
            title="Geometric Horizon Dip"
            tex="\cos\theta_{\text{dip}} = \frac{R_E}{R_E + h_{\text{elev}}} \approx 1 - \frac{h_{\text{elev}}}{R_E} \implies \theta_{\text{dip}} \approx \sqrt{\frac{2 h_{\text{elev}}}{R_E}}"
            caption="Observers above sea level see slightly below the astronomical horizon ($z_{\text{app,horizon}} = 90^\circ + \theta_{\text{dip}}$)."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Core invariants',
              items: [
                'For a spherical Earth, displacement lies strictly inside the vertical circle: **azimuth is invariant**.',
                'Apparent zenith distance satisfies $z\' \\ge z$ (body always appears lower in altitude).',
                'Shift vanishes at the zenith ($z = 0^\\circ$) and reaches its maximum $\\pi_0 = \\arcsin(R_{\\text{obs}}/\\rho)$ at the horizon.',
              ],
            },
            {
              heading: 'Degenerate limits',
              items: [
                'Distant stars ($\\rho \\to \\infty$): $R_{\\text{obs}}/\\rho \\to 0$ and diurnal parallax vanishes.',
                'Zenith ($z = 0^\\circ$): $O, S, M$ are collinear, so $z\' = z = 0^\\circ$.',
                'Oblate Earth: astronomical normal differs from geocentric radius by $\\phi_g - \\phi_c \\le 0.19^\\circ$ (peaks near $45^\\circ$).',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Adding $\\pi_0\\sin z$ instead of the exact formula for close asteroids or high-precision lunar contacts.',
                'Assuming azimuth remains constant once Earth’s oblateness is turned on.',
                'Confusing geocentric parallax (diurnal) with heliocentric annual parallax.',
              ],
            },
          ]}
        />

        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <MathFormula
            tex={`\\tan(z' - z) = \\frac{${sol.parallaxRatio.toFixed(4)}\\sin(${sol.trueZenithDeg.toFixed(1)}^\\circ)}{1 - ${sol.parallaxRatio.toFixed(4)}\\cos(${sol.trueZenithDeg.toFixed(1)}^\\circ)} \\implies z' - z = ${sol.shiftExactDeg.toFixed(4)}^\\circ = ${sol.shiftExactArcmin.toFixed(2)}'`}
            display
          />
        </div>
      </ConceptNotes>

      <ConceptDeepDive pageId="parallax" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS.parallax} />
    </div>
  );
}
