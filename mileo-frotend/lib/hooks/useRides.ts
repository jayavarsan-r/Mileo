"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import { apiFetch } from "../api";
import type { RideDetail, RidesPage } from "../types/api";

export function useRides(limit = 20) {
  const { data, error, isLoading, mutate } = useSWR<RidesPage>(
    `/rides?limit=${limit}`,
    fetcher,
  );
  return { rides: data?.rides ?? [], nextCursor: data?.next_cursor ?? null, error, isLoading, mutate };
}

export function useRide(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR<RideDetail>(
    id ? `/rides/${id}` : null,
    fetcher,
  );
  return { ride: data, error, isLoading, mutate };
}

export async function deleteRide(id: string) {
  return apiFetch<{ deleted: true }>(`/rides/${id}`, { method: "DELETE" });
}
