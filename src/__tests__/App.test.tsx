import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Celestial Geometry Studio integration flows', () => {
  it('renders only two primary nav sections (Geometry and Photometry), no footer, and concept-focused hero', () => {
    render(<App />);

    const primaryNav = screen.getByRole('navigation', { name: /Primary sections/i });
    const navButtons = within(primaryNav).getAllByRole('button');
    expect(navButtons.map((b) => b.textContent?.trim())).toEqual(['Geometry', 'Photometry']);

    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Where stars\s*appear,\s*and how their\s*light\s*speaks/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Geometry/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Photometry/i })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('**');
  });

  it('navigates cleanly across Geometry concepts (blue theme), toggles azimuth inside Astronomical Triangle, and triggers limit branches', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Start Geometry/i }));
    expect(
      screen.getByRole('heading', { name: /Spherical Laws of Cosines, Sines, and Four-Parts Formula/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Girard & Polar Dual/i }));
    expect(
      screen.getByRole('heading', { name: /Girard’s Excess Theorem and Polar Triangles/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Astronomical Triangle/i }));
    expect(screen.getByText(/Azimuth \(N→E\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Az: S → W' }));
    expect(screen.getByText(/Azimuth \(S→W\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'North Pole' }));
    expect(screen.getByText(/Observer at North Pole/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Ecliptic & Galactic/i }));
    expect(
      screen.getByRole('heading', { name: /Equatorial, Ecliptic, and Galactic Frame Couplings/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Stereographic/i }));
    expect(screen.getByRole('heading', { name: /Stereographic Projection/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Gnomonic/i }));
    expect(screen.getByRole('heading', { name: /Gnomonic Projection/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Diurnal Parallax/i }));
    await user.click(screen.getByRole('button', { name: /Zenith \(z = 0°\)/i }));
    expect(screen.getByText(/Body at zenith/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Shadow Cones/i }));
    await user.click(screen.getByRole('button', { name: /Annular \(apogee\)/i }));
    expect(screen.getByText(/Antumbra \/ annular regime/i)).toBeInTheDocument();
  });

  it('Resets global SphereState cleanly from the top bar Reset State action', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Start Geometry/i }));
    await user.click(screen.getByRole('tab', { name: /Astronomical Triangle/i }));
    await user.click(screen.getByRole('button', { name: 'Az: S → W' }));
    await user.click(screen.getByRole('button', { name: 'Reset State' }));

    const nToE = screen.getByRole('button', { name: 'Az: N → E' });
    expect(nToE).toHaveAttribute('aria-pressed', 'true');
  });

  it('Navigates across all eight Photometry & Binary concept pages (yellow/amber theme) with worked solutions', async () => {
    const user = userEvent.setup();
    render(<App />);

    const primaryNav = screen.getByRole('navigation', { name: /Primary sections/i });
    await user.click(within(primaryNav).getByRole('button', { name: 'Photometry' }));

    expect(
      screen.getByRole('heading', { name: /Magnitude Scale, Pogson’s Law/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Equal twins/i }));
    expect(screen.getByText(/Equal-brightness pair/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show Solution' }));
    expect(screen.getByText(/Step-by-step derivation/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('**');

    await user.click(screen.getByRole('tab', { name: /Blackbody & Bands/i }));
    expect(
      screen.getByRole('heading', { name: /Blackbody Spectra, Filter Bands & Color Index/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /A0V \+ K2V \(IR\)/i }));
    expect(screen.getByText(/Bandpass diverges from Stefan–Boltzmann/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('**');

    await user.click(screen.getByRole('tab', { name: /Extinction & Airmass/i }));
    expect(
      screen.getByRole('heading', { name: /Atmospheric Extinction, Airmass & Zero-Points/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Low horizon \(82°\)/i }));
    expect(screen.getByText(/Plane-parallel airmass breaks down/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('**');

    await user.click(screen.getByRole('tab', { name: /Sky Geometry/i }));
    expect(screen.getByRole('heading', { name: /Eccentric Impact Parameter/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Phase Timing/i }));
    expect(screen.getByRole('heading', { name: /Phase Timing Offset/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /RV & Mass Function/i }));
    expect(screen.getByRole('heading', { name: /Coupled Radial Velocities/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Limb Darkening/i }));
    expect(screen.getByRole('heading', { name: /Photometric Depths, Grazing Morphology/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Third Light/i }));
    expect(screen.getByRole('heading', { name: /Third-Light Dilution/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /50% blend/i }));
    expect(screen.getByText(/Strong third-light dilution/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show Solution' }));
    expect(screen.getByText(/Step-by-step derivation/i)).toBeInTheDocument();
  });

  it('Toggles worked Sample IOAA Problem solutions on Geometry pages cleanly', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Start Geometry/i }));
    expect(screen.getByRole('heading', { name: /Sample IOAA Problem/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show Solution' }));
    expect(screen.getByText(/Step-by-step derivation/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('**');

    await user.click(screen.getByRole('tab', { name: /Shadow Cones/i }));
    expect(document.body.textContent).not.toContain('**');
    await user.click(screen.getByRole('button', { name: /Load hybrid flip/i }));
    expect(screen.getByText(/Topocentric augmentation flipped annular → total/i)).toBeInTheDocument();
  });
});
