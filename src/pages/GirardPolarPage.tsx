import { useMemo } from 'react';
import { useSpherePipeline, useSphereState } from '../context/SphereStateContext';
import { geodesicArc, radToDeg } from '../math/vec3';
import { CelestialSphere3D } from '../components/graphics/CelestialSphere3D';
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

export function GirardPolarPage() {
  const { state, updateState } = useSphereState();
  const { triangle: sol } = useSpherePipeline();

  const curves = useMemo(() => {
    const primary = [
      { id: 't-a', points: geodesicArc(sol.p2, sol.p3, 44), color: '#1D4ED8', width: 2.3 },
      { id: 't-b', points: geodesicArc(sol.p1, sol.p3, 44), color: '#1D4ED8', width: 2.3 },
      { id: 't-c', points: geodesicArc(sol.p1, sol.p2, 44), color: '#1D4ED8', width: 2.3 },
    ];
    if (!state.showPolarDual || sol.isDegenerate) return primary;
    return [
      ...primary,
      { id: 'p-a', points: geodesicArc(sol.polarP2, sol.polarP3, 44), color: '#0F766E', width: 1.9, alwaysDashed: true },
      { id: 'p-b', points: geodesicArc(sol.polarP1, sol.polarP3, 44), color: '#0F766E', width: 1.9, alwaysDashed: true },
      { id: 'p-c', points: geodesicArc(sol.polarP1, sol.polarP2, 44), color: '#0F766E', width: 1.9, alwaysDashed: true },
    ];
  }, [sol, state.showPolarDual]);

  const markers = useMemo(() => {
    const base = [
      { id: 'v1', position: sol.p1, label: 'V₁', color: '#1D4ED8' },
      { id: 'v2', position: sol.p2, label: 'V₂', color: '#1D4ED8' },
      { id: 'v3', position: sol.p3, label: 'V₃', color: '#1D4ED8' },
    ];
    if (!state.showPolarDual || sol.isDegenerate) return base;
    return [
      ...base,
      { id: 'pv1', position: sol.polarP1, label: 'V₁′', color: '#0F766E', radius: 4 },
      { id: 'pv2', position: sol.polarP2, label: 'V₂′', color: '#0F766E', radius: 4 },
      { id: 'pv3', position: sol.polarP3, label: 'V₃′', color: '#0F766E', radius: 4 },
    ];
  }, [sol, state.showPolarDual]);

  const polygons = useMemo(() => {
    if (sol.isDegenerate) return [];
    const list = [{ id: 'tri-main', vertices: [sol.p1, sol.p2, sol.p3], fill: '#1D4ED8', opacity: 0.18 }];
    if (state.showPolarDual) {
      list.push({ id: 'tri-polar', vertices: [sol.polarP1, sol.polarP2, sol.polarP3], fill: '#0F766E', opacity: 0.12 });
    }
    return list;
  }, [sol, state.showPolarDual]);

  const areaPct = Math.min(100, Math.max(0, sol.areaFraction * 100));

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 2 of 8 · Foundations</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Girard’s Excess Theorem and Polar Triangles
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="The interior angle sum of a spherical triangle always exceeds $\pi$. That excess $E = A+B+C-\pi$ directly measures solid angle $\Omega$ and links $T$ to its involutory polar dual $T'$." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Excess', symbolTex: 'E', value: `${sol.excessRad.toFixed(4)} rad`, subtext: `${radToDeg(sol.excessRad).toFixed(2)}°` },
          { label: 'Area', symbolTex: 'R^2 E', value: `${sol.area.toFixed(4)} sr·R²`, subtext: `Angle sum: ${radToDeg(sol.angleSumRad).toFixed(1)}°` },
          { label: 'Sphere fraction', symbolTex: 'E/4\\pi', value: `${areaPct.toFixed(2)}%`, subtext: `1 octant = 12.50%` },
          { label: 'Involution err', symbolTex: 'T\'\'=T', value: Number.isFinite(sol.involutionMaxErrorDeg) ? `${sol.involutionMaxErrorDeg.toExponential(1)}°` : 'undef', subtext: 'Same-side pole rule' },
        ]}
      />

      <LimitAlertList limits={sol.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <CelestialSphere3D
            title="Primary triangle T and polar dual T′"
            subtitle="Dashed green arcs join the same-side poles of each side of T"
            curves={curves}
            polygons={polygons}
            markers={markers}
            initialYawDeg={26}
            initialPitchDeg={24}
            size={440}
            legend={[
              { label: 'Primary triangle T (sides a, b, c)', color: '#1D4ED8' },
              { label: 'Polar triangle T′ (a′ = π − A)', color: '#0F766E' },
            ]}
          />

          {/* Clean area fraction meter */}
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">
                Solid angle coverage <MathFormula tex="E / (4\pi)" />
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {areaPct.toFixed(2)}% of celestial sphere
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-700 rounded-full transition-transform duration-150 origin-left"
                style={{ transform: `scaleX(${Math.max(0.005, Math.min(1, sol.areaFraction))})` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>0 (flat limit)</span>
              <span>π/2 (octant: 12.5%)</span>
              <span>4π (full sphere)</span>
            </div>
          </div>
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Geometry presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ v1: { lonDeg: 0, latDeg: 0 }, v2: { lonDeg: 90, latDeg: 0 }, v3: { lonDeg: 0, latDeg: 90 }, curvatureRadiusR: 1, showPolarDual: true })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Trirectangular
              </button>
              <button
                type="button"
                onClick={() => updateState({ v1: { lonDeg: -8, latDeg: 5 }, v2: { lonDeg: 8, latDeg: 5 }, v3: { lonDeg: 0, latDeg: 19 }, curvatureRadiusR: 1 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Small E → 0
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50">
            <span className="text-xs font-medium text-slate-800">Show polar dual triangle T′</span>
            <input
              type="checkbox"
              checked={state.showPolarDual}
              onChange={(e) => updateState({ showPolarDual: e.target.checked })}
              className="h-4 w-4 rounded accent-teal-700"
            />
          </label>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="gp-v1-lon"
              label="V₁ longitude"
              value={state.v1.lonDeg}
              min={-90}
              max={90}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v1: { ...state.v1, lonDeg } })}
            />
            <SliderControl
              id="gp-v2-lon"
              label="V₂ longitude"
              value={state.v2.lonDeg}
              min={-90}
              max={90}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v2: { ...state.v2, lonDeg } })}
            />
            <SliderControl
              id="gp-v3-lat"
              label="V₃ latitude"
              value={state.v3.latDeg}
              min={-75}
              max={89}
              step={1}
              unit="°"
              onChange={(latDeg) => updateState({ v3: { ...state.v3, latDeg } })}
            />
          </div>

          {/* Live duality verification table */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <div className="text-xs font-semibold text-slate-800">Live duality verification</div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] font-mono tabular-nums text-slate-700">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100">
                    <th className="py-1 text-left font-medium">Pair</th>
                    <th className="py-1 text-right font-medium">Side ′</th>
                    <th className="py-1 text-right font-medium">180° − Ang</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-50">
                    <td className="py-1">a′, A</td>
                    <td className="py-1 text-right">{radToDeg(sol.polarSides.a).toFixed(1)}°</td>
                    <td className="py-1 text-right">{Number.isFinite(sol.A) ? (180 - radToDeg(sol.A)).toFixed(1) : '—'}°</td>
                  </tr>
                  <tr className="border-b border-slate-50">
                    <td className="py-1">b′, B</td>
                    <td className="py-1 text-right">{radToDeg(sol.polarSides.b).toFixed(1)}°</td>
                    <td className="py-1 text-right">{Number.isFinite(sol.B) ? (180 - radToDeg(sol.B)).toFixed(1) : '—'}°</td>
                  </tr>
                  <tr>
                    <td className="py-1">c′, C</td>
                    <td className="py-1 text-right">{radToDeg(sol.polarSides.c).toFixed(1)}°</td>
                    <td className="py-1 text-right">{Number.isFinite(sol.C) ? (180 - radToDeg(sol.C)).toFixed(1) : '—'}°</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Proof sketch of Girard’s theorem & polar duality"
        lead="Extending the three great circles bounding $T$ partitions the full sphere of area $4\pi R^2$ into two congruent triangles $T$ and $-T$ plus six lunes whose overlap covers $T$ and $-T$ three times."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Girard’s Spherical Excess Formula"
            tex="E = (A + B + C) - \pi, \qquad \mathrm{Area}(T) = R^2 E"
            caption="A lune of angle $A$ has area $2 A R^2$. Summing the three double-lunes gives $4(A+B+C)R^2 = 4\pi R^2 + 4\,\mathrm{Area}(T)$."
          />
          <FormulaCard
            title="Polar Triangle Duality Identities"
            tex="a' = \pi - A,\quad b' = \pi - B,\quad c' = \pi - C \qquad A' = \pi - a,\quad B' = \pi - b,\quad C' = \pi - c"
            caption="Pick $V_1'$ as the pole of great circle $V_2 V_3$ lying in the same open hemisphere as $V_1$ ($\hat{V}_1' \cdot \hat{V}_1 > 0$)."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Why polarity simplifies proofs',
              items: [
                'Replacing $(a,b,c,A,B,C)$ by $(\\pi-A, \\pi-B, \\pi-C, \\pi-a, \\pi-b, \\pi-c)$ turns the side law of cosines directly into the angle law of cosines.',
                'Any angle-only inequality or constraint on $T$ transforms into an equivalent side-only constraint on $T\'$.',
                'Duality is strictly involutory: taking the polar triangle twice recovers $T\'\' = T$.',
              ],
            },
            {
              heading: 'Solid-angle applications',
              items: [
                'Compute the exact steradian patch bounded by three RA/Dec or ecliptic great circles.',
                'Trirectangular octant ($A=B=C=\\pi/2$): $E = \\pi/2$, area $= \\frac{1}{8}(4\\pi R^2)$, and $T$ is self-polar ($T\' = T$).',
                'Converting to square degrees uses $1\\text{ sr} = (180/\\pi)^2 \\approx 3282.806\\text{ deg}^2$.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Forgetting to multiply $E$ (in radians) by $R^2$ when computing surface area rather than solid angle.',
                'Choosing the antipodal pole for a side of $T$, which breaks the $a\' = \\pi - A$ identity.',
                'Assuming $E \\le \\pi$: valid non-degenerate spherical triangles can have excess up to $4\\pi$.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="girard-polar" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS['girard-polar']} />
    </div>
  );
}
