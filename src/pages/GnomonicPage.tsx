import { useMemo } from 'react';
import { useSphereState } from '../context/SphereStateContext';
import { projectPoint, projectionLimits, recoverGnomonicAngleDeg } from '../math/projections';
import { angleBetween, degToRad, geodesicArc, radToDeg, sphericalToVec } from '../math/vec3';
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

export function GnomonicPage() {
  const { state, updateState } = useSphereState();

  const projCenter = useMemo(
    () => ({ lonDeg: state.projCenterLonDeg, latDeg: state.projCenterLatDeg }),
    [state.projCenterLonDeg, state.projCenterLatDeg],
  );

  // Two stars to illustrate straight-line geodesic tracks and chord distortion
  const starA = useMemo(() => sphericalToVec(state.v1), [state.v1]);
  const starB = useMemo(() => sphericalToVec(state.v2), [state.v2]);

  const pA = useMemo(() => projectPoint(starA, projCenter, 'gnomonic'), [starA, projCenter]);
  const pB = useMemo(() => projectPoint(starB, projCenter, 'gnomonic'), [starB, projCenter]);

  const trueSepDeg = useMemo(() => radToDeg(angleBetween(starA, starB)), [starA, starB]);
  const recoveredSepDeg = useMemo(
    () => (pA.valid && pB.valid ? recoverGnomonicAngleDeg(pA, pB) : NaN),
    [pA, pB],
  );
  const naiveChordDeg = useMemo(
    () => (pA.valid && pB.valid ? radToDeg(Math.hypot(pB.x - pA.x, pB.y - pA.y)) : NaN),
    [pA, pB],
  );

  const maxTheta = Math.max(
    Number.isFinite(pA.angularDistDeg) ? pA.angularDistDeg : 0,
    Number.isFinite(pB.angularDistDeg) ? pB.angularDistDeg : 0,
  );
  const limits = useMemo(() => projectionLimits('gnomonic', maxTheta), [maxTheta]);

  const arcAB = useMemo(() => geodesicArc(starA, starB, 48), [starA, starB]);

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 6 of 8 · Projections</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Gnomonic Projection: Geodesic Linearity & FOV Limits
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Central projection from the sphere center $O$ onto the tangent plane maps **every great circle** to a straight line. Radial coordinate scales as $r = \tan\theta$, exploding to infinity at the $\theta = 90^\circ$ hemisphere limb." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'True arc', symbolTex: '\\Delta\\theta', value: `${trueSepDeg.toFixed(2)}°`, subtext: 'Exact on S²' },
          { label: 'Dot-recovered', value: Number.isFinite(recoveredSepDeg) ? `${recoveredSepDeg.toFixed(2)}°` : 'undef', subtext: 'From (x, y, 1) rays' },
          { label: 'Naive chord', value: Number.isFinite(naiveChordDeg) ? `${naiveChordDeg.toFixed(2)}°` : '∞', subtext: 'Distorted near edges' },
          { label: 'Max radial k', symbolTex: '\\sec^2\\theta', value: maxTheta < 88 ? `${(1 / Math.cos(degToRad(maxTheta)) ** 2).toFixed(2)}×` : '∞', subtext: `$\\theta_{\\max} = ${maxTheta.toFixed(1)}^\\circ$` },
        ]}
      />

      <LimitAlertList limits={limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <CelestialSphere3D
            title="3D great-circle arc on open hemisphere"
            subtitle="Points beyond θ = 90° from C cannot hit tangent plane"
            curves={[{ id: 'arc-ab', points: arcAB, color: '#1D4ED8', width: 2.3 }]}
            markers={[
              { id: 'c', position: sphericalToVec(projCenter), label: 'C', color: '#0F172A' },
              { id: 'sa', position: starA, label: 'S₁', color: '#1D4ED8' },
              { id: 'sb', position: starB, label: 'S₂', color: '#B45309' },
            ]}
            initialYawDeg={state.projCenterLonDeg + 20}
            initialPitchDeg={24}
          />
          <ProjectionPlane2D
            title="2D gnomonic tangent plane"
            subtitle="Great circle S₁S₂ projects to an exact straight segment"
            center={projCenter}
            mode="gnomonic"
            curves={[{ id: 'arc-ab-2d', points: arcAB, color: '#1D4ED8', width: 2.3 }]}
            markers={[
              { id: 'sa-2d', position: starA, label: 'S₁', color: '#1D4ED8' },
              { id: 'sb-2d', position: starB, label: 'S₂', color: '#B45309' },
            ]}
            showTissot={state.showTissot}
            scaleLimit={2.1}
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50">
            <span className="text-xs font-medium text-slate-800">Show Tissot distortion ellipses</span>
            <input
              type="checkbox"
              checked={state.showTissot}
              onChange={(e) => updateState({ showTissot: e.target.checked })}
              className="h-4 w-4 rounded accent-amber-700"
            />
          </label>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="gn-c-lat"
              label="Tangent point lat"
              value={state.projCenterLatDeg}
              min={-75}
              max={75}
              step={1}
              unit="°"
              onChange={(projCenterLatDeg) => updateState({ projCenterLatDeg })}
            />
            <SliderControl
              id="gn-c-lon"
              label="Tangent point lon"
              value={state.projCenterLonDeg}
              min={-180}
              max={180}
              step={1}
              unit="°"
              onChange={(projCenterLonDeg) => updateState({ projCenterLonDeg })}
            />
            <SliderControl
              id="gn-s1-lon"
              label="Star S₁ longitude"
              value={state.v1.lonDeg}
              min={-85}
              max={85}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v1: { ...state.v1, lonDeg } })}
            />
            <SliderControl
              id="gn-s2-lon"
              label="Star S₂ longitude"
              value={state.v2.lonDeg}
              min={-85}
              max={85}
              step={1}
              unit="°"
              onChange={(lonDeg) => updateState({ v2: { ...state.v2, lonDeg } })}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs text-slate-600 leading-relaxed">
            <MathProse text="Notice how Tissot ellipses elongate **radially** away from the tangent point ($k_{\text{rad}} = \sec^2\theta > k_{\text{tan}} = \sec\theta$), proving gnomonic charts are **not** conformal." />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Anisotropic stretch & exact angular recovery"
        lead="Every plane through the sphere center $O$ cuts the tangent plane in a straight line — which is why meteor showers, satellite ground tracks, and great-circle radiants intersect linearly on gnomonic star plates."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Radial vs. Tangential Scale Factors"
            tex="r = R\tan\theta, \qquad k_{\text{rad}} = \sec^2\theta, \qquad k_{\text{tan}} = \sec\theta"
            caption="Aspect ratio of distortion grows as $k_{\text{rad}}/k_{\text{tan}} = \sec\theta$. At $\theta = 60^\circ$, radial scale is $4\times$ while tangential is $2\times$."
          />
          <FormulaCard
            title="Exact Angular Separation Recovery"
            tex="\cos\Delta\theta = \frac{x_1 x_2 + y_1 y_2 + 1}{\sqrt{x_1^2 + y_1^2 + 1}\;\sqrt{x_2^2 + y_2^2 + 1}}"
            caption="Lift tangent-plane points $(x_i, y_i)$ back into 3D rays $(x_i, y_i, 1)$ to bypass all edge magnification distortion."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Geometric invariants',
              items: [
                'Great circles become exact straight lines; intersections are found with simple 2D linear equations.',
                'Cross-ratios along straight geodesic tracks are projectively invariant.',
                'At the tangent point ($\\theta = 0^\\circ$), scale is unity and distortion vanishes.',
              ],
            },
            {
              heading: 'Hemisphere singularity',
              items: [
                'As $\\theta \\to 90^\\circ$, $r = \\tan\\theta \\to \\infty$: strictly less than one open hemisphere fits on one chart.',
                'Wide-field plates ($\\theta > 30^\\circ$) exhibit noticeable radial stretching on circular star clusters.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Assuming equal millimeter gaps near the plate border correspond to equal angular separations.',
                'Trying to plot stars separated by $\\ge 90^\\circ$ from the plate center on a single tangent plane.',
                'Reading off right angles from a gnomonic chart as if it were conformal (only angles centered at the tangent point are preserved).',
              ],
            },
          ]}
        />

        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <MathFormula
            tex={`\\theta(S_1, S_2)_{\\text{true}} = ${trueSepDeg.toFixed(3)}^\\circ \\qquad\\text{vs.}\\qquad \\text{Naive Euclidean chord} = ${Number.isFinite(naiveChordDeg) ? `${naiveChordDeg.toFixed(2)}^\\circ` : '\\infty'}`}
            display
          />
        </div>
      </ConceptNotes>

      <ConceptDeepDive pageId="gnomonic" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS.gnomonic} />
    </div>
  );
}
