"use client";

import Link from "next/link";
import { Settings } from "lucide-react";

export function TopBar() {
  return (
    <div className="fixed top-0 left-0 right-0 bg-white border-b border-[#E8E8E8] z-50 w-full">
      <div className="flex items-center justify-between py-4 px-5">
        <h1 className="text-lg font-semibold text-black">RideTrace</h1>
        <Link href="/settings" className="p-2 hover:opacity-60 transition">
          <Settings size={22} className="text-black" />
        </Link>
      </div>
    </div>
  );
}
