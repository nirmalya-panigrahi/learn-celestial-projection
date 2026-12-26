import type { BinaryState } from '../math/binaryEngine';

export interface BinarySampleProblem {
  id:
    | 'binary-sky-geometry'
    | 'binary-phase-timing'
    | 'binary-rv-coupling'
    | 'binary-photometry-ld'
    | 'binary-degeneracies';
  prompt: string;
  givenTex?: string;
  answerSummary: string;
  presetLabel: string;
  presetState: Partial<BinaryState>;
  steps: Array<{ title: string; explanation: string; tex?: string }>;
}

export const BINARY_SAMPLE_PROBLEMS: Record<BinarySampleProblem['id'], BinarySampleProblem> = {
  'binary-sky-geometry': {
    id: 'binary-sky-geometry',
    prompt:
      'An eccentric binary has $e = 0.40$, $\\omega = 90^\\circ$, and $(R_1 + R_2)/a = 0.25$. Compute the minimum inclination $i_{\\min}$ required for the **primary** transit (star 2 in front, $1 - e\\sin\\omega$) and for the **secondary** occultation ($1 + e\\sin\\omega$).',
    givenTex: 'e = 0.40, \\qquad \\omega = 90^\\circ \\implies \\sin\\omega = 1, \\qquad \\frac{R_1 + R_2}{a} = 0.25',
    answerSummary: '$i_{\\min,\\mathrm{pri}} = 79.7^\\circ,\\; i_{\\min,\\mathrm{sec}} = 65.4^\\circ$',
    presetLabel: 'Load asymmetric orbit',
    presetState: { e: 0.4, omegaDeg: 90, iDeg: 66, r1OverA: 0.15, r2OverA: 0.1 },
    steps: [
      {
        title: 'Compute conjunction separations $r_{\\mathrm{pri}}$ and $r_{\\mathrm{sec}}$',
        explanation: 'Use $r_{\\mathrm{conj}} = a(1-e^2)/(1 \\mp e\\sin\\omega)$ with $\\sin 90^\\circ = 1$:',
        tex: '\\frac{r_{\\mathrm{pri}}}{a} = \\frac{1 - 0.16}{1 - 0.40} = 1.400, \\qquad \\frac{r_{\\mathrm{sec}}}{a} = \\frac{1 - 0.16}{1 + 0.40} = 0.600',
      },
      {
        title: 'Apply grazing threshold $r_{\\mathrm{conj}}\\cos i = R_1 + R_2$',
        explanation: 'Solve for each conjunction separately:',
        tex: '\\cos i_{\\min,\\mathrm{pri}} = \\frac{0.25}{1.400} = 0.1786 \\implies 79.7^\\circ, \\qquad \\cos i_{\\min,\\mathrm{sec}} = \\frac{0.25}{0.600} = 0.4167 \\implies 65.4^\\circ',
      },
      {
        title: 'Interpret the one-sided eclipse window',
        explanation:
          'For inclinations between $65.4^\\circ$ and $79.7^\\circ$, the **secondary** eclipse occurs near periastron while the **primary** conjunction misses completely near apastron.',
      },
    ],
  },

  'binary-phase-timing': {
    id: 'binary-phase-timing',
    prompt:
      'In a detached eclipsing binary, secondary eclipse is observed at phase $\\phi_{\\mathrm{sec}} = 0.412$ relative to primary eclipse at $\\phi_{\\mathrm{pri}} = 0.000$. Estimate $e\\cos\\omega$ using the first-order eccentric phase offset relation.',
    givenTex: '\\phi_{\\mathrm{sec}} - \\phi_{\\mathrm{pri}} = 0.412 \\implies \\Delta\\phi = -0.088',
    answerSummary: '$e\\cos\\omega \\approx +0.138$ (or $e\\cos\\omega_1 \\approx -0.138$ in star-1 convention)',
    presetLabel: 'Load $e=0.25, \\omega=56^\\circ$',
    presetState: { e: 0.25, omegaDeg: 56, iDeg: 87 },
    steps: [
      {
        title: 'Check which $\\omega$ convention is used',
        explanation: 'Here $\\omega$ is the argument of periastron of **star 2 relative to star 1** (primary transit at $\\nu_{\\mathrm{pri}} = \\tfrac{3\\pi}{2}-\\omega$, secondary at $\\nu_{\\mathrm{sec}} = \\tfrac{\\pi}{2}-\\omega$). Many textbooks instead use **star 1’s** barycentric orbit angle $\\omega_1 = \\omega + \\pi$, which flips the sign of $\\cos\\omega$:',
        tex: '\\phi_{\\mathrm{sec}} - \\phi_{\\mathrm{pri}} \\approx 0.5 - \\frac{2}{\\pi}\\,e\\cos\\omega \\;=\\; 0.5 + \\frac{2}{\\pi}\\,e\\cos\\omega_1',
      },
      {
        title: 'Invert for $e\\cos\\omega$',
        explanation: 'Substitute $\\phi_{\\mathrm{sec}} - 0.5 = -0.088$. In the relative-orbit convention used here you get $+0.138$; using the textbook star-1 convention ($\\omega_1 = \\omega + \\pi$) gives $-0.138$ for the exact same physical orbit:',
        tex: 'e\\cos\\omega \\approx -\\frac{\\pi}{2}(-0.088) \\approx +0.138 \\qquad (\\text{textbook } e\\cos\\omega_1 \\approx -0.138)',
      },
      {
        title: 'Combine with duration ratio to break $(e, \\omega)$ degeneracy',
        explanation:
          'Phase offset alone constrains **only** $e\\cos\\omega$. Measure the eclipse duration ratio $T_{\\mathrm{sec}}/T_{\\mathrm{pri}}$ to constrain $e\\sin\\omega$ (likewise flipping sign under $\\omega_1 = \\omega + \\pi$) and solve individually for $e$ and $\\omega$.',
      },
    ],
  },

  'binary-rv-coupling': {
    id: 'binary-rv-coupling',
    prompt:
      'An SB2 eclipsing binary ($i = 90^\\circ$, $e = 0$) has period $P = 4.0\\text{ days}$ and velocity semi-amplitudes $K_1 = 60\\text{ km/s}$, $K_2 = 100\\text{ km/s}$. Find the mass ratio $q = m_2/m_1$ and total relative semimajor axis $a$.',
    givenTex: 'P = 4.0\\text{ d}, \\quad K_1 = 60\\text{ km/s}, \\quad K_2 = 100\\text{ km/s}, \\quad e = 0, \\quad i = 90^\\circ',
    answerSummary: '$q = 0.60,\\; a = 8.80\\times 10^6\\text{ km} \\;(12.65\\,R_\\odot)$',
    presetLabel: 'Load SB2 ($q=0.60, e=0$)',
    presetState: { periodDays: 4, qMassRatio: 0.6, e: 0, iDeg: 90, aTotalSolarRadii: 12.65 },
    steps: [
      {
        title: 'Determine mass ratio $q$ directly from amplitudes',
        explanation: 'Momentum conservation around the barycenter enforces $m_1 K_1 = m_2 K_2$ at every inclination:',
        tex: 'q = \\frac{m_2}{m_1} = \\frac{K_1}{K_2} = \\frac{60}{100} = 0.60',
      },
      {
        title: 'Integrate circular relative speed over period $P$',
        explanation: 'Total relative orbital circumference equals $(K_1 + K_2) P$:',
        tex: 'a = \\frac{P(K_1 + K_2)}{2\\pi} = \\frac{(4.0 \\times 86{,}400\\text{ s})(160\\text{ km/s})}{2\\pi} \\approx 8.80 \\times 10^6\\text{ km} = 12.65\\,R_\\odot',
      },
      {
        title: 'Verify conjunction alignment',
        explanation:
          'At $\\phi = 0.00$ and $\\phi = 0.50$, both curves cross the systemic velocity $\\gamma$ simultaneously—matching photometric mid-eclipses exactly.',
      },
    ],
  },

  'binary-photometry-ld': {
    id: 'binary-photometry-ld',
    prompt:
      'A dark planet ($R_2/R_1 = 0.10$, $J_2 = 0$, $l_3 = 0$) transits centrally across a star with linear limb darkening $u_1 = 0.60, u_2 = 0$. Compare its uniform-disk depth $(R_2/R_1)^2$ with its limb-darkened **central** transit depth.',
    givenTex: 'k = \\frac{R_2}{R_1} = 0.10, \\qquad u_1 = 0.60, \\qquad u_2 = 0, \\qquad \\mu_{\\mathrm{center}} = 1',
    answerSummary: 'Uniform $= 1.00\\%$ vs. Central LD $= 1.25\\%$',
    presetLabel: 'Load dark transit ($u_1=0.6$)',
    presetState: { r1OverA: 0.2, r2OverA: 0.02, j2OverJ1: 0, u1: 0.6, u2: 0, iDeg: 90, e: 0, l3Fraction: 0 },
    steps: [
      {
        title: 'Compute mean normalized intensity of the host star',
        explanation: 'For quadratic limb darkening, integrated disk flux uses denominator $1 - u_1/3 - u_2/6$:',
        tex: '\\bar{I} / I(1) = 1 - \\frac{0.60}{3} - 0 = 0.80',
      },
      {
        title: 'Compare central surface brightness $I(1)$ to mean $\\bar{I}$',
        explanation: 'At the center of the disk ($\\mu = 1$), the star is $1/0.80 = 1.25\\times$ brighter than average:',
        tex: '\\delta_{\\mathrm{LD,center}} \\approx \\left(\\frac{R_2}{R_1}\\right)^2 \\frac{I(1)}{\\bar{I}} = 0.0100 \\times 1.25 = 0.0125\\;(1.25\\%)',
      },
      {
        title: 'Recognize the parameter bias',
        explanation:
          'Fitting a uniform-disk model to a strongly limb-darkened central transit overestimates $R_2/R_1$ by $\\sqrt{1.25} \\approx 11.8\\%$.',
      },
    ],
  },

  'binary-degeneracies': {
    id: 'binary-degeneracies',
    prompt:
      'An unresolved background star contributes **half** of the total baseline flux ($l_3 = 0.50$). A dark companion produces an observed transit depth of $\\delta_{\\mathrm{obs}} = 0.0080$. Recover the true depth $\\delta_{\\mathrm{true}}$ and true radius ratio $(R_2/R_1)_{\\mathrm{true}}$.',
    givenTex: 'l_3 = \\frac{L_3}{L_1 + L_2 + L_3} = 0.50, \\qquad \\delta_{\\mathrm{obs}} = 0.0080',
    answerSummary: '$\\delta_{\\mathrm{true}} = 1.60\\%,\\; (R_2/R_1)_{\\mathrm{true}} = 0.1265$ (vs. naive $0.0894$)',
    presetLabel: 'Load $50\\%$ third-light blend',
    presetState: { l3Fraction: 0.5, j2OverJ1: 0, r1OverA: 0.18, r2OverA: 0.023, u1: 0, u2: 0, iDeg: 90, e: 0 },
    steps: [
      {
        title: 'Undo third-light dilution factor $1 - l_3$',
        explanation: 'Both primary and secondary observed depths shrink by the exact same factor:',
        tex: '\\delta_{\\mathrm{true}} = \\frac{\\delta_{\\mathrm{obs}}}{1 - l_3} = \\frac{0.0080}{1 - 0.50} = 0.0160\\;(1.60\\%)',
      },
      {
        title: 'Compare naive vs. de-diluted radius ratio',
        explanation: 'In the uniform-disk limit, radius ratio scales as the square root of depth:',
        tex: '\\left(\\frac{R_2}{R_1}\\right)_{\\mathrm{naive}} = \\sqrt{0.0080} = 0.0894, \\qquad \\left(\\frac{R_2}{R_1}\\right)_{\\mathrm{true}} = \\sqrt{0.0160} = 0.1265',
      },
      {
        title: 'Check what stays invariant',
        explanation:
          'Third light leaves **orbital period**, **secondary phase offset**, **eclipse duration**, and **radial velocity semi-amplitudes** completely unchanged.',
      },
    ],
  },
};
