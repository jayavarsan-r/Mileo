"use client";

import { statsData } from "@/lib/data";

export function StatCards() {
  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {/* Territory */}
      <div className="rt-card p-4 text-center">
        <div className="text-2xl font-bold text-black">
          {statsData.territoryPct}%
        </div>
        <p className="text-xs text-[#999999] leading-tight mt-2">
          Territory
        </p>
      </div>

      {/* New Places */}
      <div className="rt-card p-4 text-center">
        <div className="text-2xl font-bold text-black">
          {statsData.newPlaces}
        </div>
        <p className="text-xs text-[#999999] leading-tight mt-2">
          New Places
        </p>
      </div>

      {/* Districts Visited */}
      <div className="rt-card p-4 text-center">
        <div className="text-2xl font-bold text-black">
          {statsData.countries}
        </div>
        <p className="text-xs text-[#999999] leading-tight mt-2">
          Districts Visited
        </p>
        <p className="text-xs text-[#CCCCCC] leading-tight mt-1">
          keep exploring
        </p>
      </div>
    </div>
  );
}
