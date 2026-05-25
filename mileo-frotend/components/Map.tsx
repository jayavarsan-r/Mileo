"use client";

import MapGL, { GeolocateControl } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!;

export function Map() {
  return (
    <div className="w-full h-full relative overflow-hidden">
      <MapGL
        initialViewState={{
          longitude: 80.2707,
          latitude: 13.0827,
          zoom: 13,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        <GeolocateControl
          position="bottom-right"
          trackUserLocation
          showUserHeading
        />
      </MapGL>
    </div>
  );
}
