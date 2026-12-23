import { useMemo } from 'react';
import { useSpherePipeline, useSphereState } from '../context/SphereStateContext';
import { verifySeparationInvariance } from '../math/coordinateFrames';
import { circleOnSphere, sphericalToVec } from '../math/vec3';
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

export function FrameRotationsPage() {
  const { state, updateState } = useSphereState();
  const { frames: triple, vectors } = useSpherePipeline();
  const eq = useMemo(
    () => ({ lonDeg: state.targetRaDeg, latDeg: state.targetDecDeg }),
    [state.targetRaDeg, state.targetDecDeg],
  );

  // Reference comparison star (Vega-like fixed point) to prove SO(3) angular separation invariance
  const refStar = useMemo(() => ({ lonDeg: 279.23, latDeg: 38.78 }), []);
  const sepCheck = useMemo(
    () => verifySeparationInvariance(eq, refStar, state.obliquityDeg),
    [eq, refStar, state.obliquityDeg],
  );

  const sphereData = useMemo(() => {
    const eqPole = vectors.northCelestialPole;
    const ecPole = vectors.eclipticPole;
    const galPole = vectors.galacticPole;

    const starVec = vectors.targetEquatorial;
    const refVec = sphericalToVec(refStar);
    const vernalEquinox = vectors.vernalEquinox;

    const curves = [
      { id: 'eq-plane', points: circleOnSphere(eqPole, Math.PI / 2, 96), color: '#1D4ED8', width: 2.0 },
      { id: 'ec-plane', points: circleOnSphere(ecPole, Math.PI / 2, 96), color: '#B45309', width: 2.0 },
      { id: 'gal-plane', points: circleOnSphere(galPole, Math.PI / 2, 96), color: '#4338CA', width: 1.8, alwaysDashed: true },
    ];

    const markers = [
      { id: 'eq-p', position: eqPole, label: 'NCP', color: '#1D4ED8', radius: 3.6 },
      { id: 'ec-p', position: ecPole, label: 'NEP', color: '#B45309', radius: 3.6 },
      { id: 'gal-p', position: galPole, label: 'NGP', color: '#4338CA', radius: 3.6 },
      { id: 'vernal', position: vernalEquinox, label: '♈', color: '#0F172A', radius: 4.2 },
      { id: 'star', position: starVec, label: 'Target', color: '#B91C1C', radius: 5.5 },
      { id: 'ref', position: refVec, label: 'Ref', color: '#0F766E', radius: 4.2 },
    ];

    return { curves, markers };
  }, [vectors, refStar]);

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 4 of 8 · Frames</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Equatorial, Ecliptic, and Galactic Frame Couplings
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="All three celestial reference systems are related by rigid $\mathrm{SO}(3)$ rotations. The pinned star keeps fixed direction in space while its coordinate triple $(\alpha,\delta) \leftrightarrow (\lambda,\beta) \leftrightarrow (l,b)$ rotates." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Equatorial', symbolTex: '(\\alpha,\\delta)', value: `${triple.equatorial.lonDeg.toFixed(1)}°, ${triple.equatorial.latDeg.toFixed(1)}°` },
          { label: 'Ecliptic', symbolTex: '(\\lambda,\\beta)', value: `${triple.ecliptic.lonDeg.toFixed(1)}°, ${triple.ecliptic.latDeg.toFixed(1)}°` },
          { label: 'Galactic', symbolTex: '(l,b)', value: `${triple.galactic.lonDeg.toFixed(1)}°, ${triple.galactic.latDeg.toFixed(1)}°` },
          { label: 'Invariance Δθ', symbolTex: '\\max|\\Delta\\psi|', value: `${sepCheck.maxDriftDeg.toExponential(1)}°`, subtext: `θ = ${sepCheck.eqDeg.toFixed(2)}°` },
        ]}
      />

      <LimitAlertList limits={triple.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <CelestialSphere3D
            title="Coupled celestial reference planes"
            subtitle="Vernal equinox ♈ is the fixed intersection node of equator and ecliptic"
            curves={sphereData.curves}
            markers={sphereData.markers}
            initialYawDeg={32}
            initialPitchDeg={22}
            size={460}
            legend={[
              { label: 'Celestial equator (NCP)', color: '#1D4ED8' },
              { label: 'Ecliptic plane (NEP)', color: '#B45309' },
              { label: 'Galactic plane (NGP)', color: '#4338CA' },
            ]}
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Jump to special points</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ targetRaDeg: 0, targetDecDeg: 0 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Vernal Equinox
              </button>
              <button
                type="button"
                onClick={() => updateState({ targetRaDeg: 90, targetDecDeg: state.obliquityDeg })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                June Solstice
              </button>
              <button
                type="button"
                onClick={() => updateState({ targetRaDeg: 0, targetDecDeg: 90 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                NCP Pole
              </button>
              <button
                type="button"
                onClick={() => updateState({ obliquityDeg: 23.439 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Earth ε = 23.44°
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="fr-eps"
              label="Obliquity"
              symbolTex="\varepsilon"
              value={state.obliquityDeg}
              min={0}
              max={60}
              step={0.1}
              unit="°"
              onChange={(obliquityDeg) => updateState({ obliquityDeg })}
            />
            <SliderControl
              id="fr-ra"
              label="Target Right Ascension"
              symbolTex="\alpha"
              value={state.targetRaDeg}
              min={0}
              max={359.5}
              step={1}
              unit="°"
              onChange={(targetRaDeg) => updateState({ targetRaDeg })}
            />
            <SliderControl
              id="fr-dec"
              label="Target Declination"
              symbolTex="\delta"
              value={state.targetDecDeg}
              min={-90}
              max={90}
              step={0.5}
              unit="°"
              onChange={(targetDecDeg) => updateState({ targetDecDeg })}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-1.5 text-xs font-mono tabular-nums text-slate-700">
            <div className="font-sans font-semibold text-slate-800 mb-1">Ecliptic motion rates</div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">dδ / dλ</span>
              <span>{triple.dDecDLambda.toFixed(4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">dα / dλ</span>
              <span>{triple.dRaDLambda !== null ? triple.dRaDLambda.toFixed(4) : 'undef'}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-1.5">
              <span className="font-sans text-slate-500">Galactic NGP (α, δ)</span>
              <span>{state.galacticNodeRaDeg.toFixed(1)}°, {state.galacticNodeDecDeg.toFixed(1)}°</span>
            </div>
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Rigid SO(3) rotation matrices & annual solar motion"
        lead="Transforming between equatorial and ecliptic frames is a single rotation by $\varepsilon$ about the vernal equinox $\hat{x}$-axis. Galactic conversion rotates about the J2000 North Galactic Pole ($\alpha_G = 192.86^\circ, \delta_G = 27.13^\circ$)."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Equatorial to Ecliptic Rotation"
            tex="\sin\beta = \sin\delta\cos\varepsilon - \cos\delta\sin\varepsilon\sin\alpha"
            caption="For bodies on the ecliptic ($\beta = 0$), this simplifies immediately to $\sin\delta = \sin\varepsilon\sin\lambda$ and $\tan\alpha = \cos\varepsilon\tan\lambda$."
          />
          <FormulaCard
            title="Differential Rates Along the Ecliptic"
            tex="\frac{d\delta}{d\lambda} = \frac{\sin\varepsilon\cos\lambda}{\cos\delta}, \qquad \frac{d\alpha}{d\lambda} = \frac{\cos\varepsilon}{\cos^2\delta}"
            caption="At equinoxes ($\lambda = 0,\pi$), $\delta$ changes fastest ($\pm\sin\varepsilon$). At solstices ($\lambda = \pm\pi/2$), $d\delta/d\lambda = 0$ and $d\alpha/d\lambda = \sec\varepsilon$."
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-5 py-4">
          <div className="text-xs font-semibold text-slate-600 mb-2">Cartesian Rotation Matrix</div>
          <MathFormula
            tex="\begin{pmatrix} x_{\text{ec}} \\ y_{\text{ec}} \\ z_{\text{ec}} \end{pmatrix} = \begin{pmatrix} 1 & 0 & 0 \\ 0 & \cos\varepsilon & \sin\varepsilon \\ 0 & -\sin\varepsilon & \cos\varepsilon \end{pmatrix} \begin{pmatrix} x_{\text{eq}} \\ y_{\text{eq}} \\ z_{\text{eq}} \end{pmatrix}"
            display
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Frame invariants',
              items: [
                'Angular separation $\\theta_{12} = \\arccos(\\hat{r}_1 \\cdot \\hat{r}_2)$ is strictly identical in equatorial, ecliptic, and galactic frames.',
                'The dihedral angle between the ecliptic and celestial equator equals $\\varepsilon$ everywhere along their intersection line.',
                'Maximum declination reached by the Sun is $+\\varepsilon$ (summer solstice) and minimum is $-\\varepsilon$ (winter solstice).',
              ],
            },
            {
              heading: 'Singularities & turning points',
              items: [
                'Coordinate longitudes ($\\alpha, \\lambda, l$) become undefined at their respective poles ($|\\delta|=90^\\circ, |\\beta|=90^\\circ, |b|=90^\\circ$).',
                'Near solstices, solar declination is stationary ($d\\delta/d\\lambda = 0$), which explains why daylight duration changes slowly.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Treating $d\\alpha/dt$ as constant over the year instead of projecting uniform ecliptic motion onto the equator.',
                'Reversing rotation order when chaining galactic $\\to$ equatorial $\\to$ horizon conversions.',
                'Confusing the sign of $\\varepsilon$ when rotating forward vs. backward about the equinox axis.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="frame-rotations" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS['frame-rotations']} />
    </div>
  );
}
