"use client";

import { riderData } from "@/lib/data";

interface RiderProfileProps {
  expanded?: boolean;
}

export function RiderProfile({ expanded = false }: RiderProfileProps) {
  // Only show collapsed state
  return (
    <div className="flex items-center gap-3">
      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
        <span className="text-white font-semibold text-base">
          {riderData.initial}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-base font-semibold text-black truncate">
            {riderData.name}
          </p>
          <span className="text-sm">🇮🇳</span>
        </div>
        <p className="text-xs text-[#999999]">
          {riderData.streakDays} day streak
        </p>
      </div>
    </div>
  );
}
