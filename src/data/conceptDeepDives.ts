import type { PageId } from '../math/types';

export interface ConceptExample {
  title: string;
  body: string;
  resultTex?: string;
}

export interface ConceptDeepDiveEntry {
  theme: 'blue' | 'amber';
  heading: string;
  explanation: string;
  examples: [ConceptExample, ConceptExample];
}

export type ConceptPageId = Exclude<PageId, 'home'>;

export const CONCEPT_DEEP_DIVES: Record<ConceptPageId, ConceptDeepDiveEntry> = {
  'triangle-laws': {
    theme: 'blue',
    heading: 'Why curved triangles need spherical laws',
    explanation:
      'On a flat sheet, straight lines stay parallel and the three angles of a triangle always sum to $180^\\circ$. On the celestial sphere—or on Earth’s surface—shortest paths are **great circles** (intersections with planes through the center). Because every great circle bends inward toward the center, triangles bulge outward: sides and angles are *both* measured in degrees or radians, and the planar law of cosines overestimates chord-like separations whenever sides exceed a few degrees.',
    examples: [
      {
        title: 'London to New York great-circle flight',
        body: 'Using the North Pole as the third vertex gives colatitudes $b = 38.5^\\circ$ ($51.5^\\circ\\text{ N}$), $c = 49.3^\\circ$ ($40.7^\\circ\\text{ N}$), and longitude gap $A = 74^\\circ$. The spherical law of cosines yields a great-circle arc far shorter than sailing west along a constant-latitude parallel.',
        resultTex: 'a = 50.18^\\circ \\approx 5{,}579\\text{ km}',
      },
      {
        title: 'Right-triangle shortcut (Napier’s rule)',
        body: 'When one angle is $90^\\circ$—for example, a star at the horizon or on the prime vertical—the cosine law drops its $\\sin b\\sin c\\cos A$ term and collapses to a Pythagorean-like identity on angles: $\\cos c = \\cos a \\cos b$.',
        resultTex: '\\cos c = \\cos a \\cos b \\xrightarrow{a,b\\ll 1} c^2 \\approx a^2 + b^2',
      },
    ],
  },

  'girard-polar': {
    theme: 'blue',
    heading: 'Angle excess as literal sky area',
    explanation:
      'Unlike Euclidean geometry where similar triangles can be scaled arbitrarily without changing angles, a spherical triangle’s angles **uniquely lock its area**. The extra angle sum above $180^\\circ$—called the **spherical excess** $E$—equals the solid angle subtended by the triangle in steradians. Its **polar dual** $T\'$ replaces each side with the pole of the opposite great circle, turning hard angle-finding problems into ordinary side-cosine problems.',
    examples: [
      {
        title: 'One-eighth of the entire sky',
        body: 'Connect the North Pole ($\\delta = 90^\\circ$) to two points on the celestial equator $90^\\circ$ apart in right ascension. All three interior angles are $90^\\circ$, so the angle sum is $270^\\circ$—an excess of $\\pi/2\\text{ rad}$ out of $4\\pi\\text{ sr}$ total sphere area.',
        resultTex: 'E = 270^\\circ - 180^\\circ = \\frac{\\pi}{2}\\text{ sr} = \\frac{1}{8}(4\\pi)',
      },
      {
        title: 'Equilateral $70^\\circ$–$70^\\circ$–$70^\\circ$ patch',
        body: 'An equilateral triangle whose interior angles are just $10^\\circ$ wider than flat $60^\\circ$ angles already wraps around more than $4\\%$ of the full celestial sphere—roughly $1{,}719\\text{ deg}^2$ of sky.',
        resultTex: 'E = 30^\\circ = 0.5236\\text{ sr} \\approx 4.17\\%\\text{ of sky}',
      },
    ],
  },

  'astronomical-triangle': {
    theme: 'blue',
    heading: 'Bridging Earth’s spin with the local horizon',
    explanation:
      'The **PZS triangle** links three points that sit in different worlds: the observer’s local overhead point (**Z**, zenith), Earth’s rotation pole (**P**), and the target star (**S**). As Earth rotates uniformly once per sidereal day, only the hour angle $H = \\mathrm{LST} - \\alpha$ changes while colatitude $90^\\circ - \\phi$ and polar distance $90^\\circ - \\delta$ stay fixed. Solving this single triangle gives altitude, azimuth, rising/setting times, and whether a star never sets (circumpolar).',
    examples: [
      {
        title: 'Betelgeuse rising from $\\phi = 45^\\circ\\text{ N}$',
        body: 'With declination $\\delta = +7.4^\\circ$, setting altitude $a = 0^\\circ$ gives $\\cos H_0 = -\\tan 45^\\circ\\tan 7.4^\\circ \\approx -0.130$. Betelgeuse rises north of due East at $A_{\\mathrm{rise}} = 79.5^\\circ$ (measured $\\mathrm{N}\\to\\mathrm{E}$) and stays above the horizon for slightly over half a sidereal day.',
        resultTex: 'H_0 \\approx 6.50\\text{ h} \\implies T_{\\mathrm{up}} \\approx 13.0\\text{ h}',
      },
      {
        title: 'Midnight Sun & polar circle boundary',
        body: 'A star is circumpolar when its polar distance fits inside the observer’s latitude: $90^\\circ - \\delta < \\phi$, i.e. $\\delta > 90^\\circ - \\phi$. At the summer solstice ($\\delta_\\odot = +23.4^\\circ$), the Sun stays above the horizon all 24 hours everywhere north of $\\phi = 66.6^\\circ\\text{ N}$.',
        resultTex: '\\delta_\\odot + \\phi \\ge 90^\\circ \\implies \\text{no sunset}',
      },
    ],
  },

  'frame-rotations': {
    theme: 'blue',
    heading: 'One sphere, three natural coordinate axes',
    explanation:
      'Every sky coordinate system is simply a rigid 3D rotation of the exact same unit sphere. The **equatorial** frame aligns with Earth’s spin axis, the **ecliptic** frame aligns with Earth’s orbital plane (tilted by obliquity $\\varepsilon \\approx 23.44^\\circ$), and the **galactic** frame aligns with the Milky Way disk (whose pole sits at $\\alpha_{\\mathrm{NGP}} \\approx 192.9^\\circ, \\delta_{\\mathrm{NGP}} \\approx +27.1^\\circ$). Because rigid rotations are orthogonal ($R \\in SO(3)$), the angular distance between any two stars never changes.',
    examples: [
      {
        title: 'Sun’s declination at the solstices',
        body: 'The Sun moves strictly along the ecliptic ($\\beta = 0^\\circ$). Rotating by $\\varepsilon = 23.44^\\circ$ turns ecliptic longitude $\\lambda = 90^\\circ$ (June solstice) directly into equatorial declination $\\delta = +23.44^\\circ$, and $\\lambda = 270^\\circ$ into $\\delta = -23.44^\\circ$.',
        resultTex: '\\sin\\delta = \\sin\\varepsilon\\,\\sin\\lambda',
      },
      {
        title: 'Where the Galactic Center sits in the sky',
        body: 'Sagittarius A* defines galactic origin $(l, b) = (0^\\circ, 0^\\circ)$, which rotates to $\\delta \\approx -29^\\circ$ in equatorial coordinates. That puts it near the zenith for southern observers while keeping it low over the southern horizon from mid-northern latitudes.',
        resultTex: '(l, b) = (0^\\circ, 0^\\circ) \\to (\\alpha, \\delta) \\approx (266.4^\\circ, -29.0^\\circ)',
      },
    ],
  },

  stereographic: {
    theme: 'blue',
    heading: 'Preserving local shapes and sky circles',
    explanation:
      'Stereographic projection casts the sky from the **opposite pole** (the nadir) onto a plane tangent at the zenith (or passing through the equator). Its defining gift is **conformality**: tiny triangles and crossing angles between great circles look undistorted everywhere on the map. Better yet, every circle on the sphere—whether a great circle or a small almucantar—projects to an exact circle on the flat sheet, though its **projected center** shifts outward away from the circle’s true pole.',
    examples: [
      {
        title: 'Planispheres and wide all-sky star charts',
        body: 'Because constellations keep their exact local shapes even near the horizon ($\\theta = 90^\\circ$), star-wheel planispheres use stereographic projection. Local scale doubles gently from zenith ($k=1$) to horizon ($k=2$), keeping Orion recognizable anywhere on the wheel.',
        resultTex: 'k(\\theta) = \\sec^2(\\theta/2) \\implies k(90^\\circ) = 2.00',
      },
      {
        title: 'Circle distortion vs. angle perfection',
        body: 'An almucantar circle at zenith distance $\\theta = 60^\\circ$ expands its local area by $k^2 = (1.333)^2 \\approx 1.78\\times$, yet every Tissot indicatrix remains a pure circle—zero shearing or stretching along one direction.',
        resultTex: 'k(60^\\circ) = 1.333, \\qquad k_{\\mathrm{rad}}/k_{\\mathrm{tan}} = 1',
      },
    ],
  },

  gnomonic: {
    theme: 'blue',
    heading: 'Straight geodesics—perfect for plate astrometry',
    explanation:
      'Gnomonic (central) projection shoots rays straight outward from the **center of the sphere** onto a flat tangent plane—the exact geometry of a pinhole camera or narrow-field telescope CCD. Every great circle lies in a plane through the sphere’s center, so its shadow on the tangent plane is a **perfect straight line**. That makes gnomonic charts ideal for plotting meteor trails or finding shortest paths, at the cost of exploding distortion as you approach $90^\\circ$ from the center.',
    examples: [
      {
        title: 'Meteor shower radiant back-tracing',
        body: 'Because meteors enter Earth’s atmosphere on parallel tracks, their apparent paths are great circles converging on a single sky point—the **radiant**. Plotting observed trails on a gnomonic chart lets you draw straight rulers right back to the intersection point.',
        resultTex: 'r(\\theta) = R\\tan\\theta \\xrightarrow{\\theta\\to 90^\\circ} \\infty',
      },
      {
        title: 'Why wide-angle lenses stretch the corners',
        body: 'At $45^\\circ$ off-axis ($90^\\circ$ full field), radial scale doubles ($\\sec^2 45^\\circ = 2$) while tangential scale grows only as $\\sec 45^\\circ \\approx 1.41$. By $60^\\circ$ off-axis, radial stretch jumps to $4\\times$—explaining why wide rectilinear photos visibly elongate stars and faces near frame edges.',
        resultTex: 'k_{\\mathrm{rad}}(60^\\circ) = 4.00, \\qquad k_{\\mathrm{tan}}(60^\\circ) = 2.00',
      },
    ],
  },

  parallax: {
    theme: 'blue',
    heading: 'Why two observers on Earth disagree on where the Moon sits',
    explanation:
      'Catalog coordinates describe where a body appears from **Earth’s center** (geocentric). A real observer stands one Earth radius $R_\\oplus$ away on the surface, which shifts nearby Solar System bodies *downward* toward the horizon (larger zenith distance $z\' > z$). The shift vanishes overhead ($z=0^\\circ$) and peaks at the horizon ($z=90^\\circ$), defining the **horizontal parallax** $\\pi_0 = \\arcsin(R_\\oplus / d)$.',
    examples: [
      {
        title: 'Moon vs. Sun diurnal shift',
        body: 'At $d = 384{,}400\\text{ km}$, the Moon’s equatorial horizontal parallax is nearly a full degree—almost **two lunar diameters** across the sky between moonrise and moonset! The Sun is $390\\times$ farther away, so its parallax is tiny ($8.79\\text{ arcsec}$).',
        resultTex: '\\pi_{0,\\mathrm{Moon}} \\approx 57.0\', \\qquad \\pi_{0,\\mathrm{Sun}} \\approx 8.79"',
      },
      {
        title: 'Geometric horizon dip from a hilltop',
        body: 'Standing $h = 100\\text{ m}$ above sea level lowers the apparent sea horizon below horizontal because your line of sight drops to touch the curved Earth tangent point—shifting sunrise slightly earlier and sunset slightly later.',
        resultTex: '\\delta_{\\mathrm{dip}} = \\arccos\\!\\left(\\frac{R_\\oplus}{R_\\oplus + h}\\right) \\approx 19.3\'',
      },
    ],
  },

  eclipses: {
    theme: 'blue',
    heading: 'Two cones, a tilted orbit, and a cosmic coincidence',
    explanation:
      'An extended Sun casts both a dark tapering **umbra** (Sun fully hidden) and a wider **penumbra** (Sun partially hidden) behind the Moon or Earth. Because the Sun and Moon have nearly identical angular diameters ($\\approx 0.5^\\circ$) seen from Earth, slight orbital eccentricity flips solar eclipses between **total** (perigee) and **annular** (apogee). Eclipses happen only when New or Full Moon occurs near a **lunar node**, because the Moon’s orbit tilts $5.14^\\circ$ relative to the ecliptic.',
    examples: [
      {
        title: 'Hybrid eclipse flip via Earth’s curvature',
        body: 'When the Moon’s umbral tip falls just short of Earth’s center but exceeds Earth’s surface radius near mid-eclipse, the extra $R_\\oplus$ proximity swells the Moon’s apparent size by up to $1.6\\%$, flipping the track from **annular → total → annular**.',
        resultTex: '\\Delta\\theta_{\\mathrm{Moon}} \\approx +1.6\\% \\text{ at zenith}',
      },
      {
        title: 'Why eclipses do not happen every month',
        body: 'Away from the nodes, the Moon passes up to $5.14^\\circ$ north or south of the Sun—more than $10$ solar diameters wide. Only inside the ecliptic node window ($|\\beta_\\mathrm{Moon}| \\lesssim 1.5^\\circ$ for solar eclipses) can shadows actually touch Earth.',
        resultTex: '\\sin\\beta_{\\mathrm{lim}} \\approx \\sin i \\sin\\Delta\\lambda_{\\mathrm{node}}',
      },
    ],
  },

  'photometry-pogson': {
    theme: 'amber',
    heading: 'Why astronomers still use an inverted log scale',
    explanation:
      'Human eyes respond roughly logarithmically to brightness, so ancient astronomers grouped stars into classes $1$ (brightest) through $6$ (faintest naked-eye). Norman Pogson formalized this in 1856: a $5$-magnitude drop equals an exact factor of $100$ in flux. Because magnitudes are inverted logarithms, **fainter stars carry larger numbers**, and you must always convert magnitudes back to linear **flux** before adding unresolved stars together.',
    examples: [
      {
        title: 'Sirius vs. Vega (flux ratio)',
        body: 'Sirius shines at $m_V = -1.46$ while Vega sits near the traditional zero-point $m_V = +0.03$. Their $1.49\\text{ mag}$ gap means Sirius delivers nearly **four times** as much visual energy per square meter to your eye.',
        resultTex: '\\frac{F_{\\mathrm{Sirius}}}{F_{\\mathrm{Vega}}} = 10^{0.4(0.03 - (-1.46))} \\approx 3.94',
      },
      {
        title: 'Alpha Centauri AB unresolved combination',
        body: 'Alpha Centauri A ($m = -0.01$) and B ($m = +1.33$) appear as a single bright point to the naked eye. Their combined magnitude is strictly *brighter* than either star—never their average ($+0.66$).',
        resultTex: 'm_{\\mathrm{tot}} = -2.5\\log_{10}\\!(10^{0.004} + 10^{-0.532}) \\approx -0.29',
      },
    ],
  },

  'photometry-blackbody': {
    theme: 'amber',
    heading: 'Color as an instant thermometer for stars',
    explanation:
      'Stars approximate thermal **blackbodies** described by Planck’s law $B_\\lambda(T)$. Hotter stars do not just emit vastly more total energy ($\\propto T^4$); their entire spectral peak slides toward shorter, bluer wavelengths ($\\lambda_{\\max} \\propto T^{-1}$). Measuring brightness through two filters (like $B$ and $V$) yields a **color index** $B - V$ that stays completely independent of distance (ignoring dust)—turning a pair of magnitude measurements into an effective temperature.',
    examples: [
      {
        title: 'Why Rigel looks blue-white and Betelgeuse red',
        body: 'Rigel ($T \\approx 12{,}000\\text{ K}$) peaks in the ultraviolet ($\\lambda_{\\max} \\approx 241\\text{ nm}$) and slopes down across visible light, giving a negative color ($B-V \\approx -0.03$). Betelgeuse ($T \\approx 3{,}600\\text{ K}$) peaks in the near-IR ($\\lambda_{\\max} \\approx 805\\text{ nm}$), making it shine bright red ($B-V \\approx +1.85$).',
        resultTex: '\\lambda_{\\max} = \\frac{2.898\\times 10^6\\text{ nm}\\cdot\\text{K}}{T}',
      },
      {
        title: 'Why infrared eclipses expose cool companions',
        body: 'In an A0V ($10{,}000\\text{ K}$) + K2V ($5{,}000\\text{ K}$) pair, the cooler star emits only $3.8\\%$ of the hot star’s surface brightness in blue $B$ light—but jumps to $34.2\\%$ in infrared $K$ light, making its secondary eclipse nearly $9\\times$ deeper relative to the primary.',
        resultTex: 'B_B(T_2)/B_B(T_1) = 3.79\\%, \\quad B_K(T_2)/B_K(T_1) = 34.2\\%',
      },
    ],
  },

  'photometry-extinction': {
    theme: 'amber',
    heading: 'Looking straight up vs. peering through the horizon haze',
    explanation:
      'Every ground-based photon must cross Earth’s atmosphere. Looking straight overhead (**zenith**, $z = 0^\\circ$) passes through $1$ **airmass** ($X = 1$). Lowering the telescope toward the horizon lengthens the slant path through air and aerosols roughly as $X \\approx \\sec z$, dimming stars linearly in magnitudes ($m_{\\mathrm{obs}} = m_0 + k_\\lambda X$)—with blue light scattered far more harshly than red because Rayleigh scattering scales as $\\lambda^{-4}$.',
    examples: [
      {
        title: 'Zenith vs. $30^\\circ$ altitude ($z = 60^\\circ$)',
        body: 'At a clear mountain site ($k_V = 0.20\\text{ mag/airmass}$), dropping from zenith ($X=1$) to $30^\\circ$ altitude ($X=2$) adds $0.40\\text{ mag}$ of extinction—blocking over **30%** of the star’s visual photons before they ever hit your camera.',
        resultTex: 'F/F_0 = 10^{-0.4(0.20 \\times 2)} \\approx 69.2\\%',
      },
      {
        title: 'How precise does exoplanet photometry need to be?',
        body: 'An Earth-like transit dims a Sun-like star by just $84\\text{ ppm}$ ($\\approx 0.09\\text{ mmag}$), while a hot Jupiter dims it by $\\sim 1\\%$ ($10\\text{ mmag}$). Because $\\sigma_m \\approx 1.0857/\\mathrm{SNR}$, chasing **1 mmag** precision demands over a million collected photons.',
        resultTex: '\\sigma_m = 0.001\\text{ mag} \\implies \\mathrm{SNR} \\approx 1{,}086',
      },
    ],
  },

  'binary-sky-geometry': {
    theme: 'amber',
    heading: 'Projecting a tilted 3D ellipse onto a flat sky',
    explanation:
      'An eclipsing binary can only dip when the two stellar disks actually overlap along our line of sight—meaning the sky-plane separation $d$ at conjunction drops below the sum of their radii ($R_1 + R_2$). That minimum separation is expressed as the dimensionless **impact parameter** $b$. In an eccentric orbit, the companion passes closer at one conjunction than the other, so a system can show a crisp **primary eclipse** with no secondary eclipse at all!',
    examples: [
      {
        title: 'Edge-on vs. barely grazing inclination',
        body: 'If $R_1 + R_2 = 0.25a$ in a circular orbit, eclipses require $\\cos i < 0.25$, or $i > 75.5^\\circ$. Dropping inclination by just one degree below $75.5^\\circ$ erases both eclipses entirely, even though the stars continue orbiting identically.',
        resultTex: 'i_{\\min} = \\arccos\\!\\left(\\frac{R_1 + R_2}{a}\\right) \\approx 75.5^\\circ',
      },
      {
        title: 'Single-eclipse eccentric trap',
        body: 'At $e = 0.4$ with periastron aimed toward Earth ($\\omega = 90^\\circ$), the primary conjunction occurs at separation $r = 0.6a$ while the secondary occurs at $r = 1.4a$—more than doubling the impact parameter and easily missing the disk completely.',
        resultTex: '\\frac{b_{\\mathrm{sec}}}{b_{\\mathrm{pri}}} = \\frac{1 + e\\sin\\omega}{1 - e\\sin\\omega} = \\frac{1.4}{0.6} \\approx 2.33',
      },
    ],
  },

  'binary-phase-timing': {
    theme: 'amber',
    heading: 'Timing eclipses directly measures orbital eccentricity',
    explanation:
      'Kepler’s second law sweeps equal areas in equal times, so a star moves **fastest near periastron** and **slowest near apastron**. In a circular orbit, secondary eclipse falls dead-center at phase $\\phi_{\\mathrm{sec}} = 0.5$ with equal eclipse duration ($D_{\\mathrm{sec}} = D_{\\mathrm{pri}}$). Any shift away from $0.5$ measures $e\\cos\\omega$ (along the line of nodes), while unequal eclipse durations measure $e\\sin\\omega$ (along the line of sight).',
    examples: [
      {
        title: 'Reading $e\\cos\\omega$ off a light curve',
        body: 'If secondary minimum arrives at phase $\\phi_{\\mathrm{sec}} = 0.62$ instead of $0.50$, the star took longer traveling from primary to secondary than back. In our relative-orbit convention ($\\omega$ of star 2), that gives a negative $e\\cos\\omega$; textbooks using star 1’s angle $\\omega_1 = \\omega + \\pi$ flip the sign to $+0.19$.',
        resultTex: 'e\\cos\\omega \\approx -\\frac{\\pi}{2}(0.62 - 0.50) \\approx -0.19 \\quad (e\\cos\\omega_1 \\approx +0.19)',
      },
      {
        title: 'Unequal eclipse widths reveal $e\\sin\\omega$',
        body: 'Because orbital speed scales inversely with distance ($v \\propto 1/r$), a conjunction occurring near apastron lingers longer in front of its partner. In the relative-orbit convention ($\\nu_{\\mathrm{pri}} = \\tfrac{3\\pi}{2}-\\omega$), a wider primary than secondary gives positive $e\\sin\\omega$.',
        resultTex: '\\frac{D_{\\mathrm{pri}} - D_{\\mathrm{sec}}}{D_{\\mathrm{pri}} + D_{\\mathrm{sec}}} \\approx e\\sin\\omega',
      },
    ],
  },

  'binary-rv-coupling': {
    theme: 'amber',
    heading: 'Weighing stars with Doppler shifts and Kepler’s third law',
    explanation:
      'A light curve alone gives *relative* sizes ($R_1/a, R_2/a$), never physical kilometers or kilograms. Coupling it with **Doppler radial velocity** curves ($v_{r,1}, v_{r,2}$) supplies the missing physical scale in meters per second. In a **double-lined binary (SB2)**, the amplitude ratio locks the mass ratio ($M_2/M_1 = K_1/K_2$), and eclipse visibility fixes $\\sin i \\approx 1$—yielding two of the most accurate stellar masses measured in all of astrophysics.',
    examples: [
      {
        title: 'Reading mass ratio directly from SB2 amplitudes',
        body: 'If star 1 whips back and forth at $K_1 = 90\\text{ km/s}$ while star 2 moves at only $K_2 = 45\\text{ km/s}$, star 2 must sit twice as close to the center of mass—making it exactly **twice as massive** as star 1.',
        resultTex: 'q = \\frac{M_2}{M_1} = \\frac{K_1}{K_2} = \\frac{90}{45} = 2.0',
      },
      {
        title: 'Single-lined (SB1) dark-companion limit',
        body: 'When only one spectrum is visible (like a star orbited by a neutron star or black hole), the RV curve yields the **mass function** $f(m) = M_2^3\\sin^3 i / (M_1 + M_2)^2$. Because $\\sin^3 i \\le 1$ and $M_1 > 0$, $f(m)$ sets a strict lower bound on the unseen partner’s mass.',
        resultTex: 'M_2 \\ge f(m) \\;\\text{(minimum possible companion mass)}',
      },
    ],
  },

  'binary-photometry-ld': {
    theme: 'amber',
    heading: 'Why real stellar disks glow brighter at center than edge',
    explanation:
      'When you look at the **center** of a star’s disk ($\\mu = 1$), your line of sight probes deeper, hotter layers of the photosphere. Near the **limb** ($\\mu \\to 0$), you glance shallowly through cooler, dimmer upper gas. That smooth darkening turns idealized flat-bottomed box transits into curved U-shaped bowls—and affects blue light much more strongly than infrared because Planck brightness reacts steeply to temperature.',
    examples: [
      {
        title: 'Curved U-shape vs. flat-bottomed box',
        body: 'Even during a total planetary transit where $R_p/R_\\star = 0.10$, center-to-limb darkening ($u_1 = 0.6$) deepens mid-transit from the naive geometric area fraction ($1.00\\%$) to roughly $1.25\\%$—a $25\\%$ error if ignored!',
        resultTex: '\\delta_{\\mathrm{LD}}(0) > (R_p/R_\\star)^2 = 1.00\\%',
      },
      {
        title: 'Total vs. grazing V-shaped trough',
        body: 'If the smaller disk passes entirely inside the larger one, the transit flattens at the bottom during totality. If the disks only clip each other ($b > |R_1 - R_2|$), overlap peaks for only an instant, sculpting a sharp **V-shaped** dip easily confused with a faint grazing binary.',
        resultTex: '|R_1 - R_2| < b < R_1 + R_2 \\implies \\text{V-shaped}',
      },
    ],
  },

  'binary-degeneracies': {
    theme: 'amber',
    heading: 'When an unseen neighbor shrinks every eclipse',
    explanation:
      'Many stars live in triple systems or share a telescope pixel with an unrelated background star. That extra constant **third light** ($l_3$) lifts the baseline flux from $L_1 + L_2$ to $L_1 + L_2 + L_3$ while leaving the physical eclipse area unchanged. As a result, *both* primary and secondary dips get diluted by the factor $(1 - l_3)$, fooling naive observers into underestimating stellar radii—or mistaking a diluted binary for a tiny Earth-sized exoplanet!',
    examples: [
      {
        title: '50% blend cuts eclipse depth straight in half',
        body: 'If an equal-brightness neighbor adds $l_3 = 0.50$ of the total light, a true $20\\%$ binary eclipse looks like a mere $10\\%$ dip. Solving $\\delta = (R_p/R_\\star)^2$ shrinks the inferred companion radius by $\\sqrt{0.50} \\approx 0.71\\times$.',
        resultTex: '\\delta_{\\mathrm{obs}} = (1 - l_3)\\,\\delta_{\\mathrm{true}} = 10.0\\%',
      },
      {
        title: 'How astronomers catch the impostor',
        body: 'Constant background light **cannot** move eclipse clocks or change Doppler velocities. Comparing the **ratio** $\\delta_{\\mathrm{sec}}/\\delta_{\\mathrm{pri}}$ cancels $(1 - l_3)$ cleanly, while high-resolution imaging and radial velocity curves expose whether the dip comes from a tiny planet or a blended star.',
        resultTex: '\\frac{\\delta_{\\mathrm{sec,obs}}}{\\delta_{\\mathrm{pri,obs}}} = \\frac{\\delta_{\\mathrm{sec,true}}}{\\delta_{\\mathrm{pri,true}}}',
      },
    ],
  },
};
