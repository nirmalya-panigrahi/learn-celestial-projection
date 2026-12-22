import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_BINARY_STATE,
  solveBinarySystem,
  type BinaryObservables,
  type BinaryState,
} from '../math/binaryEngine';

interface BinaryStateContextValue {
  state: BinaryState;
  observables: BinaryObservables;
  updateState: (patch: Partial<BinaryState>) => void;
  resetState: () => void;
}

const BinaryStateContext = createContext<BinaryStateContextValue | null>(null);

export function BinaryStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BinaryState>(DEFAULT_BINARY_STATE);

  const updateState = useCallback((patch: Partial<BinaryState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetState = useCallback(() => {
    setState(DEFAULT_BINARY_STATE);
  }, []);

  const observables = useMemo(() => solveBinarySystem(state), [state]);

  return (
    <BinaryStateContext.Provider value={{ state, observables, updateState, resetState }}>
      {children}
    </BinaryStateContext.Provider>
  );
}

export function useBinaryState(): BinaryStateContextValue {
  const ctx = useContext(BinaryStateContext);
  if (!ctx) {
    throw new Error('useBinaryState must be used inside BinaryStateProvider');
  }
  return ctx;
}
