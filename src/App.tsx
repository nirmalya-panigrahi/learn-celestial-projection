import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SphereStateProvider, useSphereState } from './context/SphereStateContext';
import { PhotometryStateProvider, usePhotometryState } from './context/PhotometryStateContext';
import { BinaryStateProvider, useBinaryState } from './context/BinaryStateContext';
import { findSectionForPage, isBinaryPageId, NAV_SECTIONS } from './config/navigation';
import type { AzimuthOrigin, PageId, ProjectionMode, SectionId } from './math/types';
import { SegmentedToggle } from './components/ui/ControlPrimitives';
import { HomePage } from './pages/HomePage';
import { TriangleLawsPage } from './pages/TriangleLawsPage';
import { GirardPolarPage } from './pages/GirardPolarPage';
import { AstronomicalTrianglePage } from './pages/AstronomicalTrianglePage';
import { FrameRotationsPage } from './pages/FrameRotationsPage';
import { StereographicPage } from './pages/StereographicPage';
import { GnomonicPage } from './pages/GnomonicPage';
import { ParallaxPage } from './pages/ParallaxPage';
import { EclipsePage } from './pages/EclipsePage';
import { PhotometryPogsonPage } from './pages/photometry/PhotometryPogsonPage';
import { PhotometryBlackbodyPage } from './pages/photometry/PhotometryBlackbodyPage';
import { PhotometryExtinctionPage } from './pages/photometry/PhotometryExtinctionPage';
import { BinarySkyGeometryPage } from './pages/binary/BinarySkyGeometryPage';
import { BinaryPhaseTimingPage } from './pages/binary/BinaryPhaseTimingPage';
import { BinaryRVCouplingPage } from './pages/binary/BinaryRVCouplingPage';
import { BinaryPhotometryPage } from './pages/binary/BinaryPhotometryPage';
import { BinaryDegeneraciesPage } from './pages/binary/BinaryDegeneraciesPage';

