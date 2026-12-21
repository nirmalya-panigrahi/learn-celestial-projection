import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_SPHERE_STATE, type SphereState } from '../math/types';
import { runSpherePipeline, type SpherePipelineOutput } from '../math/projectionPipeline';

interface SphereStateContextValue {
  state: SphereState;
  pipeline: SpherePipelineOutput;
  updateState: (patch: Partial<SphereState>) => void;
  resetState: () => void;
}

const SphereStateContext = createContext<SphereStateContextValue | null>(null);

export function SphereStateProvider({
  children,
  initialState,
}: {
  children: ReactNode;
  initialState?: Partial<SphereState>;
}) {
  const [state, setState] = useState<SphereState>(() => ({
    ...DEFAULT_SPHERE_STATE,
    ...initialState,
  }));

  const updateState = useCallback((patch: Partial<SphereState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetState = useCallback(() => {
    setState(DEFAULT_SPHERE_STATE);
  }, []);

  const pipeline = useMemo(() => runSpherePipeline(state), [state]);

  return (
    <SphereStateContext.Provider value={{ state, pipeline, updateState, resetState }}>
      {children}
    </SphereStateContext.Provider>
  );
}

export function useSphereState(): SphereStateContextValue {
  const ctx = useContext(SphereStateContext);
  if (!ctx) {
    throw new Error('useSphereState must be used inside SphereStateProvider');
  }
  return ctx;
}

export function useSpherePipeline(): SpherePipelineOutput {
  return useSphereState().pipeline;
}
