import { ArrowRight } from 'lucide-react';
import type { PageId } from '../math/types';
import { MathProse } from '../components/MathText';

const GEOMETRY_CHAPTERS: Array<{ id: PageId; label: string; group: string }> = [
  { id: 'triangle-laws', label: 'Triangle Laws', group: 'Foundations' },
  { id: 'girard-polar', label: 'Girard & Polar Dual', group: 'Foundations' },
  { id: 'astronomical-triangle', label: 'Astronomical Triangle', group: 'Frames' },
  { id: 'frame-rotations', label: 'Ecliptic & Galactic', group: 'Frames' },
  { id: 'stereographic', label: 'Stereographic', group: 'Projections' },
  { id: 'gnomonic', label: 'Gnomonic', group: 'Projections' },
  { id: 'parallax', label: 'Diurnal Parallax', group: 'Parallax' },
  { id: 'eclipses', label: 'Shadow Cones', group: 'Eclipses' },
];

const PHOTOMETRY_CHAPTERS: Array<{ id: PageId; label: string; group: string }> = [
  { id: 'photometry-pogson', label: 'Pogson & Distance', group: 'Basics' },
  { id: 'photometry-blackbody', label: 'Blackbody & Bands', group: 'Spectra' },
  { id: 'photometry-extinction', label: 'Extinction & Airmass', group: 'Atmosphere' },
  { id: 'binary-sky-geometry', label: 'Sky Geometry', group: 'Binaries' },
  { id: 'binary-phase-timing', label: 'Phase Timing', group: 'Binaries' },
  { id: 'binary-rv-coupling', label: 'RV & Mass Function', group: 'Binaries' },
  { id: 'binary-photometry-ld', label: 'Limb Darkening', group: 'Binaries' },
  { id: 'binary-degeneracies', label: 'Third Light', group: 'Binaries' },
];

function GeometryHeroArtwork() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full h-auto block"
      role="img"
      aria-label="Illustration of a celestial sphere with horizon, equator, ecliptic, and spherical triangle"
    >
      <defs>
        <radialGradient id="heroSphereGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#EFF6FF" />
          <stop offset="70%" stopColor="#DBEAFE" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.22" />
        </radialGradient>
      </defs>

      <circle cx="155" cy="105" r="82" fill="url(#heroSphereGrad)" stroke="#1D4ED8" strokeWidth="1.5" strokeOpacity="0.7" />

      <ellipse cx="155" cy="105" rx="82" ry="26" fill="none" stroke="#64748B" strokeWidth="1" strokeDasharray="4 4" />
      <ellipse
        cx="155"
        cy="105"
        rx="82"
        ry="30"
        transform="rotate(-23.4 155 105)"
        fill="none"
        stroke="#2563EB"
        strokeWidth="1.25"
        strokeOpacity="0.65"
      />
      <ellipse cx="155" cy="105" rx="34" ry="82" fill="none" stroke="#1D4ED8" strokeWidth="1" strokeOpacity="0.35" />

      <path
        d="M155,23 Q198,38 212,78 Q174,84 136,54 Q142,36 155,23 Z"
        fill="#1D4ED8"
        fillOpacity="0.18"
        stroke="#1D4ED8"
        strokeWidth="2"
      />

      <circle cx="155" cy="23" r="4.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="136" cy="54" r="4" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="212" cy="78" r="4.5" fill="#1E40AF" stroke="#FFFFFF" strokeWidth="1.5" />

      <text x="155" y="14" textAnchor="middle" className="fill-blue-800 text-[10px] font-mono font-semibold">Z</text>
      <text x="122" y="54" textAnchor="end" className="fill-blue-700 text-[10px] font-mono font-semibold">P</text>
      <text x="223" y="81" className="fill-blue-900 text-[10px] font-mono font-semibold">S</text>

      <line x1="212" y1="78" x2="318" y2="92" stroke="#1D4ED8" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
      <polygon points="292,50 378,66 378,158 292,142" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.4" />
      <ellipse cx="335" cy="104" rx="28" ry="22" fill="none" stroke="#1D4ED8" strokeWidth="1.1" strokeOpacity="0.5" />
      <line x1="307" y1="104" x2="363" y2="104" stroke="#BFDBFE" strokeWidth="1" />
      <line x1="335" y1="82" x2="335" y2="126" stroke="#BFDBFE" strokeWidth="1" />
      <circle cx="322" cy="94" r="3.5" fill="#1D4ED8" />
      <text x="335" y="176" textAnchor="middle" className="fill-blue-800/70 text-[9.5px] font-mono">
        2D projection plane
      </text>
    </svg>
  );
}

