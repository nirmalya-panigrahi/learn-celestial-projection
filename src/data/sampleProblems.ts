import type { PageId, SphereState } from '../math/types';

export interface SolutionStep {
  title: string;
  explanation: string;
  tex?: string;
}

export interface SampleProblem {
  id: PageId;
  prompt: string;
  givenTex?: string;
  answerSummary: string;
  presetLabel: string;
  presetState: Partial<SphereState>;
  steps: SolutionStep[];
}

export type SpherePageId =
  | 'triangle-laws'
  | 'girard-polar'
  | 'astronomical-triangle'
  | 'frame-rotations'
  | 'stereographic'
  | 'gnomonic'
  | 'parallax'
  | 'eclipses';

export const SAMPLE_PROBLEMS: Record<SpherePageId, SampleProblem> = {
  'triangle-laws': {
    id: 'triangle-laws',
    prompt:
      'Find the exact angular separation $a$ between two stars with equatorial coordinates $(\\alpha_1, \\delta_1) = (0^\\circ, +30^\\circ)$ and $(\\alpha_2, \\delta_2) = (60^\\circ, +45^\\circ)$, and confirm why naive planar distance fails.',
    givenTex: 'b = 90^\\circ - \\delta_1 = 60^\\circ, \\qquad c = 90^\\circ - \\delta_2 = 45^\\circ, \\qquad A = \\Delta\\alpha = 60^\\circ',
    answerSummary: '$a = 48.72^\\circ$',
    presetLabel: 'Load stars onto sphere',
    presetState: {
      v1: { lonDeg: 0, latDeg: 90 },
      v2: { lonDeg: 0, latDeg: 30 },
      v3: { lonDeg: 60, latDeg: 45 },
      curvatureRadiusR: 1,
    },
    steps: [
      {
        title: 'Form the polar spherical triangle',
        explanation:
          'Choose $V_1$ as the North Celestial Pole ($\\delta = 90^\\circ$), $V_2$ as star 1, and $V_3$ as star 2. The two sides meeting at the pole are the colatitudes $c = 45^\\circ$ and $b = 60^\\circ$, enclosing dihedral angle $A = 60^\\circ$.',
      },
      {
        title: 'Apply the spherical Law of Cosines for sides',
        explanation: 'Substitute into $\\cos a = \\cos b \\cos c + \\sin b \\sin c \\cos A$:',
        tex: '\\cos a = \\cos 60^\\circ \\cos 45^\\circ + \\sin 60^\\circ \\sin 45^\\circ \\cos 60^\\circ = \\frac{\\sqrt{2}(2 + \\sqrt{3})}{8} \\approx 0.65974',
      },
      {
        title: 'Invert cosine and compare with planar approximation',
        explanation:
          'Taking $\\arccos$ gives the exact arc separation. By contrast, the planar law of cosines on $(b,c,A)$ gives $54.08^\\circ$, an error of more than $5^\\circ$ because spherical curvature pulls meridians closer together.',
        tex: 'a = \\arccos(0.65974) \\approx 48.72^\\circ',
      },
    ],
  },

  'girard-polar': {
    id: 'girard-polar',
    prompt:
      'A sky survey patch is bounded by three great circles forming a spherical triangle with interior angles $A = 95^\\circ$, $B = 80^\\circ$, and $C = 110^\\circ$. Determine its spherical excess $E$, fraction of the celestial sphere, area in square degrees, and the side lengths of its polar dual triangle $T\'$.',
    givenTex: 'A = 95^\\circ, \\qquad B = 80^\\circ, \\qquad C = 110^\\circ',
    answerSummary: '$E = \\tfrac{7\\pi}{12}\\text{ rad} \\;(14.58\\%),\\; \\Omega \\approx 6016\\text{ deg}^2$',
    presetLabel: 'Load trirectangular limit',
    presetState: {
      v1: { lonDeg: 0, latDeg: 0 },
      v2: { lonDeg: 90, latDeg: 0 },
      v3: { lonDeg: 0, latDeg: 90 },
      showPolarDual: true,
    },
    steps: [
      {
        title: 'Compute spherical excess $E$',
        explanation: 'Convert the excess above $180^\\circ$ directly to radians:',
        tex: 'E = (95^\\circ + 80^\\circ + 110^\\circ) - 180^\\circ = 105^\\circ = \\frac{7\\pi}{12}\\text{ rad} \\approx 1.8326\\text{ sr}',
      },
      {
        title: 'Convert solid angle to sky fraction and square degrees',
        explanation: 'Divide by $4\\pi$ for the sphere fraction and multiply by $(180/\\pi)^2 \\approx 3282.806\\text{ deg}^2/\\text{sr}$:',
        tex: '\\frac{E}{4\\pi} = \\frac{7}{48} \\approx 14.58\\%, \\qquad \\Omega = 1.8326 \\times 3282.81 \\approx 6016\\text{ deg}^2',
      },
      {
        title: 'Construct polar dual side lengths',
        explanation: 'Each side of $T\'$ is the supplement of the corresponding interior angle of $T$:',
        tex: "a' = 180^\\circ - A = 85^\\circ, \\qquad b' = 100^\\circ, \\qquad c' = 70^\\circ",
      },
    ],
  },

  'astronomical-triangle': {
    id: 'astronomical-triangle',
    prompt:
      'An observer at latitude $\\phi = +45^\\circ$ watches a star of declination $\\delta = +20^\\circ$ rise (neglect refraction). Compute its rising hour angle $H_0$, above-horizon duration $T_{\\text{up}}$, upper culmination altitude $h_{\\max}$, and rising azimuth in **both** the $\\text{N} \\to \\text{E}$ and $\\text{S} \\to \\text{W}$ conventions.',
    givenTex: '\\phi = +45^\\circ, \\qquad \\delta = +20^\\circ, \\qquad h = 0^\\circ',
    answerSummary: '$H_0 = 111.34^\\circ,\\; T_{\\text{up}} = 14.85^\\text{h}\\text{ sidereal } (\\approx 14.81^\\text{h}\\text{ solar}),\\; A_{0,N} = 61.07^\\circ,\\; A_{0,S} = 241.07^\\circ$',
    presetLabel: 'Load rising star ($\\phi=45^\\circ, \\delta=20^\\circ$)',
    presetState: {
      observerLatDeg: 45,
      targetDecDeg: 20,
      targetRaDeg: 0,
      lstDeg: 248.7,
    },
    steps: [
      {
        title: 'Solve for rising hour angle $H_0$',
        explanation: 'Setting $\\sin h = 0$ in $\\sin h = \\sin\\phi\\sin\\delta + \\cos\\phi\\cos\\delta\\cos H$ yields:',
        tex: '\\cos H_0 = -\\tan 45^\\circ \\tan 20^\\circ = -0.36397 \\implies H_0 = \\pm 111.34^\\circ',
      },
      {
        title: 'Find duration above horizon and culmination',
        explanation: 'Total above-horizon arc spans $2H_0$ sidereal degrees ($15^\\circ/\\text{h}_{\\text{sid}}$). Convert to normal clock (mean solar) time using $1\\text{ h}_{\\text{sid}} \\approx 23.9345/24\\text{ h}_{\\text{solar}}$:',
        tex: 'T_{\\text{up}} = \\frac{2 \\times 111.34^\\circ}{15^\\circ/\\text{h}} = 14.85\\text{ h}_{\\text{sid}} \\approx 14.81\\text{ h}_{\\text{solar}}, \\qquad h_{\\max} = 90^\\circ - |45^\\circ - 20^\\circ| = 65.0^\\circ',
      },
      {
        title: 'Compute rising azimuth in both conventions',
        explanation: 'At rising (eastern sky, $\\sin H < 0$), apply $\\cos A_{0,N} = \\sin\\delta / \\cos\\phi$:',
        tex: '\\cos A_{0,N} = \\frac{\\sin 20^\\circ}{\\cos 45^\\circ} = 0.48369 \\implies A_{0,N} = 61.07^\\circ, \\qquad A_{0,S} = (61.07^\\circ - 180^\\circ) \\bmod 360^\\circ = 241.07^\\circ',
      },
    ],
  },

  'frame-rotations': {
    id: 'frame-rotations',
    prompt:
      'Take the Sun on the ecliptic ($\\beta = 0^\\circ$) at longitude $\\lambda = 30^\\circ$ with obliquity $\\varepsilon = 23.439^\\circ$. Find its equatorial coordinates $(\\alpha, \\delta)$ and the instantaneous rate $d\\delta/d\\lambda$ at that instant.',
    givenTex: '\\lambda = 30^\\circ, \\qquad \\beta = 0^\\circ, \\qquad \\varepsilon = 23.439^\\circ',
    answerSummary: '$\\alpha = 27.91^\\circ,\\; \\delta = +11.47^\\circ,\\; d\\delta/d\\lambda = 0.3515$',
    presetLabel: 'Load Sun at $\\lambda = 30^\\circ$',
    presetState: {
      targetRaDeg: 27.91,
      targetDecDeg: 11.47,
      obliquityDeg: 23.439,
    },
    steps: [
      {
        title: 'Solve for declination $\\delta$',
        explanation: 'Setting $\\beta = 0^\\circ$ in the equatorial–ecliptic rotation gives $\\sin\\delta = \\sin\\varepsilon\\sin\\lambda$:',
        tex: '\\sin\\delta = \\sin(23.439^\\circ)\\sin(30^\\circ) = 0.19889 \\implies \\delta = +11.47^\\circ',
      },
      {
        title: 'Solve for right ascension $\\alpha$',
        explanation: 'Using $\\tan\\alpha = \\cos\\varepsilon\\tan\\lambda$ in the first quadrant ($0^\\circ < \\lambda < 90^\\circ$):',
        tex: '\\tan\\alpha = \\cos(23.439^\\circ)\\tan(30^\\circ) = 0.52971 \\implies \\alpha = 27.91^\\circ',
      },
      {
        title: 'Evaluate the declination rate $d\\delta/d\\lambda$',
        explanation: 'Differentiating $\\sin\\delta = \\sin\\varepsilon\\sin\\lambda$ gives the rate relative to ecliptic motion (compare maximum $\\sin\\varepsilon = 0.3978$ at equinoxes):',
        tex: '\\frac{d\\delta}{d\\lambda} = \\frac{\\sin(23.439^\\circ)\\cos(30^\\circ)}{\\cos(11.47^\\circ)} \\approx 0.3515',
      },
    ],
  },

  stereographic: {
    id: 'stereographic',
    prompt:
      'On an equatorial stereographic chart ($r = \\tan(\\zeta/2)$), a small circle of angular radius $r_0 = 20^\\circ$ is centered at spherical pole $\\theta_0 = 40^\\circ$ from the projection center. Find the Euclidean chart center $r_c$, radius $R_c$, and exact offset from the projected spherical pole $r_p$.',
    givenTex: '\\theta_0 = 40^\\circ, \\qquad r_0 = 20^\\circ',
    answerSummary: '$r_c = 0.3768,\\; R_c = 0.2005,\\; \\text{drift} = 0.0128\\text{ u}$',
    presetLabel: 'Load $\\theta_0 = 40^\\circ, r_0 = 20^\\circ$',
    presetState: {
      projCenterLonDeg: 0,
      projCenterLatDeg: 0,
      targetRaDeg: 0,
      targetDecDeg: 40,
      smallCircleRadiusDeg: 20,
      showTissot: true,
    },
    steps: [
      {
        title: 'Project the near and far diameter endpoints',
        explanation: 'Along the meridian connecting the center and circle pole, endpoints sit at $\\zeta = \\theta_0 \\mp r_0$:',
        tex: 'r_{\\text{near}} = \\tan(10^\\circ) = 0.1763, \\qquad r_{\\text{far}} = \\tan(30^\\circ) = 0.5774',
      },
      {
        title: 'Compute Euclidean circle center and radius',
        explanation: 'Because stereographic projection preserves circles, the image center lies halfway between its diameter endpoints:',
        tex: 'r_c = \\frac{0.1763 + 0.5774}{2} = 0.3768, \\qquad R_c = \\frac{0.5774 - 0.1763}{2} = 0.2005',
      },
      {
        title: 'Compare with the projected spherical pole',
        explanation: 'The spherical pole projects inward at $\\tan(\\theta_0/2)$, proving the astrolabe center-drift rule:',
        tex: 'r_p = \\tan(20^\\circ) = 0.3640 \\implies r_c - r_p = 0.0128\\text{ units outward}',
      },
    ],
  },

  gnomonic: {
    id: 'gnomonic',
    prompt:
      'On a unit-focal-length gnomonic star plate ($r = \\tan\\theta$), two stars lie symmetrically along the equator at $x_1 = -\\tan 35^\\circ$ and $x_2 = +\\tan 35^\\circ$ ($y_1 = y_2 = 0$). Compare the naive Euclidean chord separation with the exact angular separation recovered via dot product.',
    givenTex: 'x_1 = -0.7002, \\quad x_2 = +0.7002, \\quad y_1 = y_2 = 0',
    answerSummary: 'Naive $= 80.24^\\circ$ vs. True $= 70.00^\\circ$ ($+10.24^\\circ$ error)',
    presetLabel: 'Load symmetric pair ($\\pm 35^\\circ$)',
    presetState: {
      projCenterLonDeg: 0,
      projCenterLatDeg: 0,
      v1: { lonDeg: -35, latDeg: 0 },
      v2: { lonDeg: 35, latDeg: 0 },
      showTissot: true,
    },
    steps: [
      {
        title: 'Compute naive Euclidean chart distance',
        explanation: 'Converting the tangent-plane gap directly as if it were radians severely overestimates wide-field angles:',
        tex: '\\Delta x = 2\\tan 35^\\circ = 1.4004\\text{ rad} \\approx 80.24^\\circ',
      },
      {
        title: 'Lift both points to 3D rays and dot product',
        explanation: 'Each point $(x_i, y_i)$ corresponds to ray direction $\\mathbf{v}_i = (x_i, y_i, 1)$ from the sphere center:',
        tex: '\\cos\\Delta\\theta = \\frac{x_1 x_2 + y_1 y_2 + 1}{\\sqrt{x_1^2+1}\\sqrt{x_2^2+1}} = \\frac{1 - 0.7002^2}{1 + 0.7002^2} = 0.34202',
      },
      {
        title: 'Recover the exact spherical arc',
        explanation: 'Inverting cosine recovers the exact $70^\\circ$ separation, eliminating the $+10.24^\\circ$ edge distortion error:',
        tex: '\\Delta\\theta = \\arccos(0.34202) = 70.00^\\circ',
      },
    ],
  },

  parallax: {
    id: 'parallax',
    prompt:
      'The Moon sits at geocentric distance $\\rho = 60\\,R_E$ and true zenith distance $z = 60^\\circ$ (spherical Earth, sea level). Find its horizontal parallax $\\pi_0$, the exact diurnal shift $z\' - z$, and the error introduced by using the small-angle shortcut $\\pi_0\\sin z$.',
    givenTex: 'r = \\frac{R_E}{\\rho} = \\frac{1}{60} \\approx 0.01667, \\qquad z = 60^\\circ',
    answerSummary: '$\\pi_0 = 57.30\',\\; z\'-z = 50.03\'\\; (24.6\'\'\\text{ above approx})$',
    presetLabel: 'Load Moon at $z = 60^\\circ$',
    presetState: {
      parallaxRatio: 1 / 60,
      trueZenithDeg: 60,
      elevationMeters: 0,
      oblateEarthEnabled: false,
    },
    steps: [
      {
        title: 'Compute horizontal parallax $\\pi_0$',
        explanation: 'At the horizon ($z\' = 90^\\circ$), $\\sin\\pi_0 = R_E / \\rho$:',
        tex: '\\pi_0 = \\arcsin\\!\\left(\\frac{1}{60}\\right) = 0.9550^\\circ = 57.30\'',
      },
      {
        title: 'Solve the exact parallax triangle',
        explanation: 'Use the closed-form identity $\\tan(z\' - z) = \\frac{r\\sin z}{1 - r\\cos z}$:',
        tex: '\\tan(z\'-z) = \\frac{\\frac{1}{60}\\sin 60^\\circ}{1 - \\frac{1}{60}\\cos 60^\\circ} = 0.014555 \\implies z\'-z = 0.8339^\\circ = 50.03\'',
      },
      {
        title: 'Compare with the small-angle shortcut',
        explanation: 'The first-order approximation ignores the $-r\\cos z$ denominator shift (which matters for eclipse contact timing):',
        tex: '\\pi_0\\sin 60^\\circ = 49.62\' \\implies \\text{error} = 50.03\' - 49.62\' \\approx 24.6\'\'',
      },
    ],
  },

  eclipses: {
    id: 'eclipses',
    prompt:
      'At New Moon ($\\beta = 0^\\circ$), the Moon sits at geocentric distance $\\rho_{\\mathrm{M}} = 378{,}000\\text{ km}$. Show why a **geocentric** calculation predicts an annular eclipse while an observer at the sub-lunar zenith ($\\rho_{\\text{topo}} = \\rho_{\\mathrm{M}} - R_E$) witnesses a **total** eclipse.',
    givenTex: 'R_\\odot = 696{,}340\\text{ km},\\; R_{\\mathrm{M}} = 1{,}737.4\\text{ km},\\; R_E = 6{,}371\\text{ km},\\; 1\\text{ AU} = 1.4960\\times 10^8\\text{ km}',
    answerSummary: '$r_{\\mathrm{M,geo}} = 15.80\' < r_\\odot = 16.00\' < r_{\\mathrm{M,topo}} = 16.07\'$',
    presetLabel: 'Load hybrid flip ($378\\text{k km}$)',
    presetState: {
      eclipseLunarDistKm: 378000,
      eclipseNodeLatDeg: 0,
      eclipseTopocentricAug: true,
    },
    steps: [
      {
        title: 'Compute solar and geocentric lunar angular radii',
        explanation: 'From Earth’s center, the Moon subtends a slightly smaller disk than the Sun:',
        tex: 'r_\\odot = \\arcsin\\!\\left(\\frac{696{,}340}{149{,}597{,}871}\\right) = 16.00\', \\qquad r_{\\mathrm{M,geo}} = \\arcsin\\!\\left(\\frac{1{,}737.4}{378{,}000}\\right) = 15.80\'',
      },
      {
        title: 'Apply sub-lunar topocentric augmentation',
        explanation: 'An observer directly beneath the Moon is $R_E = 6{,}371\\text{ km}$ closer ($\\rho_{\\text{topo}} = 371{,}629\\text{ km}$):',
        tex: 'r_{\\mathrm{M,topo}} = \\arcsin\\!\\left(\\frac{1{,}737.4}{371{,}629}\\right) = 16.07\' > r_\\odot',
      },
      {
        title: 'Classify the transition regime',
        explanation:
          'Because $r_{\\mathrm{M,geo}} < r_\\odot < r_{\\mathrm{M,topo}}$, the eclipse is **hybrid**: annular near sunrise/sunset limbs and total near local noon where the observer moves inside the converging umbra tip.',
      },
    ],
  },
};
