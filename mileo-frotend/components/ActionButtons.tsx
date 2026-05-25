"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ActionButtonsProps {
  onTravelStats?: () => void;
}

export function ActionButtons({ onTravelStats }: ActionButtonsProps) {
  return (
    <div className="flex gap-3 mb-6">
      <button className="flex-1 rt-card bg-black text-white font-medium py-3 rounded-[12px] text-sm hover:bg-gray-900 transition">
        + Add trip
      </button>
      <Link
        href="/travel-stats"
        className="flex-1 rt-card bg-white text-black font-medium py-3 rounded-[12px] text-sm hover:bg-gray-50 transition text-center flex items-center justify-center gap-2"
      >
        Travel stats
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
