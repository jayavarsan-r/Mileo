"use client";

import { riderData } from "@/lib/data";

export function StreakBadge() {
  return (
    <div className="flex justify-center mb-6">
      <div className="rt-pill border border-[#E0E0E0] text-black bg-white">
        <span className="mr-2">{riderData.streakDays}</span>
        <span className="font-semibold">day streak</span>
      </div>
    </div>
  );
}
