"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import type { CoverageByState, CoverageScore, CoverageStats } from "../types/api";

export function useCoverageScore() {
  const { data, error, isLoading } = useSWR<CoverageScore>("/coverage/score", fetcher);
  return { score: data, error, isLoading };
}

export function useCoverageStats() {
  const { data, error, isLoading } = useSWR<CoverageStats>("/coverage/stats", fetcher);
  return { stats: data, error, isLoading };
}

export function useCoverageByState() {
  const { data, error, isLoading } = useSWR<CoverageByState[]>("/coverage/by-state", fetcher);
  return { states: data ?? [], error, isLoading };
}
