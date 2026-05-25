"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import type { TickerEntry } from "../types/api";

export function useFeed(limit = 10) {
  const { data, error, isLoading } = useSWR<TickerEntry[]>(
    `/feed/ticker?limit=${limit}`,
    fetcher,
    { refreshInterval: 30_000 },
  );
  return { ticker: data ?? [], error, isLoading };
}
