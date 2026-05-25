"use client";

import { motion } from "framer-motion";

export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div className="w-full">
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className="flex-1 h-[3px] rounded-full bg-[#E0E0E0] overflow-hidden">
            <motion.div
              className="h-full bg-[#F5C842]"
              initial={{ width: "0%" }}
              animate={{ width: i < current ? "100%" : "0%" }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 text-[12px] text-[#888]">
        Step {current} of {total}
      </p>
    </div>
  );
}
