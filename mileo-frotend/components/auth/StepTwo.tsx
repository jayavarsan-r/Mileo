"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { PrimaryButton } from "./LoginForm";

export type RideType = "motorcycle" | "bicycle" | "both" | "other";

export interface StepTwoValues {
  rideType: RideType;
  excitements: string[];
}

const RIDE_OPTIONS: { value: RideType; label: string }[] = [
  { value: "motorcycle", label: "Motorcycle 🏍️" },
  { value: "bicycle", label: "Bicycle 🚴" },
  { value: "both", label: "Both" },
  { value: "other", label: "Other" },
];

const EXCITEMENT_OPTIONS: string[] = [
  "Mapping every road I've ridden",
  "Territory conquest",
  "Tracking my ride history",
  "Discovering new routes",
  "Sharing my rides",
  "Beating my own records",
];

export function StepTwo({
  firstName,
  defaults,
  onBack,
  onNext,
}: {
  firstName: string;
  defaults: Partial<StepTwoValues>;
  onBack: () => void;
  onNext: (v: StepTwoValues) => void;
}) {
  const [rideType, setRideType] = useState<RideType | null>(defaults.rideType ?? null);
  const [excitements, setExcitements] = useState<string[]>(defaults.excitements ?? []);
  const [error, setError] = useState<string | null>(null);

  const toggleExcitement = (opt: string) => {
    setExcitements((curr) => {
      if (curr.includes(opt)) return curr.filter((x) => x !== opt);
      if (curr.length >= 3) return curr;
      return [...curr, opt];
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rideType) return setError("Pick what you ride.");
    if (excitements.length === 0) return setError("Pick at least one.");
    onNext({ rideType, excitements });
  };

  return (
    <motion.form
      key="step-two"
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -60, opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onSubmit={submit}
      className="space-y-7"
    >
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center text-[#888] hover:text-[#0A0A0A] text-[13px] -ml-1"
      >
        <ChevronLeft size={18} />
        <span className="ml-0.5">Back</span>
      </button>

      <header>
        <h1 className="font-display text-[30px] text-[#0A0A0A] leading-tight">
          Nice to meet you, {firstName || "rider"}.
        </h1>
        <p className="mt-1.5 text-[15px] text-[#888]">Help us set up your Mileo profile.</p>
      </header>

      <section>
        <p className="text-[14px] font-medium text-[#0A0A0A] mb-3">What do you ride?</p>
        <div className="flex flex-wrap gap-2">
          {RIDE_OPTIONS.map((opt) => {
            const active = rideType === opt.value;
            return (
              <button
                type="button"
                key={opt.value}
                onClick={() => {
                  setRideType(opt.value);
                  setError(null);
                }}
                className={[
                  "px-5 py-2.5 rounded-[8px] border text-[14px] transition-all duration-150",
                  active
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#0A0A0A] border-[#E0E0E0] hover:border-[#0A0A0A]",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <p className="text-[14px] font-medium text-[#0A0A0A] mb-3">
          What are you most excited about in Mileo?
        </p>
        <div className="flex flex-wrap gap-2">
          {EXCITEMENT_OPTIONS.map((opt) => {
            const active = excitements.includes(opt);
            const max = excitements.length >= 3 && !active;
            return (
              <button
                type="button"
                key={opt}
                onClick={() => {
                  toggleExcitement(opt);
                  setError(null);
                }}
                disabled={max}
                className={[
                  "px-4 py-2 rounded-[8px] border text-[13px] transition-all duration-150",
                  active
                    ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                    : "bg-white text-[#0A0A0A] border-[#E0E0E0] hover:border-[#0A0A0A]",
                  max ? "opacity-40 pointer-events-none" : "",
                ].join(" ")}
              >
                {opt}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-[#AAAAAA]">Pick up to 3</p>
      </section>

      {error ? <p className="text-[12px] text-[#D94F4F]">{error}</p> : null}

      <PrimaryButton>Almost there →</PrimaryButton>
    </motion.form>
  );
}
