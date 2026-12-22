import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_PHOTOMETRY_STATE,
  solvePhotometry,
  type PhotometryObservables,
  type PhotometryState,
} from '../math/photometryEngine';

interface PhotometryContextValue {
  state: PhotometryState;
  observables: PhotometryObservables;
  updateState: (patch: Partial<PhotometryState>) => void;
  resetState: () => void;
}

const PhotometryContext = createContext<PhotometryContextValue | null>(null);

export function PhotometryStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PhotometryState>(DEFAULT_PHOTOMETRY_STATE);

  const updateState = useCallback((patch: Partial<PhotometryState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetState = useCallback(() => {
    setState(DEFAULT_PHOTOMETRY_STATE);
  }, []);

  const observables = useMemo(() => solvePhotometry(state), [state]);

  return (
    <PhotometryContext.Provider value={{ state, observables, updateState, resetState }}>
      {children}
    </PhotometryContext.Provider>
  );
}

export function usePhotometryState(): PhotometryContextValue {
  const ctx = useContext(PhotometryContext);
  if (!ctx) {
    throw new Error('usePhotometryState must be used inside PhotometryStateProvider');
  }
  return ctx;
}
