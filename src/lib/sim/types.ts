// One frame of an algorithm run. Engines produce an array of these up front,
// and the player only displays them, so Previous and Reset are exact.
export interface Step<S> {
  state: S;
  // Index of the cell or element to highlight, or null for none.
  highlight: number | null;
  title: string;
  explanation: string;
}
