"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import type { MapSegmentsFC, MapTerritoriesFC } from "../types/api";

interface Bbox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

function bboxKey(b: Bbox | null, zoom: number, kind: string): string | null {
  if (!b) return null;
  return `/map/${kind}?bbox=${b.minLng.toFixed(4)},${b.minLat.toFixed(4)},${b.maxLng.toFixed(4)},${b.maxLat.toFixed(4)}&zoom=${zoom}`;
}

export function useMapSegments(bbox: Bbox | null, zoom: number) {
  const { data, error, isLoading } = useSWR<MapSegmentsFC>(
    bboxKey(bbox, zoom, "segments"),
    fetcher,
    { dedupingInterval: 1000 },
  );
  return { segments: data, error, isLoading };
}

export function useMapTerritories(bbox: Bbox | null, zoom: number) {
  const { data, error, isLoading } = useSWR<MapTerritoriesFC>(
    bboxKey(bbox, zoom, "territories"),
    fetcher,
    { dedupingInterval: 1000 },
  );
  return { territories: data, error, isLoading };
}
