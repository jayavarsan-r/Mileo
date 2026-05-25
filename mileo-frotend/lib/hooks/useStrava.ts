"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import { apiFetch } from "../api";
import type { StravaSyncStatus } from "../types/api";

export function useStravaStatus(poll = false) {
  const { data, error, isLoading, mutate } = useSWR<StravaSyncStatus>(
    "/strava/sync-status",
    fetcher,
    poll ? { refreshInterval: 2000 } : {},
  );
  return { status: data, error, isLoading, mutate };
}

export async function getStravaAuthUrl() {
  return apiFetch<{ url: string }>("/strava/auth-url");
}

export async function startStravaSync() {
  return apiFetch<{ queued: true }>("/strava/sync", { method: "POST" });
}

export async function disconnectStrava() {
  return apiFetch<{ disconnected: true }>("/strava/disconnect", { method: "DELETE" });
}
