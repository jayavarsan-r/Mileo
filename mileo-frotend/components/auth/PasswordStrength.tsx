"use client";

import { motion } from "framer-motion";

export function passwordScore(pw: string): number {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const LABELS = ["", "Weak", "Fair", "Good", "Strong"];
const COLORS = ["#E0E0E0", "#D94F4F", "#F5A623", "#F5C842", "#2ECC71"];

export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password);
  const label = LABELS[score];
  const color = COLORS[score];

  return (
    <div className="mt-2 flex items-center gap-3">
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="h-[4px] rounded-[2px]"
            initial={{ width: 0 }}
            animate={{
              width: 24,
              backgroundColor: score >= i ? color : "#E0E0E0",
            }}
            transition={{ duration: 0.25 }}
            style={{ width: 24 }}
          />
        ))}
      </div>
      {label ? (
        <span className="text-[12px]" style={{ color }}>
          {label}
        </span>
      ) : null}
    </div>
  );
}