function StudioShell() {
  const { state, updateState, resetState: resetSphere } = useSphereState();
  const { resetState: resetPhotometry } = usePhotometryState();
  const { resetState: resetBinary } = useBinaryState();
  const [activePage, setActivePage] = useState<PageId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeSection = findSectionForPage(activePage);
  const isHome = activePage === 'home';
  const isGeometrySection = activeSection?.theme === 'blue';
  const isPhotometrySection = activeSection?.theme === 'amber';
  const isBinaryPage = isBinaryPageId(activePage);

  const handleResetAll = () => {
    resetSphere();
    resetPhotometry();
    resetBinary();
  };

  const handleSelectSection = (sectionId: SectionId) => {
    const sec = NAV_SECTIONS.find((s) => s.id === sectionId);
    if (sec && sec.pages.length > 0) {
      setActivePage(sec.pages[0].id);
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
      case 'home':
        return <HomePage onNavigate={handleSelectPage} />;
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
      case 'photometry-pogson':
        return <PhotometryPogsonPage />;
      case 'photometry-blackbody':
        return <PhotometryBlackbodyPage />;
      case 'photometry-extinction':
        return <PhotometryExtinctionPage />;
      case 'binary-sky-geometry':
        return <BinarySkyGeometryPage />;
      case 'binary-phase-timing':
        return <BinaryPhaseTimingPage />;
      case 'binary-rv-coupling':
        return <BinaryRVCouplingPage />;
      case 'binary-photometry-ld':
        return <BinaryPhotometryPage />;
      case 'binary-degeneracies':
        return <BinaryDegeneraciesPage />;
    }
  };

  const headerBorderClass = isGeometrySection
    ? 'border-blue-200'
    : isPhotometrySection
      ? 'border-amber-200'
      : 'border-slate-200';

  return (
    <div
      data-theme={isGeometrySection ? 'geometry' : isPhotometrySection ? 'photometry' : 'overview'}
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900"
    >
      {/* Top Bar: Wordmark (Home) · Strictly 2 sections (Geometry blue / Photometry yellow) · Reset */}
      <header className={`sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b transition-colors ${headerBorderClass}`}>
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark (returns to Overview hero) */}
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className="text-[15px] sm:text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
          >
            Celestial Geometry Studio
          </button>

          {/* Zone 2: Strictly 2 color-coded sections — Geometry (blue) & Photometry (yellow/amber) */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-2 text-sm font-semibold"
          >
            {NAV_SECTIONS.map((sec) => {
              const active = activeSection?.id === sec.id;
              const isBlue = sec.theme === 'blue';
              const activeStyles = isBlue
                ? 'bg-blue-50 text-blue-800 border-blue-200'
                : 'bg-amber-50 text-amber-900 border-amber-300';
              const inactiveStyles = isBlue
                ? 'border-transparent text-slate-600 hover:bg-blue-50/60 hover:text-blue-700'
                : 'border-transparent text-slate-600 hover:bg-amber-50/70 hover:text-amber-800';
              const barColor = isBlue ? 'bg-blue-600' : 'bg-amber-500';
              const dotColor = isBlue ? 'bg-blue-600' : 'bg-amber-400';
              const focusRing = isBlue ? 'focus-visible:ring-blue-600' : 'focus-visible:ring-amber-500';

              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-2 px-4 py-1.5 rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
                    active ? activeStyles : inactiveStyles
                  }`}
                >
                  <span aria-hidden="true" className={`w-2 h-2 rounded-full ${dotColor}`} />
                  <span>{sec.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 -bottom-[11px] h-[2.5px] rounded-full ${barColor}`}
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
              onClick={handleResetAll}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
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
            className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-4 max-h-[80vh] overflow-y-auto"
          >
            {NAV_SECTIONS.map((sec) => {
              const isBlue = sec.theme === 'blue';
              return (
                <div key={sec.id} className="space-y-1.5">
                  <div
                    className={`flex items-center gap-2 text-xs font-semibold ${
                      isBlue ? 'text-blue-700' : 'text-amber-700'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full ${isBlue ? 'bg-blue-600' : 'bg-amber-400'}`}
                    />
                    <span>{sec.label}</span>
                  </div>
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
                              ? isBlue
                                ? 'bg-blue-700 text-white'
                                : 'bg-amber-400 text-slate-950'
                              : isBlue
                                ? 'bg-blue-50 text-blue-900 hover:bg-blue-100'
                                : 'bg-amber-50 text-amber-950 hover:bg-amber-100'
                          }`}
                        >
                          {pg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => {
                handleResetAll();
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
        {/* Context-aware sub-page toolbar (hidden on Overview hero) */}
        {!isHome && activeSection && (
          <div
            className={`flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 pb-5 border-b ${
              isGeometrySection ? 'border-blue-200/80' : 'border-amber-200/90'
            }`}
          >
            <div
              role="tablist"
              aria-label={`${activeSection.label} concepts`}
              className={`inline-flex rounded-lg p-1 gap-1 self-start overflow-x-auto max-w-full border ${
                isGeometrySection
                  ? 'bg-blue-50/70 border-blue-100'
                  : 'bg-amber-50/80 border-amber-200/70'
              }`}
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
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors min-h-[34px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                      isGeometrySection
                        ? active
                          ? 'bg-white text-blue-800 shadow-xs ring-1 ring-blue-200/80 focus-visible:ring-blue-600'
                          : 'text-slate-600 hover:text-blue-700 focus-visible:ring-blue-600'
                        : active
                          ? 'bg-white text-amber-900 shadow-xs ring-1 ring-amber-300/80 focus-visible:ring-amber-500'
                          : 'text-slate-700 hover:text-amber-800 focus-visible:ring-amber-500'
                    }`}
                  >
                    {pg.label}
                  </button>
                );
              })}
            </div>

            {isGeometrySection && (
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center shrink-0">
                <div className="w-full sm:w-auto sm:min-w-[190px]">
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
                <div className="w-full sm:w-auto sm:min-w-[260px]">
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
            )}

            {isPhotometrySection && (
              <div className="text-xs text-amber-900/80 shrink-0 font-medium">
                {isBinaryPage
                  ? 'Photometry · Binary orbits, light curves & RV coupling'
                  : 'Photometry · Pogson magnitudes, Planck passbands & airmass'}
              </div>
            )}
          </div>
        )}

        {renderPage()}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Celestial Geometry Studio</span>
          <span className="inline-flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-blue-600" />
              Geometry (8)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-amber-400" />
              Photometry (8)
            </span>
            <span>Analytical limit branches · KaTeX</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <SphereStateProvider>
      <PhotometryStateProvider>
        <BinaryStateProvider>
          <StudioShell />
        </BinaryStateProvider>
      </PhotometryStateProvider>
    </SphereStateProvider>
  );
}
