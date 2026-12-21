import type { PageId, SectionId } from '../math/types';

export interface NavPage {
  id: PageId;
  label: string;
}

export interface NavSection {
  id: SectionId;
  label: string;
  pages: NavPage[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'foundations',
    label: 'Foundations',
    pages: [
      { id: 'triangle-laws', label: 'Triangle Laws' },
      { id: 'girard-polar', label: 'Girard & Polar Dual' },
    ],
  },
  {
    id: 'frames',
    label: 'Frames',
    pages: [
      { id: 'astronomical-triangle', label: 'Astronomical Triangle' },
      { id: 'frame-rotations', label: 'Ecliptic & Galactic' },
    ],
  },
  {
    id: 'projections',
    label: 'Projections',
    pages: [
      { id: 'stereographic', label: 'Stereographic' },
      { id: 'gnomonic', label: 'Gnomonic' },
    ],
  },
  {
    id: 'parallax',
    label: 'Parallax',
    pages: [{ id: 'parallax', label: 'Diurnal Parallax' }],
  },
  {
    id: 'eclipses',
    label: 'Eclipses',
    pages: [{ id: 'eclipses', label: 'Shadow Cones' }],
  },
];

export function findSectionForPage(pageId: PageId): NavSection {
  return NAV_SECTIONS.find((s) => s.pages.some((p) => p.id === pageId)) ?? NAV_SECTIONS[0];
}
