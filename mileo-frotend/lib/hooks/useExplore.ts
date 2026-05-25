"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import type {
  IconicRouteDetail,
  IconicRouteListItem,
  MicroExploration,
  NearbyPlace,
} from "../types/api";

export function useIconicRoutes() {
  const { data, error, isLoading } = useSWR<IconicRouteListItem[]>("/explore/routes", fetcher);
  return { routes: data ?? [], error, isLoading };
}

export function useIconicRoute(idOrSlug: string | null) {
  const { data, error, isLoading } = useSWR<IconicRouteDetail>(
    idOrSlug ? `/explore/routes/${idOrSlug}` : null,
    fetcher,
  );
  return { route: data, error, isLoading };
}

export function useMicroExploration(districtId?: number) {
  const key = districtId ? `/explore/micro?district_id=${districtId}` : "/explore/micro";
  const { data, error, isLoading } = useSWR<MicroExploration>(key, fetcher);
  return { micro: data, error, isLoading };
}

export function useNearbyPlaces(lat: number | null, lng: number | null, radiusKm = 50) {
  const key = lat != null && lng != null
    ? `/explore/places?lat=${lat.toFixed(4)}&lng=${lng.toFixed(4)}&radius_km=${radiusKm}`
    : null;
  const { data, error, isLoading } = useSWR<NearbyPlace[]>(key, fetcher);
  return { places: data ?? [], error, isLoading };
}
