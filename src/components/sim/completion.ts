import { createContext, useContext } from "react";

// The workspace provides a callback. The step player calls it once per run, when the last step is reached.
export const SimulationCompletionContext = createContext<(() => void) | null>(null);

export function useSimulationCompletion(): (() => void) | null {
  return useContext(SimulationCompletionContext);
}
