"use client";

import { apiFetch } from "./api";

// Cold-start signal — fired when a request crosses 5s, cleared on response.
// The toast subscribes via the listener in lib/cold-start.ts.
import { setColdStart } from "./cold-start";

const SLOW_THRESHOLD_MS = 5000;

/**
 * Default SWR fetcher. Path must start with "/" (e.g. "/profile/me").
 * Surfaces slow requests as a cold-start toast.
 */
export async function fetcher<T>(path: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let triggered = false;
  timer = setTimeout(() => {
    triggered = true;
    setColdStart(true);
  }, SLOW_THRESHOLD_MS);
  try {
    const res = await apiFetch<T>(path);
    return res;
  } finally {
    if (timer) clearTimeout(timer);
    if (triggered) setColdStart(false);
  }
}
