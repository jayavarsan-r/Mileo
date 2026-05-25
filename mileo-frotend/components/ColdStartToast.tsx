"use client";

import { useColdStart } from "@/lib/cold-start";

export function ColdStartToast() {
  const active = useColdStart();
  if (!active) return null;
  return (
    <div
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] bg-white border border-[#E0E0E0] text-[#0A0A0A] text-[12px] px-3 py-2 rounded-[8px] shadow-sm"
      style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}
      role="status"
      aria-live="polite"
    >
      Waking up the server… (~20s)
    </div>
  );
}
