import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SphereStateProvider, useSphereState } from './context/SphereStateContext';
import { findSectionForPage, NAV_SECTIONS } from './config/navigation';
import type { AzimuthOrigin, PageId, ProjectionMode, SectionId } from './math/types';
import { SegmentedToggle } from './components/ui/ControlPrimitives';
import { TriangleLawsPage } from './pages/TriangleLawsPage';
import { GirardPolarPage } from './pages/GirardPolarPage';
import { AstronomicalTrianglePage } from './pages/AstronomicalTrianglePage';
import { FrameRotationsPage } from './pages/FrameRotationsPage';
import { StereographicPage } from './pages/StereographicPage';
import { GnomonicPage } from './pages/GnomonicPage';
import { ParallaxPage } from './pages/ParallaxPage';
import { EclipsePage } from './pages/EclipsePage';

function StudioShell() {
  const { state, updateState, resetState } = useSphereState();
  const [activePage, setActivePage] = useState<PageId>('triangle-laws');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection = findSectionForPage(activePage);

  const handleSelectSection = (sectionId: SectionId) => {
    const sec = NAV_SECTIONS.find((s) => s.id === sectionId);
    if (sec && sec.pages.length > 0) {
      setActivePage(sec.pages[0].id);
      if (sectionId === 'projections') {
        updateState({ projectionMode: 'stereographic' });
      }
      setMobileMenuOpen(false);
    }
  };

  const handleSelectPage = (pageId: PageId) => {
    setActivePage(pageId);
    if (pageId === 'stereographic') updateState({ projectionMode: 'stereographic' });
    if (pageId === 'gnomonic') updateState({ projectionMode: 'gnomonic' });
    setMobileMenuOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'triangle-laws':
        return <TriangleLawsPage />;
      case 'girard-polar':
        return <GirardPolarPage />;
      case 'astronomical-triangle':
        return <AstronomicalTrianglePage />;
      case 'frame-rotations':
        return <FrameRotationsPage />;
      case 'stereographic':
        return <StereographicPage />;
      case 'gnomonic':
        return <GnomonicPage />;
      case 'parallax':
        return <ParallaxPage />;
      case 'eclipses':
        return <EclipsePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleSelectPage('triangle-laws')}
            className="text-[15px] sm:text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Celestial Geometry Studio
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_SECTIONS.map((sec) => {
              const active = sec.id === activeSection.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                    active
                      ? 'text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sec.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-blue-700"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetState}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Reset State
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 min-h-[40px] min-w-[40px] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3"
          >
            {NAV_SECTIONS.map((sec) => (
              <div key={sec.id} className="space-y-1">
                <div className="text-xs font-semibold text-slate-400">{sec.label}</div>
                <div className="flex flex-wrap gap-1.5">
                  {sec.pages.map((pg) => {
                    const active = pg.id === activePage;
                    return (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => handleSelectPage(pg.id)}
                        className={`rounded-md px-3 py-2 text-xs font-medium min-h-[40px] cursor-pointer ${
                          active
                            ? 'bg-blue-700 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {pg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                resetState();
                setMobileMenuOpen(false);
              }}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white min-h-[44px]"
            >
              Reset State
            </button>
          </nav>
        )}
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Shared workspace toolbar: sub-page switcher + global SphereState conventions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          {activeSection.pages.length > 1 ? (
            <div
              role="tablist"
              aria-label={`${activeSection.label} concepts`}
              className="inline-flex rounded-lg bg-slate-100 p-1 gap-1 self-start overflow-x-auto max-w-full"
            >
              {activeSection.pages.map((pg) => {
                const active = pg.id === activePage;
                return (
                  <button
                    key={pg.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectPage(pg.id)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors min-h-[34px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {pg.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-slate-500">
              {activeSection.label} · {activeSection.pages[0].label}
            </div>
          )}

          {/* First-class shared SphereState flags */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="w-full sm:w-auto sm:min-w-[200px]">
              <SegmentedToggle<AzimuthOrigin>
                ariaLabel="Azimuth origin convention"
                value={state.azimuthOrigin}
                onChange={(azimuthOrigin) => updateState({ azimuthOrigin })}
                options={[
                  { value: 'north_clockwise_east', label: 'Az: N → E' },
                  { value: 'south_westward', label: 'Az: S → W' },
                ]}
              />
            </div>
            <div className="w-full sm:w-auto sm:min-w-[280px]">
              <SegmentedToggle<ProjectionMode>
                ariaLabel="Shared projection mode"
                value={state.projectionMode}
                onChange={(projectionMode) => updateState({ projectionMode })}
                options={[
                  { value: 'orthographic', label: 'Ortho' },
                  { value: 'stereographic', label: 'Stereo' },
                  { value: 'gnomonic', label: 'Gnomonic' },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Active single-concept page */}
        {renderPage()}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Celestial Geometry Studio</span>
          <span>Shared unit-sphere state · Analytical limit branches · KaTeX formulas</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <SphereStateProvider>
      <StudioShell />
    </SphereStateProvider>
  );
}