function PhotometryHeroArtwork() {
  return (
    <svg
      viewBox="0 0 420 210"
      className="w-full h-auto block"
      role="img"
      aria-label="Illustration of Planck blackbody spectrum curves across filter bands paired with an eclipsing binary light curve"
    >
      {/* Top panel: Planck curves across shaded yellow/amber bands */}
      <g>
        <rect x="28" y="16" width="364" height="84" rx="6" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1" />
        <rect x="78" y="17" width="26" height="82" fill="#F59E0B" fillOpacity="0.09" />
        <rect x="114" y="17" width="30" height="82" fill="#FBBF24" fillOpacity="0.14" />
        <rect x="156" y="17" width="30" height="82" fill="#D97706" fillOpacity="0.12" />
        <rect x="200" y="17" width="34" height="82" fill="#B45309" fillOpacity="0.09" />
        <rect x="308" y="17" width="44" height="82" fill="#92400E" fillOpacity="0.08" />

        <text x="91" y="30" textAnchor="middle" className="fill-amber-700 text-[8.5px] font-mono">U</text>
        <text x="129" y="30" textAnchor="middle" className="fill-amber-800 text-[8.5px] font-mono">B</text>
        <text x="171" y="30" textAnchor="middle" className="fill-amber-800 text-[8.5px] font-mono">V</text>
        <text x="217" y="30" textAnchor="middle" className="fill-amber-900 text-[8.5px] font-mono">R</text>
        <text x="330" y="30" textAnchor="middle" className="fill-amber-950 text-[8.5px] font-mono">K</text>

        {/* Primary star Planck curve */}
        <path
          d="M36,92 C66,80 92,26 124,26 C160,26 218,74 382,91"
          fill="none"
          stroke="#D97706"
          strokeWidth="2.4"
        />
        {/* Companion star Planck curve */}
        <path
          d="M36,95 C100,94 148,70 198,54 C244,40 310,64 382,82"
          fill="none"
          stroke="#92400E"
          strokeWidth="2.1"
          strokeOpacity="0.8"
        />
      </g>

      {/* Bottom panel: Eclipsing binary light curve */}
      <g>
        <rect x="28" y="114" width="364" height="80" rx="6" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1" />
        <line x1="40" y1="132" x2="380" y2="132" stroke="#FEF3C7" strokeWidth="1.5" />
        <path
          d="M40,132 L92,132 C104,132 108,180 124,180 L144,180 C160,180 164,132 176,132 L254,132 C266,132 270,154 282,154 L298,154 C310,154 314,132 326,132 L380,132"
          fill="none"
          stroke="#D97706"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M96,132 L112,175 L156,175 L172,132"
          fill="none"
          stroke="#78350F"
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        <text x="134" y="190" textAnchor="middle" className="fill-amber-900 text-[9px] font-mono">
          Primary (δ₁)
        </text>
        <text x="290" y="170" textAnchor="middle" className="fill-amber-800/80 text-[9px] font-mono">
          Secondary (δ₂)
        </text>
      </g>
    </svg>
  );
}

