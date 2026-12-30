import { useSyncExternalStore } from "react";
import { today, type Day } from "./days";

const subscribe = () => () => {};

/** Today's date, or null while prerendering, when the visitor's date is unknown. */
export function useToday(): Day | null {
  return useSyncExternalStore<Day | null>(subscribe, today, () => null);
}
