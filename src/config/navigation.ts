import type { PageId, SectionId } from '../math/types';

export type SectionTheme = 'blue' | 'amber';

export interface NavPage {
  id: PageId;
  label: string;
  group: string;
}

export interface NavSection {
  id: SectionId;
  label: string;
  theme: SectionTheme;
  pages: NavPage[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'foundations',
    label: 'Geometry',
    theme: 'blue',
    pages: [
      { id: 'triangle-laws', label: 'Triangle Laws', group: 'Foundations' },
      { id: 'girard-polar', label: 'Girard & Polar Dual', group: 'Foundations' },
      { id: 'astronomical-triangle', label: 'Astronomical Triangle', group: 'Frames' },
      { id: 'frame-rotations', label: 'Ecliptic & Galactic', group: 'Frames' },
      { id: 'stereographic', label: 'Stereographic', group: 'Projections' },
      { id: 'gnomonic', label: 'Gnomonic', group: 'Projections' },
      { id: 'parallax', label: 'Diurnal Parallax', group: 'Parallax' },
      { id: 'eclipses', label: 'Shadow Cones', group: 'Eclipses' },
    ],
  },
  {
    id: 'photometry',
    label: 'Photometry',
    theme: 'amber',
    pages: [
      { id: 'photometry-pogson', label: 'Pogson & Distance', group: 'Basics' },
      { id: 'photometry-blackbody', label: 'Blackbody & Bands', group: 'Spectra' },
      { id: 'photometry-extinction', label: 'Extinction & Airmass', group: 'Atmosphere' },
      { id: 'binary-sky-geometry', label: 'Sky Geometry', group: 'Binaries' },
      { id: 'binary-phase-timing', label: 'Phase Timing', group: 'Binaries' },
      { id: 'binary-rv-coupling', label: 'RV & Mass Function', group: 'Binaries' },
      { id: 'binary-photometry-ld', label: 'Limb Darkening', group: 'Binaries' },
      { id: 'binary-degeneracies', label: 'Third Light', group: 'Binaries' },
    ],
  },
];

export function findSectionForPage(pageId: PageId): NavSection | null {
  return NAV_SECTIONS.find((s) => s.pages.some((p) => p.id === pageId)) ?? null;
}

export function isBinaryPageId(pageId: PageId): boolean {
  return pageId.startsWith('binary-');
}
