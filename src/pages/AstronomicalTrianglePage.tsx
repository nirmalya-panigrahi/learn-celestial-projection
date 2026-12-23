import { useMemo } from 'react';
import { useSpherePipeline, useSphereState } from '../context/SphereStateContext';
import { circleOnSphere, degToHms, degToRad, geodesicArc, wrap180 } from '../math/vec3';
import { CelestialSphere3D } from '../components/graphics/CelestialSphere3D';
import { MathProse } from '../components/MathText';
import { ConceptDeepDive } from '../components/ConceptDeepDive';
import { SampleProblemCard } from '../components/SampleProblemCard';
import { SAMPLE_PROBLEMS } from '../data/sampleProblems';
import type { AzimuthOrigin } from '../math/types';
import {
  ConceptNotes,
  DetailListGrid,
  FormulaCard,
  LimitAlertList,
  ReadoutStrip,
  SegmentedToggle,
  SliderControl,
} from '../components/ui/ControlPrimitives';

export function AstronomicalTrianglePage() {
  const { state, updateState } = useSphereState();
  const { horizon: sol } = useSpherePipeline();

  // Construct celestial sphere in Horizon frame where Zenith = +Z, North = +Y, East = +X
  const sphereData = useMemo(() => {
    const phi = degToRad(state.observerLatDeg);
    const delta = degToRad(state.targetDecDeg);
    const H = degToRad(sol.hourAngleDeg);

    // Zenith Z = (0, 0, 1)
    const Z = { x: 0, y: 0, z: 1 };
    // North Celestial Pole P in horizon coords: altitude = phi due North (+Y)
    const P = { x: 0, y: Math.cos(phi), z: Math.sin(phi) };
    // Star S from altitude h and North-CW azimuth Az
    const hRad = degToRad(sol.altitudeDeg);
    const azN = Number.isFinite(sol.azimuthNorthCW) ? degToRad(sol.azimuthNorthCW) : 0;
    const S = {
      x: Math.cos(hRad) * Math.sin(azN),
      y: Math.cos(hRad) * Math.cos(azN),
      z: Math.sin(hRad),
    };

    const horizonCircle = circleOnSphere(Z, Math.PI / 2, 96);
    const equatorCircle = circleOnSphere(P, Math.PI / 2, 96);
    const meridianCircle = circleOnSphere({ x: 1, y: 0, z: 0 }, Math.PI / 2, 96);
    const diurnalCircle = circleOnSphere(P, Math.PI / 2 - delta, 96);

    // Circumpolar boundary parallel: declination = 90 - |phi|
    const circumRadius = Math.max(0.01, degToRad(Math.abs(state.observerLatDeg)));
    const circumCap = circleOnSphere(state.observerLatDeg >= 0 ? P : { x: -P.x, y: -P.y, z: -P.z }, circumRadius, 72);

    const curves = [
      { id: 'horizon', points: horizonCircle, color: '#0F172A', width: 2.2 },
      { id: 'equator', points: equatorCircle, color: '#0F766E', width: 1.6 },
      { id: 'meridian', points: meridianCircle, color: '#64748B', width: 1.2, alwaysDashed: true },
      { id: 'diurnal', points: diurnalCircle, color: '#B45309', width: 2.0 },
      { id: 'circum', points: circumCap, color: '#4338CA', width: 1.2, alwaysDashed: true, opacity: 0.7 },
      // PZS Astronomical triangle sides
      { id: 'pzs-z', points: geodesicArc(P, Z, 36), color: '#1D4ED8', width: 2.4 },
      { id: 'pzs-zs', points: geodesicArc(Z, S, 36), color: '#1D4ED8', width: 2.4 },
      { id: 'pzs-ps', points: geodesicArc(P, S, 36), color: '#1D4ED8', width: 2.4 },
    ];

    const markers = [
      { id: 'Z', position: Z, label: 'Z (Zenith)', color: '#0F172A' },
      { id: 'P', position: P, label: 'P (NCP)', color: '#0F766E' },
      { id: 'S', position: S, label: 'S (Body)', color: '#B91C1C', radius: 5.5 },
      { id: 'N', position: { x: 0, y: 1, z: 0 }, label: 'N', color: '#475569', radius: 3.2 },
      { id: 'S_card', position: { x: 0, y: -1, z: 0 }, label: 'S', color: '#475569', radius: 3.2 },
      { id: 'E', position: { x: 1, y: 0, z: 0 }, label: 'E', color: '#475569', radius: 3.2 },
    ];

    return { curves, markers, P, Z, S, H };
  }, [state.observerLatDeg, state.targetDecDeg, sol.hourAngleDeg, sol.altitudeDeg, sol.azimuthNorthCW]);

  const azLabel = state.azimuthOrigin === 'north_clockwise_east' ? 'N→E' : 'S→W';

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-3xl">
        <div className="text-xs font-semibold text-blue-700">Geometry · Concept 3 of 8 · Frames</div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Astronomical Triangle, Rising/Setting, and Circumpolar Caps
        </h1>
        <p className="prose-math text-[15px] leading-relaxed text-slate-600">
          <MathProse text="The spherical triangle $PZS$ joins the celestial pole $P$, zenith $Z$, and body $S$ with sides $90^\circ - \phi$, $90^\circ - \delta$, and $z = 90^\circ - h$. Its interior angle at $P$ is the local hour angle $H = \mathrm{LST} - \alpha$." />
        </p>
      </header>

      <ReadoutStrip
        items={[
          { label: 'Altitude', symbolTex: 'h', value: `${sol.altitudeDeg.toFixed(2)}°`, subtext: `Zenith z = ${sol.zenithDeg.toFixed(2)}°` },
          { label: `Azimuth (${azLabel})`, symbolTex: 'A', value: Number.isFinite(sol.azimuthDeg) ? `${sol.azimuthDeg.toFixed(2)}°` : 'undef', subtext: `Origin: ${azLabel}` },
          { label: 'Culmination', symbolTex: 'h_{\\max}', value: `${sol.hMaxDeg.toFixed(1)}°`, subtext: `Lower $h_{\\min} = ${sol.hMinDeg.toFixed(1)}^\\circ$` },
          { label: 'Above horizon', symbolTex: 'T_{\\text{up}}', value: `${sol.aboveHorizonHours.toFixed(2)} h`, subtext: sol.risingHourAngleDeg !== null ? `H₀ = ±${sol.risingHourAngleDeg.toFixed(1)}°` : sol.visibilityRegime.replace('_', ' ') },
        ]}
      />

      <LimitAlertList limits={sol.limits} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <CelestialSphere3D
            title="PZS astronomical triangle in the horizon frame"
            subtitle="Circumpolar boundary cap dashed indigo · diurnal parallel amber"
            curves={sphereData.curves}
            polygons={[{ id: 'pzs-fill', vertices: [sphereData.P, sphereData.Z, sphereData.S], fill: '#1D4ED8', opacity: 0.14 }]}
            markers={sphereData.markers}
            initialYawDeg={-125}
            initialPitchDeg={20}
            size={460}
            legend={[
              { label: 'PZS triangle', color: '#1D4ED8' },
              { label: 'Horizon', color: '#0F172A' },
              { label: 'Celestial equator', color: '#0F766E' },
              { label: 'Diurnal track', color: '#B45309' },
              { label: 'Circumpolar cap', color: '#4338CA' },
            ]}
          />
        </div>

        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">Azimuth convention</div>
            <SegmentedToggle<AzimuthOrigin>
              ariaLabel="Azimuth origin convention"
              value={state.azimuthOrigin}
              onChange={(azimuthOrigin) => updateState({ azimuthOrigin })}
              options={[
                { value: 'north_clockwise_east', label: 'Az: N → E' },
                { value: 'south_westward', label: 'Az: S → W' },
              ]}
            />
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">Boundary presets</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateState({ observerLatDeg: 35, targetDecDeg: 28, lstDeg: 75, targetRaDeg: 35 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Mid-latitude
              </button>
              <button
                type="button"
                onClick={() => updateState({ observerLatDeg: 50, targetDecDeg: 62 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Circumpolar
              </button>
              <button
                type="button"
                onClick={() => updateState({ observerLatDeg: 90, targetDecDeg: 30 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                North Pole
              </button>
              <button
                type="button"
                onClick={() => updateState({ observerLatDeg: 0, targetDecDeg: 25 })}
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Equator
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <SliderControl
              id="at-phi"
              label="Observer latitude"
              symbolTex="\phi"
              value={state.observerLatDeg}
              min={-90}
              max={90}
              step={0.5}
              unit="°"
              onChange={(observerLatDeg) => updateState({ observerLatDeg })}
            />
            <SliderControl
              id="at-dec"
              label="Declination"
              symbolTex="\delta"
              value={state.targetDecDeg}
              min={-90}
              max={90}
              step={0.5}
              unit="°"
              onChange={(targetDecDeg) => updateState({ targetDecDeg })}
            />
            <SliderControl
              id="at-lst"
              label="Local Sidereal Time"
              symbolTex="\mathrm{LST}"
              value={state.lstDeg}
              min={0}
              max={359.5}
              step={1}
              formatValue={(v) => `${degToHms(v)}`}
              onChange={(lstDeg) => updateState({ lstDeg })}
            />
            <SliderControl
              id="at-ra"
              label="Right Ascension"
              symbolTex="\alpha"
              value={state.targetRaDeg}
              min={0}
              max={359.5}
              step={1}
              formatValue={(v) => `${degToHms(v)}`}
              onChange={(targetRaDeg) => updateState({ targetRaDeg })}
            />
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs space-y-1.5 font-mono tabular-nums text-slate-700">
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">Hour angle H = LST − α</span>
              <span>{wrap180(state.lstDeg - state.targetRaDeg).toFixed(2)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">Rising Az ({azLabel})</span>
              <span>{sol.risingAzimuthDeg !== null ? `${sol.risingAzimuthDeg.toFixed(1)}°` : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">Setting Az ({azLabel})</span>
              <span>{sol.settingAzimuthDeg !== null ? `${sol.settingAzimuthDeg.toFixed(1)}°` : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-slate-500">Parallactic angle q</span>
              <span>{Number.isFinite(sol.parallacticAngleDeg) ? `${sol.parallacticAngleDeg.toFixed(1)}°` : 'undef'}</span>
            </div>
          </div>
        </aside>
      </div>

      <ConceptNotes
        title="Horizon crossings, culmination bounds & azimuth conventions"
        lead="Applying the spherical law of cosines to the $PZS$ triangle links equatorial $(\alpha,\delta)$ directly to horizon $(h, A)$. Always state whether azimuth is measured North-clockwise-to-East ($A_N$) or South-westward ($A_S = A_N - 180^\circ$)."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormulaCard
            title="Altitude Equation"
            tex="\sin h = \sin\phi\sin\delta + \cos\phi\cos\delta\cos H"
            caption="Upper culmination occurs at $H = 0^\circ$ with $h_{\max} = 90^\circ - |\phi - \delta|$; lower culmination occurs at $H = 180^\circ$ with $h_{\min} = |\phi + \delta| - 90^\circ$."
          />
          <FormulaCard
            title="Horizon Crossing (h = 0°)"
            tex={
              state.azimuthOrigin === 'north_clockwise_east'
                ? '\\cos H_0 = -\\tan\\phi\\tan\\delta, \\qquad \\cos A_{0,N} = \\frac{\\sin\\delta}{\\cos\\phi}'
                : '\\cos H_0 = -\\tan\\phi\\tan\\delta, \\qquad \\cos A_{0,S} = -\\frac{\\sin\\delta}{\\cos\\phi}'
            }
            caption={`Formula currently reflects your active azimuth convention (${azLabel}). Notice the sign flip on $\\cos A_0$.`}
          />
        </div>

        <DetailListGrid
          sections={[
            {
              heading: 'Visibility cap invariants',
              items: [
                'Circumpolar condition ($\\phi > 0$): $\\delta \\ge 90^\\circ - \\phi$ (star never sets; $h_{\\min} \\ge 0^\\circ$).',
                'Never-rising condition ($\\phi > 0$): $\\delta \\le -(90^\\circ - \\phi)$ (star never rises; $h_{\\max} \\le 0^\\circ$).',
                'Ignoring refraction, rising and setting hour angles are symmetric: $H_{\\text{set}} = -H_{\\text{rise}}$.',
              ],
            },
            {
              heading: 'Analytical pole & equator limits',
              items: [
                'At $|\\phi| = 90^\\circ$, the celestial equator equals the horizon. Diurnal circles stay at constant altitude $h = \\pm\\delta$.',
                'At $\\phi = 0^\\circ$, $\\cos H_0 = 0 \\implies H_0 = 90^\\circ$ for every star, yielding exactly $12^\\text{h}$ above horizon.',
                'At $z = 0^\\circ$ or $180^\\circ$, azimuth becomes mathematically undefined.',
              ],
            },
            {
              heading: 'Common IOAA pitfalls',
              items: [
                'Mixing sign conventions between Hour Angle $H = \\mathrm{LST} - \\alpha$ (west positive) and Right Ascension $\\alpha$ (east positive).',
                'Evaluating $\\arccos(-\\tan\\phi\\tan\\delta)$ inside circumpolar regimes where $|\\tan\\phi\\tan\\delta| > 1$.',
                'Mixing North-clockwise and South-westward azimuth conventions mid-derivation.',
              ],
            },
          ]}
        />
      </ConceptNotes>

      <ConceptDeepDive pageId="astronomical-triangle" />

      <SampleProblemCard problem={SAMPLE_PROBLEMS['astronomical-triangle']} />
    </div>
  );
}
