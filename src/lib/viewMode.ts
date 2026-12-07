import { createContext, useContext } from "react";

export type ViewMode = "2d" | "3d";

// The workspace sets this. Visualizers read it and draw either the 2D or the 3D version.
export const ViewModeContext = createContext<ViewMode>("2d");

export function useViewMode(): ViewMode {
  return useContext(ViewModeContext);
}
