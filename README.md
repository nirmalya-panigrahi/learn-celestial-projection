# Celestial Geometry Studio

![React](https://img.shields.io/badge/React-19-1D4ED8?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-0F172A?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-4338CA?style=flat-square&logo=vite&logoColor=white)
![KaTeX](https://img.shields.io/badge/Math-KaTeX-0F766E?style=flat-square)
![Vitest](https://img.shields.io/badge/Tests-Vitest-B45309?style=flat-square)
![License](https://img.shields.io/badge/License-Apache--2.0-64748B?style=flat-square)

An interactive, IOAA-level spherical astronomy and sky-projection studio built around a **single shared `SphereState` pipeline**. Every concept occupies its own calm, single-focus page combining live drag-to-orbit 3D celestial sphere graphics, synced 2D conformal/geodesic projections, explicit analytical limit branches, and full KaTeX mathematical derivations.

## Single State-Driven Pipeline

```mermaid
flowchart LR
    S["Shared SphereState\n(φ, λ, LST, ε, NGP,\nazimuthOrigin, projectionMode,\nR/ρ, eclipse params)"]
    P["projectionPipeline.ts\nrunSpherePipeline(state)\nExplicit Limit Flags & Coupling"]
    M1["sphericalTriangle.ts\nCosines · Sines · Four-Parts\nGirard Excess · Polar Dual"]
    M2["coordinateFrames.ts\nPZS Triangle · SO(3)\nEcliptic · Galactic"]
    M3["projections.ts\nOrthographic · Stereographic\nGnomonic · Tissot"]
    M4["parallax.ts\nDiurnal Parallax · WGS84\nHorizon Dip"]
    M5["eclipse.ts\nShadow Cones · Besselian Plane\nNode Contact Bounds"]
    V3D["CelestialSphere3D\n(Interactive SVG)"]
    V2D["ProjectionPlane2D\nCross-Section Diagrams"]
    UI["Readouts · Limit Alerts\nKaTeX Notes · Sample Problems"]

    S --> P
    P --> M1 & M2 & M3 & M4 & M5
    M1 & M2 & M3 --> V3D
    M1 & M3 & M4 & M5 --> V2D
    P --> UI
```

## Concept Pages (16 Single-Concept Views across 2 Sections)

The top navigation bar features strictly **2 color-coded sections**: **Geometry** (blue, 8 concepts) and **Photometry** (yellow/amber, 8 concepts). Clicking the **Celestial Geometry Studio** wordmark returns to the dual-track Overview hero.

### Section 1 — Geometry (Blue · 8 Concepts)
1. **Foundations — Spherical Triangle Laws**: Side/angle laws of cosines, law of sines, four-parts formula, Napier right/quadrantal reductions, and curvature radius `R` Euclidean limit check.
2. **Foundations — Girard's Excess & Polar Dual**: Solid angle `E = A + B + C - \pi`, area fraction meter, and involutory polar triangle `T' \to T'' = T` constructed via same-side hemisphere poles.
3. **Frames — Astronomical Triangle**: Live `PZS` triangle in the horizon frame with explicit `azimuthOrigin` (`N → E` or `S → W`), rising/setting azimuths, culmination bounds, circumpolar caps, and polar/equatorial limit states.
4. **Frames — Ecliptic & Galactic Couplings**: Rigid `SO(3)` rotations between `(\alpha, \delta)`, `(\lambda, \beta)`, and `(l, b)`, angular separation invariance verification, and equinox/solstice differential rates.
5. **Projections — Stereographic**: Conformality, isotropic Tissot indicatrix circles, and exact small-circle (almucantar) projected-pole vs. geometric-center drift.
6. **Projections — Gnomonic**: Central projection onto tangent plane, straight-line geodesics, radial `k_{\text{rad}} = \sec^2\theta` distortion, dot-product angle recovery vs. naive chord error, and `\theta \to 90^\circ` singularity.
7. **Parallax — Diurnal Parallax & Horizon Dip**: Exact `\tan(z'-z) = (r\sin z)/(1-r\cos z)` solver, small-angle `\pi_0\sin z` error curve, WGS84 oblate Earth deflection, and geometric elevation dip.
8. **Eclipses — Shadow Cones & Contact Mechanics**: Signed umbra/penumbra cone frustums, Besselian fundamental-plane disk overlap, total/hybrid/annular regimes, topocentric lunar augmentation, and nodal latitude bounds.

### Section 2 — Photometry (Yellow / Amber · 8 Concepts)
9. **Photometry — Pogson's Law & Distance Modulus**: Linear flux addition vs. logarithmic magnitude axis, equal-twin `-0.753 mag` limit, distance modulus `\mu`, and interstellar extinction `A_V`.
10. **Photometry — Blackbody, Filter Bands & Color**: Log-wavelength Planck spectral radiance curves across clickable `U, B, V, R, I, K` passbands, exact band-ratio bar comparison vs. Stefan–Boltzmann `(T_2/T_1)^4`, Wien peaks, and Ballesteros `B-V` index.
11. **Photometry — Extinction, Airmass & Zero-Points**: Bouguer linear extinction diagram (`m_{\text{obs}}` vs. `X`), plane-parallel `\sec z` vs. Young (1994) spherical-shell divergence for `z \ge 70^\circ`, atmospheric transmission, and photon-noise magnitude uncertainty `1.0857/\text{SNR}`.
12. **Binaries — Sky Geometry & Impact Parameter**: Eccentric conjunction radii, asymmetric `b_pri`/`b_sec`, and minimum eclipse inclinations `i_min`.
13. **Binaries — Phase Timing & Duration Ratio**: Exact Kepler equation solver, `\phi_{\text{sec}} - 0.5` offset (`e\cos\omega`), and duration ratio (`e\sin\omega`).
14. **Binaries — RV Curves & Mass Function**: Coupled SB1/SB2 radial velocities, conjunction alignment, mass ratio `K_1/K_2`, and `f(m)`.
15. **Binaries — Photometry & Limb Darkening**: Quadratic limb-darkened 48-ring quadrature vs. uniform-disk curve, grazing V-shapes vs. flat bottoms.
16. **Binaries — Third-Light Dilution & Traps**: Depth compression `1 - l_3`, downward radius-ratio bias, and invariant timing/RV diagnostics.


## Local Setup

```bash
npm install
npm run dev       # Start local Vite dev server on port 3000
npm run lint      # TypeScript type-check (tsc --noEmit)
npm run test:run  # Run Vitest unit & integration test suite
npm run build     # Production static build into dist/
```

## GitHub Pages Deployment

The workflow at `.github/workflows/deploy.yml` builds and publishes `dist/` automatically on pushes to `main`. `vite.config.ts` reads `VITE_BASE_PATH` (default `./`) so all static assets and `./favicon.svg` resolve cleanly under project subpaths.

## Security & Secret Hygiene

This is a purely client-side static educational app with **no backend secrets, no AI API calls, and no API keys** in frontend code. `.env*` files are excluded in `.gitignore`, and `.env.example` serves only as a template.
