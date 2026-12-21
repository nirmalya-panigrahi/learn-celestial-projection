import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Celestial Geometry Studio integration flows', () => {
  it('renders Foundations Triangle Laws by default and navigates cleanly across all 5 sections', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Spherical Laws of Cosines, Sines, and Four-Parts Formula/i }),
    ).toBeInTheDocument();

    // Switch to Girard & Polar Dual sub-page
    await user.click(screen.getByRole('tab', { name: /Girard & Polar Dual/i }));
    expect(
      screen.getByRole('heading', { name: /Girard’s Excess Theorem and Polar Triangles/i }),
    ).toBeInTheDocument();

    // Switch to Frames section & toggle azimuth convention
    await user.click(screen.getByRole('button', { name: 'Frames' }));
    expect(
      screen.getByRole('heading', { name: /Astronomical Triangle, Rising\/Setting/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Azimuth \(N→E\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Az: S → W' }));
    expect(screen.getByText(/Azimuth \(S→W\)/i)).toBeInTheDocument();

    // Trigger North Pole analytical singularity preset
    await user.click(screen.getByRole('button', { name: 'North Pole' }));
    expect(screen.getByText(/Observer at North Pole/i)).toBeInTheDocument();

    // Navigate to Ecliptic & Galactic sub-page
    await user.click(screen.getByRole('tab', { name: /Ecliptic & Galactic/i }));
    expect(
      screen.getByRole('heading', { name: /Equatorial, Ecliptic, and Galactic Frame Couplings/i }),
    ).toBeInTheDocument();

    // Navigate to Projections (Stereographic -> Gnomonic)
    await user.click(screen.getByRole('button', { name: 'Projections' }));
    expect(
      screen.getByRole('heading', { name: /Stereographic Projection/i }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Gnomonic/i }));
    expect(
      screen.getByRole('heading', { name: /Gnomonic Projection/i }),
    ).toBeInTheDocument();

    // Navigate to Parallax & trigger zenith limit
    await user.click(screen.getByRole('button', { name: 'Parallax' }));
    await user.click(screen.getByRole('button', { name: /Zenith \(z = 0°\)/i }));
    expect(screen.getByText(/Body at zenith/i)).toBeInTheDocument();

    // Navigate to Eclipses & switch to Annular preset
    await user.click(screen.getByRole('button', { name: 'Eclipses' }));
    await user.click(screen.getByRole('button', { name: /Annular \(apogee\)/i }));
    expect(screen.getByText(/Antumbra \/ annular regime/i)).toBeInTheDocument();
  });

  it('Resets global SphereState cleanly from the top bar Reset State action', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Az: S → W' }));
    await user.click(screen.getByRole('button', { name: 'Reset State' }));

    const nToE = screen.getByRole('button', { name: 'Az: N → E' });
    expect(nToE).toHaveAttribute('aria-pressed', 'true');
  });

  it('Toggles worked Sample IOAA Problem solutions and loads problem presets into live state', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: /Sample IOAA Problem/i })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Show Solution' });
    await user.click(toggle);
    expect(screen.getByText(/Step-by-step derivation/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hide Solution' })).toBeInTheDocument();

    // Ensure no literal markdown ** markers leak into rendered DOM prose
    expect(document.body.textContent).not.toContain('**');

    // Switch to Eclipses, verify sample problem renders bold terms cleanly without asterisks
    await user.click(screen.getByRole('button', { name: 'Eclipses' }));
    expect(document.body.textContent).not.toContain('**');
    await user.click(screen.getByRole('button', { name: /Load hybrid flip/i }));
    expect(screen.getByText(/Topocentric augmentation flipped annular → total/i)).toBeInTheDocument();
  });
});
