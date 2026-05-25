"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import { apiFetch } from "../api";
import type { ReelCard, ReelDetail } from "../types/api";

export function useReels() {
  const { data, error, isLoading, mutate } = useSWR<ReelCard[]>("/reels", fetcher);
  return { reels: data ?? [], error, isLoading, mutate };
}

export function useReel(id: string | null) {
  const { data, error, isLoading } = useSWR<ReelDetail>(
    id ? `/reels/${id}` : null,
    fetcher,
  );
  return { reel: data, error, isLoading };
}

export async function generateReel(rideId: string) {
  return apiFetch<{ reel_id: string; status: "generating" | "ready" }>(
    `/reels/${rideId}/generate`,
    { method: "POST" },
  );
}
