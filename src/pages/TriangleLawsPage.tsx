import { useMemo } from 'react';
import { useSpherePipeline, useSphereState } from '../context/SphereStateContext';
import { geodesicArc, radToDeg } from '../math/vec3';
import { CelestialSphere3D } from '../components/graphics/CelestialSphere3D';
import { ProjectionPlane2D } from '../components/graphics/ProjectionPlane2D';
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

export function TriangleLawsPage() {
  const { state, updateState } = useSphereState();
  const { triangle: sol } = useSpherePipeline();

  const triangleCurves = useMemo(
    () => [
      { id: 'side-a', points: geodesicArc(sol.p2, sol.p3, 48), color: '#1D4ED8', width: 2.3 },
      { id: 'side-b', points: geodesicArc(sol.p1, sol.p3, 48), color: '#0F766E', width: 2.3 },
      { id: 'side-c', points: geodesicArc(sol.p1, sol.p2, 48), color: '#B45309', width: 2.3 },
    ],
    [sol.p1, sol.p2, sol.p3],
  );

  const markers = useMemo(
    () => [
      { id: 'v1', position: sol.p1, label: 'V₁ (A)', color: '#1D4ED8' },
      { id: 'v2', position: sol.p2, label: 'V₂ (B)', color: '#0F766E' },
      { id: 'v3', position: sol.p3, label: 'V₃ (C)', color: '#B45309' },
    ],
    [sol.p1, sol.p2, sol.p3],
  );

  const applyPreset = (kind: 'general' | 'right' | 'quadrantal' | 'collinear') => {
    if (kind === 'general') {
      updateState({ v1: { lonDeg: -35, latDeg: 12 }, v2: { lonDeg: 38, latDeg: 8 }, v3: { lonDeg: 8, latDeg: 62 }, curvatureRadiusR: 1 });
    } else if (kind === 'right') {
      updateState({ v1: { lonDeg: 0, latDeg: 0 }, v2: { lonDeg: 55, latDeg: 0 }, v3: { lonDeg: 0, latDeg: 48 }, curvatureRadiusR: 1 });
    } else if (kind === 'quadrantal') {
      updateState({ v1: { lonDeg: 0, latDeg: 0 }, v2: { lonDeg: 90, latDeg: 0 }, v3: { lonDeg: 28, latDeg: 52 }, curvatureRadiusR: 1 });
    } else {
      updateState({ v1: { lonDeg: -40, latDeg: 0 }, v2: { lonDeg: 10, latDeg: 0 }, v3: { lonDeg: 65, latDeg: 0 }, curvatureRadiusR: 1 });
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 1 of 8 · Foundations</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Spherical Laws of Cosines, Sines, and Four-Parts Formula
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Sides $a, b, c$ are central angles subtended by great-circle arcs; dihedral angles $A, B, C$ are angles between tangent planes at vertices $V_1, V_2, V_3$." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Side', symbolTex: 'a', value: `${radToDeg(sol.a).toFixed(2)}°`, subtext: `Euclid: ${sol.euclideanSideADeg.toFixed(2)}°` },
          { label: 'Side', symbolTex: 'b', value: `${radToDeg(sol.b).toFixed(2)}°`, subtext: `Angle B = ${Number.isFinite(sol.B) ? `${radToDeg(sol.B).toFixed(1)}°` : 'undef'}` },
          { label: 'Side', symbolTex: 'c', value: `${radToDeg(sol.c).toFixed(2)}°`, subtext: `Angle C = ${Number.isFinite(sol.C) ? `${radToDeg(sol.C).toFixed(1)}°` : 'undef'}` },
          { label: 'Angle', symbolTex: 'A', value: Number.isFinite(sol.A) ? `${radToDeg(sol.A).toFixed(2)}°` : 'undef', subtext: `Δ(sph−Euc) = ${sol.sphericalMinusEuclideanADeg.toFixed(2)}°` },
        ]}
      />

      <LimitAlertList limits={sol.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <CelestialSphere3D
            title="Geodesic triangle on S²"
            subtitle="Great-circle sides opposite A, B, C"
            curves={triangleCurves}
            polygons={sol.isDegenerate ? [] : [{ id: 'tri', vertices: [sol.p1, sol.p2, sol.p3], fill: '#1D4ED8', opacity: 0.14 }]}
            markers={markers}
            arcLabels={[
              { id: 'la', from: sol.p2, to: sol.p3, label: 'a', color: '#1D4ED8' },
              { id: 'lb', from: sol.p1, to: sol.p3, label: 'b', color: '#0F766E' },
              { id: 'lc', from: sol.p1, to: sol.p2, label: 'c', color: '#B45309' },
            ]}
            initialYawDeg={18}
            initialPitchDeg={24}
          />
          <ProjectionPlane2D
            title="Synced 2D projection plane"
            subtitle="Shared SphereState projection mode"
            center={{ lonDeg: 5, latDeg: 28 }}
            mode={state.projectionMode}
            curves={triangleCurves}
            markers={markers}
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Triangle presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'general', label: 'Oblique' },
                { id: 'right', label: 'Right (90°)' },
                { id: 'quadrantal', label: 'Quadrantal' },
                { id: 'collinear', label: 'Collinear' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id as 'general' | 'right' | 'quadrantal' | 'collinear')}
                  className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="v1-lon"
              label="Vertex V₁ longitude"
              value={state.v1.lonDeg}
              min={-90}
              max={90}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v1: { ...state.v1, lonDeg } })}
            />
            <SliderControl
              id="v2-lon"
              label="Vertex V₂ longitude"
              value={state.v2.lonDeg}
              min={-90}
              max={90}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v2: { ...state.v2, lonDeg } })}
            />
            <SliderControl
              id="v3-lat"
              label="Vertex V₃ latitude"
              value={state.v3.latDeg}
              min={-75}
              max={88}
              step={1}
              unit="°"
              onChange={(latDeg) => updateState({ v3: { ...state.v3, latDeg } })}
            />
            <SliderControl
              id="v3-lon"
              label="Vertex V₃ longitude"
              value={state.v3.lonDeg}
              min={-90}
              max={90}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v3: { ...state.v3, lonDeg } })}
            />
            <SliderControl
              id="curv-r"
              label="Curvature radius"
              symbolTex="R"
              value={state.curvatureRadiusR}
              min={0.5}
              max={5}
              step={0.1}
              hint={state.curvatureRadiusR >= 3 ? 'Euclidean limit' : 'Unit sphere R=1'}
              onChange={(curvatureRadiusR) => updateState({ curvatureRadiusR })}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-1.5 text-xs">
            <div className="font-semibold text-slate-800">Identity residuals (exactness check)</div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-slate-600 tabular-nums">
              <span>Side cosine:</span>
              <span className="text-right">{sol.sideCosineResidual.toExponential(1)}</span>
              <span>Angle cosine:</span>
              <span className="text-right">{sol.angleCosineResidual.toExponential(1)}</span>
              <span>Sine ratio Δ:</span>
              <span className="text-right">{sol.sineLawSpread.toExponential(1)}</span>
              <span>Four-parts:</span>
              <span className="text-right">{sol.fourPartsResidual.toExponential(1)}</span>
            </div>
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="The four governing identities & why they matter"
        lead="Every spherical astronomy problem — from computing angular separation between two stars to finding hour angle at a given altitude — reduces to selecting the right identity among sides $(a, b, c)$ and opposite dihedral angles $(A, B, C)$ measured in radians."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="1. Law of Cosines for Sides"
            tex="\cos a = \cos b \cos c + \sin b \sin c \cos A"
            caption="Use when two sides and the included angle are known, or to solve $A$ uniquely from SSS without $\arcsin$ quadrant ambiguity."
          />
          <FormulaCard
            title="2. Law of Cosines for Angles"
            tex="\cos A = -\cos B \cos C + \sin B \sin C \cos a"
            caption="Dual to the side law via polarity. Note the mandatory leading minus sign — dropping it is one of the most frequent Olympiad errors."
          />
          <FormulaCard
            title="3. Spherical Law of Sines"
            tex="\frac{\sin A}{\sin a} = \frac{\sin B}{\sin b} = \frac{\sin C}{\sin c}"
            caption="Fastest for angle-side pairing, but $\arcsin$ leaves two supplements ($\theta$ and $\pi-\theta$). Always verify quadrant with the cosine law or four-parts formula."
          />
          <FormulaCard
            title="4. Four-Parts (Cotangent) Formula"
            tex="\cos a \cos C = \sin a \cot b - \sin C \cot B"
            caption="Connects four consecutive elements $(b, C, a, B)$ along the triangle perimeter. Eliminates intermediate unknown sides when computing azimuth directly."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Geometric invariants',
              items: [
                'Strict triangle inequalities hold: $a + b + c < 2\\pi$ and each side is strictly less than the sum of the other two.',
                'All four formulas remain valid under cyclic permutation $(a,b,c) \\to (b,c,a)$ and $(A,B,C) \\to (B,C,A)$.',
                'Angle–side ordering matches monotonically: $a > b \\iff A > B$ for proper Euler triangles ($a,b,c \\in (0,\\pi)$).',
              ],
            },
            {
              heading: 'Degenerate & special limits',
              items: [
                'Right triangle ($C = \\pi/2$): reduces to Napier’s rules ($\\cos c = \\cos a \\cos b$, $\\sin a = \\sin c \\sin A$).',
                'Quadrantal triangle ($c = \\pi/2$): dual Napier relations ($\\cos C = -\\cot a \\cot b$).',
                'Small-side limit ($a/R, b/R, c/R \\to 0$): Taylor expanding $\\cos x \\approx 1 - x^2/2$ and $\\sin x \\approx x$ recovers the Euclidean law of cosines.',
                'Antipodal or collinear vertices ($\\sin a = 0$): the Law of Sines becomes indeterminate $0/0$.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Applying the planar law of cosines directly to arc lengths given in degrees.',
                'Forgetting the minus sign in $\\cos A = -\\cos B \\cos C + \\sin B \\sin C \\cos a$.',
                'Using raw $\\arcsin$ from the Law of Sines without resolving acute vs. obtuse quadrant ambiguity.',
              ],
            },
          ]}
        />

        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-semibold text-slate-600 mb-2">
            Euclidean recovery check at current radius <MathFormula tex={`R = ${state.curvatureRadiusR.toFixed(1)}`} />
          </div>
          <MathFormula
            tex={`a_{\\text{sph}}/R = ${radToDeg(sol.a / state.curvatureRadiusR).toFixed(3)}^\\circ, \\qquad a_{\\text{Euclid}} = \\sqrt{(b/R)^2 + (c/R)^2 - 2(b/R)(c/R)\\cos A} = ${sol.euclideanSideADeg.toFixed(3)}^\\circ`}
            display
          />
        </div>
      </ConceptNotes>

      <ConceptDeepDive pageId="triangle-laws" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS['triangle-laws']} />
    </div>
  );
}
