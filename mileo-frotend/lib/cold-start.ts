"use client";

import { useEffect, useState } from "react";

// Tiny pub-sub for the "Waking up the server..." toast.
type Listener = (active: boolean) => void;
let active = false;
const listeners = new Set<Listener>();

export function setColdStart(next: boolean): void {
  active = next;
  for (const l of listeners) l(next);
}

export function useColdStart(): boolean {
  const [val, setVal] = useState(active);
  useEffect(() => {
    listeners.add(setVal);
    setVal(active);
    return () => {
      listeners.delete(setVal);
    };
  }, []);
  return val;
}
