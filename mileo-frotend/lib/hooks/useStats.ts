"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import type { YearStats } from "../types/api";

export function useYearStats(year?: number) {
  const key = year ? `/stats/year?year=${year}` : "/stats/year";
  const { data, error, isLoading } = useSWR<YearStats>(key, fetcher);
  return { year: data, error, isLoading };
}
