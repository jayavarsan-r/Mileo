"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useMapSegments, useMapTerritories } from "@/lib/hooks/useMap";

const MAPBOX_TOKEN =
  process.env.NEXT_PUBLIC_MAPBOX_TOKEN ||
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ||
  "";

const DEFAULT_CENTER: [number, number] = [78.9629, 22.5937]; // India centroid
const DEFAULT_ZOOM = 4;

interface Bbox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

export function HomeMap({ height }: { height: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [bbox, setBbox] = useState<Bbox | null>(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);

  const { segments } = useMapSegments(bbox, zoom);
  const { territories } = useMapTerritories(bbox, zoom);

  // Init map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    if (!MAPBOX_TOKEN) return;
    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      attributionControl: false,
    });
    mapRef.current = map;

    const updateBbox = () => {
      const b = map.getBounds();
      if (!b) return;
      setBbox({
        minLng: b.getWest(),
        minLat: b.getSouth(),
        maxLng: b.getEast(),
        maxLat: b.getNorth(),
      });
      setZoom(Math.round(map.getZoom()));
    };

    map.on("load", () => {
      map.addSource("segments", { type: "geojson", data: emptyFC() });
      map.addLayer({
        id: "segments-line",
        type: "line",
        source: "segments",
        paint: {
          "line-color": "#F5C842",
          "line-width": 2,
        },
      });
      map.addSource("territories", { type: "geojson", data: emptyFC() });
      map.addLayer({
        id: "territories-fill",
        type: "fill",
        source: "territories",
        paint: {
          "fill-color": "#F5C842",
          "fill-opacity": 0.15,
        },
      });
      map.addLayer({
        id: "territories-line",
        type: "line",
        source: "territories",
        paint: { "line-color": "#F5C842", "line-width": 1 },
      });
      updateBbox();
    });

    let debounce: ReturnType<typeof setTimeout>;
    map.on("moveend", () => {
      clearTimeout(debounce);
      debounce = setTimeout(updateBbox, 400);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update sources when data changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    const src = map.getSource("segments") as mapboxgl.GeoJSONSource | undefined;
    if (src && segments) src.setData(segments as GeoJSON.FeatureCollection);
  }, [segments]);
  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    const src = map.getSource("territories") as mapboxgl.GeoJSONSource | undefined;
    if (src && territories) src.setData(territories as GeoJSON.FeatureCollection);
  }, [territories]);

  if (!MAPBOX_TOKEN) {
    return (
      <div
        className="flex items-center justify-center bg-[#F5F5F5] text-[12px] text-[#888] text-center px-6"
        style={{ height }}
      >
        Set NEXT_PUBLIC_MAPBOX_TOKEN to enable the map.
      </div>
    );
  }

  return <div ref={containerRef} style={{ height, width: "100%" }} />;
}

function emptyFC(): GeoJSON.FeatureCollection {
  return { type: "FeatureCollection", features: [] };
}
