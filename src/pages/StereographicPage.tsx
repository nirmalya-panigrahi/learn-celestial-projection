import { useMemo } from 'react';
import { useSphereState } from '../context/SphereStateContext';
import { projectionLimits, stereographicSmallCircleStats } from '../math/projections';
import { circleOnSphere, degToRad, sphericalToVec } from '../math/vec3';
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

export function StereographicPage() {
  const { state, updateState } = useSphereState();

  const projCenter = useMemo(
    () => ({ lonDeg: state.projCenterLonDeg, latDeg: state.projCenterLatDeg }),
    [state.projCenterLonDeg, state.projCenterLatDeg],
  );
  const circlePole = useMemo(
    () => ({ lonDeg: state.targetRaDeg, latDeg: state.targetDecDeg }),
    [state.targetRaDeg, state.targetDecDeg],
  );

  const circlePts = useMemo(
    () => circleOnSphere(sphericalToVec(circlePole), degToRad(state.smallCircleRadiusDeg), 96),
    [circlePole, state.smallCircleRadiusDeg],
  );

  const stats = useMemo(
    () => stereographicSmallCircleStats(circlePole, state.smallCircleRadiusDeg, projCenter),
    [circlePole, state.smallCircleRadiusDeg, projCenter],
  );

  const limits = useMemo(() => {
    const out = projectionLimits('stereographic', state.smallCircleRadiusDeg + 60);
    if (stats.isLine) {
      out.unshift({
        code: 'circle_to_line',
        label: 'Small circle passes through projection pole',
        formula: 'r = \\pi - \\theta_0 \\implies \\text{image is a straight line in } \\mathbb{R}^2',
        explanation:
          'Because the spherical circle hits the nadir (antipode of the projection center), its stereographic image unrolls into an exact Euclidean straight line.',
        severity: 'warning',
      });
    }
    return out;
  }, [stats.isLine, state.smallCircleRadiusDeg]);

  const poleVec = useMemo(() => sphericalToVec(circlePole), [circlePole]);
  const centerVec = useMemo(() => sphericalToVec(projCenter), [projCenter]);

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 5 of 8 · Projections</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Stereographic Projection: Conformality & Circle Preservation
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="Projecting from the antipodal pole $-\hat{c}$ maps the punctured sphere $S^2 \setminus \{-\hat{c}\}$ bijectively onto $\mathbb{R}^2$. Intersection angles remain exact and every circle on $S^2$ maps to a circle or straight line." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Image type', value: stats.isLine ? 'Straight line' : 'Circle', subtext: 'Circle-preserving map' },
          { label: 'Center drift', symbolTex: '|\\mathbf{c}_g - \\mathbf{p}|', value: stats.centerDriftUnits !== null ? `${stats.centerDriftUnits.toFixed(3)} u` : '∞', subtext: 'Geom center ≠ pole' },
          { label: 'Chart radius', symbolTex: 'R_{\\text{chart}}', value: stats.radius !== null ? `${stats.radius.toFixed(3)} u` : '∞', subtext: 'Unit equator = 1.0' },
          { label: 'Angular shear', value: '0.000°', subtext: 'Strictly conformal' },
        ]}
      />

      <LimitAlertList limits={limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <CelestialSphere3D
            title="3D sphere & small circle (almucantar)"
            subtitle="Projection pole sits opposite the blue center C"
            curves={[{ id: 'almucantar', points: circlePts, color: '#B91C1C', width: 2.3 }]}
            markers={[
              { id: 'center', position: centerVec, label: 'C', color: '#1D4ED8' },
              { id: 'pole', position: poleVec, label: 'Pole', color: '#B91C1C' },
            ]}
            initialYawDeg={state.projCenterLonDeg + 20}
            initialPitchDeg={24}
          />
          <ProjectionPlane2D
            title="2D stereographic plane"
            subtitle="Tissot indicatrices remain exact circles (isotropic)"
            center={projCenter}
            mode="stereographic"
            curves={[{ id: 'almucantar-2d', points: circlePts, color: '#B91C1C', width: 2.3 }]}
            showTissot={state.showTissot}
            highlightPoleMarker={
              stats.projectedPole
                ? { x: stats.projectedPole.x, y: stats.projectedPole.y, color: '#B91C1C', label: 'Pole' }
                : null
            }
            highlightGeomCenter={
              stats.geometricCenter
                ? { x: stats.geometricCenter.x, y: stats.geometricCenter.y, color: '#0F766E', label: 'Center' }
                : null
            }
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50">
            <span className="text-xs font-medium text-slate-800">Show Tissot indicatrix circles</span>
            <input
              type="checkbox"
              checked={state.showTissot}
              onChange={(e) => updateState({ showTissot: e.target.checked })}
              className="h-4 w-4 rounded accent-teal-700"
            />
          </label>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="st-c-lat"
              label="Projection center lat"
              value={state.projCenterLatDeg}
              min={-85}
              max={85}
              step={1}
              unit="°"
              onChange={(projCenterLatDeg) => updateState({ projCenterLatDeg })}
            />
            <SliderControl
              id="st-c-lon"
              label="Projection center lon"
              value={state.projCenterLonDeg}
              min={-180}
              max={180}
              step={1}
              unit="°"
              onChange={(projCenterLonDeg) => updateState({ projCenterLonDeg })}
            />
            <SliderControl
              id="st-p-lat"
              label="Circle pole lat"
              value={state.targetDecDeg}
              min={-85}
              max={85}
              step={1}
              unit="°"
              onChange={(targetDecDeg) => updateState({ targetDecDeg })}
            />
            <SliderControl
              id="st-r"
              label="Small-circle radius"
              symbolTex="r"
              value={state.smallCircleRadiusDeg}
              min={5}
              max={88}
              step={1}
              unit="°"
              onChange={(smallCircleRadiusDeg) => updateState({ smallCircleRadiusDeg })}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-1.5 text-xs text-slate-600 leading-relaxed">
            <MathProse text="Compare the hollow red marker (projection of the spherical pole) with the solid green dot (Euclidean center of the projected circle). They coincide **only** when the circle is centered at $C$." />
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Conformality, astrolabe almucantars & the pole-center drift"
        lead="Because the radial mapping is $r(\zeta) = \tan(\zeta/2)$ (equatorial plane, $r=1$ at $\zeta=90^\circ$), the differential radial scale equals the tangential scale identically: $k_{\text{rad}} = k_{\text{tan}} = \tfrac{1}{2}\sec^2(\zeta/2)$."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Stereographic Radial Mapping & Scale Factor"
            tex="r = \tan\!\left(\frac{\zeta}{2}\right), \qquad k(\zeta) = \frac{dr}{d\zeta} = \frac{1}{2}\sec^2\!\left(\frac{\zeta}{2}\right)"
            caption="Isotropic expansion ($k_{\text{rad}} = k_{\text{tan}}$) guarantees zero angular distortion everywhere on the chart."
          />
          <FormulaCard
            title="Exact Circle Center vs. Projected Pole"
            tex="r_{\text{near}} = \tan\!\left(\frac{\theta_0 - r_0}{2}\right), \qquad r_{\text{far}} = \tan\!\left(\frac{\theta_0 + r_0}{2}\right)"
            caption="The Euclidean center sits at $\tfrac{1}{2}(r_{\text{near}} + r_{\text{far}})$, pushed outward relative to the projected pole at $\tan(\theta_0/2)$."
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Key invariants',
              items: [
                'True dihedral angles between intersecting great circles can be read straight off the flat chart with a protractor.',
                'Tissot indicatrices remain exact circles at every point (size grows outward as $k^2$).',
                'Every spherical circle maps to a circle in $\\mathbb{R}^2$ (or a straight line if it passes through the projection pole).',
              ],
            },
            {
              heading: 'IOAA problem use cases',
              items: [
                'Constructing planisphere star charts and astrolabe almucantar/azimuth grids.',
                'Measuring true spherical angles graphically without solving cosine laws.',
                'Distinguishing small-circle tracks from great circles through the projection pole.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Assuming the center of a projected almucantar circle equals the projection of the zenith.',
                'Integrating area directly on a stereographic map without dividing by the Jacobian $k^2$.',
                'Mixing zenith-centered ($r = 2R\\tan(\\zeta/2)$) and equatorial ($r = R\\tan(\\zeta/2)$) scale conventions.',
              ],
            },
          ]}
        />

        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-xs text-slate-600">
          <MathFormula
            tex="\text{At } \zeta = 90^\circ: r = 1,\; k = 1 \quad\big|\quad \text{At } \zeta = 150^\circ: r = 3.732,\; k = 7.464 \quad\big|\quad \zeta \to 180^\circ: r, k \to \infty"
            display
          />
        </div>
      </ConceptNotes>

      <ConceptDeepDive pageId="stereographic" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS.stereographic} />
    </div>
  );
}