export function HomePage({ onNavigate }: { onNavigate: (pageId: PageId) => void }) {
  return (
    <div className="space-y-10">
      {/* Editorial Hero Header */}
      <section className="max-w-3xl space-y-3 pt-2">
        <div className="text-xs font-medium tracking-wide text-slate-500">
          IOAA Astronomy & Astrophysics · Interactive Monograph
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance leading-[1.15]">
          Two sections: <span className="text-blue-700">Geometry</span> and{' '}
          <span className="text-amber-700">Photometry</span>
        </h1>
        <p className="prose-math text-[15.5px] leading-relaxed text-slate-600">
          <MathProse text="Sixteen focused, single-concept pages split cleanly between **blue** celestial geometry and **yellow** stellar photometry & eclipsing binaries. Every module pairs live diagrams, analytical limit branches, and a worked Olympiad problem." />
        </p>
      </section>

      {/* Dual-track balanced hero cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Section 1: Geometry (Blue scheme) */}
        <article className="rounded-2xl border border-blue-200 bg-white overflow-hidden flex flex-col">
          <div className="px-6 pt-5 pb-3 border-b border-blue-100 bg-blue-50/45">
            <GeometryHeroArtwork />
          </div>

          <div className="p-6 flex-1 flex flex-col space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-blue-600" />
                <span>Section 1 · 8 Concepts</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                Geometry
              </h2>
              <p className="prose-math text-[14px] leading-relaxed text-slate-600">
                <MathProse text="One shared spherical state couples a rotatable 3D celestial sphere with synced 2D stereographic and gnomonic planes, explicit azimuth conventions ($\mathrm{N}\to\mathrm{E}$ or $\mathrm{S}\to\mathrm{W}$), diurnal parallax, and eclipse shadow cones." />
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-blue-100 pt-4 text-xs">
              {GEOMETRY_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onNavigate(ch.id)}
                  className="flex items-center justify-between py-1.5 text-left text-slate-700 hover:text-blue-700 transition-colors cursor-pointer group min-h-[34px]"
                >
                  <span className="truncate font-medium">{ch.label}</span>
                  <span className="text-[11px] text-slate-400 group-hover:text-blue-600 ml-2 shrink-0">
                    {ch.group}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-auto pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('triangle-laws')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors cursor-pointer min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>Explore Geometry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('eclipses')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/50 px-4 py-2.5 text-sm font-medium text-blue-800 hover:bg-blue-100/70 transition-colors cursor-pointer min-h-[42px]"
              >
                Shadow Cones
              </button>
            </div>
          </div>
        </article>

        {/* Section 2: Photometry (Yellow / Warm Amber scheme) */}
        <article className="rounded-2xl border border-amber-200 bg-white overflow-hidden flex flex-col">
          <div className="px-6 pt-5 pb-3 border-b border-amber-100 bg-amber-50/55">
            <PhotometryHeroArtwork />
          </div>

          <div className="p-6 flex-1 flex flex-col space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-700 inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Section 2 · 8 Concepts</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                Photometry
              </h2>
              <p className="prose-math text-[14px] leading-relaxed text-slate-600">
                <MathProse text="Covers Pogson’s magnitude law, Planck filter-band contrasts, and Bouguer airmass extinction alongside synchronized eclipsing binary sky-plane orbits, limb-darkened light curves, and radial velocity mass functions." />
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-amber-100 pt-4 text-xs">
              {PHOTOMETRY_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onNavigate(ch.id)}
                  className="flex items-center justify-between py-1.5 text-left text-slate-700 hover:text-amber-800 transition-colors cursor-pointer group min-h-[34px]"
                >
                  <span className="truncate font-medium">{ch.label}</span>
                  <span className="text-[11px] text-slate-400 group-hover:text-amber-700 ml-2 shrink-0">
                    {ch.group}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-auto pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('photometry-pogson')}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-500 transition-colors cursor-pointer min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                <span>Explore Photometry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('binary-sky-geometry')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-2.5 text-sm font-medium text-amber-900 hover:bg-amber-100/70 transition-colors cursor-pointer min-h-[42px]"
              >
                Binary Orbits
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* Compact methodological strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-slate-200 pt-6 text-sm">
        <div className="space-y-1">
          <div className="font-semibold text-slate-900">Explicit conventions</div>
          <p className="text-xs leading-relaxed text-slate-600">
            Azimuth origin, projection mode, filter passband, and orbital phase stay visible across every synced view.
          </p>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-slate-900">Analytical limit branches</div>
          <p className="text-xs leading-relaxed text-slate-600">
            <MathProse text="Highlights singularities instead of clamping: $\phi = \pm 90^\circ$, $z \ge 70^\circ$ airmass divergence, grazing eclipses, and Planck vs. $T^4$ traps." />
          </p>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-slate-900">Worked Olympiad problems</div>
          <p className="text-xs leading-relaxed text-slate-600">
            Every page includes a collapsible derivation with a one-click preset that loads the problem parameters straight into the visualizer.
          </p>
        </div>
      </section>
    </div>
  );
}
