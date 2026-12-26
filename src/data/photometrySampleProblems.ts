import type { PhotometryState } from '../math/photometryEngine';

export interface PhotometrySampleProblem {
  id: 'photometry-pogson' | 'photometry-blackbody' | 'photometry-extinction';
  prompt: string;
  givenTex?: string;
  answerSummary: string;
  presetLabel: string;
  presetState: Partial<PhotometryState>;
  steps: Array<{ title: string; explanation: string; tex?: string }>;
}

export const PHOTOMETRY_SAMPLE_PROBLEMS: Record<PhotometrySampleProblem['id'], PhotometrySampleProblem> = {
  'photometry-pogson': {
    id: 'photometry-pogson',
    prompt:
      'An unresolved binary at distance $d = 25\\text{ pc}$ with visual extinction $A_V = 0.20\\text{ mag}$ consists of stars with apparent magnitudes $m_1 = 2.00$ and $m_2 = 3.50$. Find their flux ratio $F_1/F_2$, combined apparent magnitude $m_{\\mathrm{tot}}$, and combined absolute magnitude $M_{\\mathrm{tot}}$.',
    givenTex: 'm_1 = 2.00, \\quad m_2 = 3.50, \\quad d = 25\\text{ pc}, \\quad A_V = 0.20\\text{ mag}',
    answerSummary: '$F_1/F_2 = 3.98,\\; m_{\\mathrm{tot}} = 1.76,\\; M_{\\mathrm{tot}} = -0.43$',
    presetLabel: 'Load binary ($m=2.0, 3.5$)',
    presetState: { m1: 2.0, m2: 3.5, distancePc: 25, extinctionAv: 0.2 },
    steps: [
      {
        title: 'Invert Pogson’s law for the flux ratio',
        explanation: 'A $1.50\\text{ mag}$ difference translates exponentially to brightness ratio:',
        tex: '\\frac{F_1}{F_2} = 10^{0.4(3.50 - 2.00)} = 10^{0.60} \\approx 3.981',
      },
      {
        title: 'Sum fluxes before converting back to magnitude',
        explanation: 'Never average magnitudes—add linear fluxes $F_{\\mathrm{tot}} = F_1 + F_2$:',
        tex: 'm_{\\mathrm{tot}} = m_1 - 2.5\\log_{10}\\!\\left(1 + 10^{-0.60}\\right) = 2.00 - 0.243 \\approx 1.76',
      },
      {
        title: 'Apply distance modulus and interstellar extinction',
        explanation: 'Subtract both $\\mu = 5\\log_{10}(d/10\\text{ pc})$ and $A_V$:',
        tex: '\\mu = 5\\log_{10}(2.5) = 1.990 \\implies M_{\\mathrm{tot}} = 1.757 - 1.990 - 0.20 = -0.43',
      },
    ],
  },

  'photometry-blackbody': {
    id: 'photometry-blackbody',
    prompt:
      'An eclipsing binary pairs an A0V star ($T_1 = 10{,}000\\text{ K}$) with a K2V star ($T_2 = 5{,}000\\text{ K}$). Compare the **bolometric** surface-brightness ratio $(T_2/T_1)^4$ with the exact **Planck** flux ratio in the $B$ band ($\\lambda = 445\\text{ nm}$) and $K$ band ($\\lambda = 2200\\text{ nm}$).',
    givenTex: 'T_1 = 10{,}000\\text{ K}, \\qquad T_2 = 5{,}000\\text{ K}, \\qquad \\frac{hc}{k_B} = 1.4388\\times 10^7\\text{ nm}\\cdot\\text{K}',
    answerSummary: 'Bol $= 6.25\\%$, $B = 3.79\\%$, $K = 34.2\\%$',
    presetLabel: 'Load A0V + K2V ($K$ band)',
    presetState: { t1Kelvin: 10000, t2Kelvin: 5000, activeBand: 'K' },
    steps: [
      {
        title: 'Compute bolometric ratio from Stefan–Boltzmann law',
        explanation: 'Integrated over all wavelengths, surface brightness scales as $T^4$:',
        tex: '\\left(\\frac{T_2}{T_1}\\right)^4 = \\left(\\frac{5000}{10000}\\right)^4 = 0.0625\\;(6.25\\%)',
      },
      {
        title: 'Evaluate Planck ratio in the $B$ band ($445\\text{ nm}$)',
        explanation: 'Because $hc/(\\lambda k_B T) \\gg 1$ (Wien regime), the cooler star drops sharply in blue light:',
        tex: 'x_1 = 3.233,\\; x_2 = 6.466 \\implies \\frac{B_B(T_2)}{B_B(T_1)} = \\frac{e^{3.233} - 1}{e^{6.466} - 1} \\approx 0.0379\\;(3.79\\%)',
      },
      {
        title: 'Evaluate Planck ratio in the $K$ band ($2200\\text{ nm}$)',
        explanation: 'Here $x_1 = 0.654$ and $x_2 = 1.308$ are of order unity—**approaching** the Rayleigh–Jeans tail rather than deep inside $x \\ll 1$. The exact ratio ($34.2\\%$) is still below the asymptotic limit $T_2/T_1 = 50\\%$, yet nearly **5.5×** larger than bolometric:',
        tex: 'x_1 = 0.654,\\; x_2 = 1.308 \\implies \\frac{B_K(T_2)}{B_K(T_1)} = \\frac{e^{0.654} - 1}{e^{1.308} - 1} \\approx 0.3421\\;(34.2\\%)',
      },
    ],
  },

  'photometry-extinction': {
    id: 'photometry-extinction',
    prompt:
      'A standard star is measured at zenith distance $z_1 = 30^\\circ$ ($m_1 = 8.42$) and again at $z_2 = 60^\\circ$ ($m_2 = 8.66$). Using plane-parallel airmass $X = \\sec z$, determine the extinction coefficient $k_V$ and the above-atmosphere magnitude $m_0$.',
    givenTex: 'z_1 = 30^\\circ \\;(m_1 = 8.42), \\qquad z_2 = 60^\\circ \\;(m_2 = 8.66)',
    answerSummary: '$k_V = 0.284\\text{ mag/airmass},\\; m_0 = 8.09$',
    presetLabel: 'Load $k_V=0.28, m_0=8.09$',
    presetState: { m0True: 8.09, kExtinction: 0.284, zenithDeg: 60 },
    steps: [
      {
        title: 'Compute airmasses at both epochs',
        explanation: 'Under the plane-parallel slab approximation $X = \\sec z$:',
        tex: 'X_1 = \\sec 30^\\circ = 1.1547, \\qquad X_2 = \\sec 60^\\circ = 2.0000',
      },
      {
        title: 'Find the Bouguer-line slope $k_V$',
        explanation: 'Divide magnitude dimming by the change in airmass:',
        tex: 'k_V = \\frac{m_2 - m_1}{X_2 - X_1} = \\frac{8.66 - 8.42}{2.0000 - 1.1547} = 0.284\\text{ mag/airmass}',
      },
      {
        title: 'Extrapolate to $X = 0$ (above the atmosphere)',
        explanation: 'Subtract $k_V X_1$ to recover the unextincted zero-airmass magnitude:',
        tex: 'm_0 = 8.42 - (0.284)(1.1547) = 8.09\\text{ mag}',
      },
    ],
  },
};
