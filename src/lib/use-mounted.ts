"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns false during server rendering and the first hydration pass, then true
 * on the client. Use this instead of a mount effect to avoid hydration
 * mismatches for wallet and browser-only UI.
 */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
