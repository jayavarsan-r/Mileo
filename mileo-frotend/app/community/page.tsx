"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function Community() {
  return (
    <div className="fixed inset-0 bg-white w-full overflow-hidden flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between h-14 px-5 border-b border-[#E8E8E8] bg-white flex-shrink-0">
        <Link href="/" className="p-2 hover:bg-gray-50 rounded-lg transition">
          <ArrowLeft size={20} className="text-black" />
        </Link>
        <h1 className="text-base font-medium text-black">community</h1>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-5">
        <div className="text-center">
          <p className="text-lg font-semibold text-black mb-2">Coming Soon</p>
          <p className="text-sm text-[#888888]">
            Community features are being developed
          </p>
        </div>
      </div>
    </div>
  );
}
