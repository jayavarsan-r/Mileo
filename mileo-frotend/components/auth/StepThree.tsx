"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, MapPin, Shield, BarChart2 } from "lucide-react";
import { PrimaryButton } from "./LoginForm";

export function StepThree({
  firstName,
  submitting,
  errorMessage,
  onBack,
  onFinish,
}: {
  firstName: string;
  submitting: boolean;
  errorMessage: string | null;
  onBack: () => void;
  onFinish: () => void;
}) {
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setFilled(true), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      key="step-three"
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -60, opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col items-center text-center space-y-6"
    >
      <button
        type="button"
        onClick={onBack}
        className="self-start inline-flex items-center text-[#888] hover:text-[#0A0A0A] text-[13px] -ml-1"
      >
        <ChevronLeft size={18} />
        <span className="ml-0.5">Back</span>
      </button>

      <SuccessMark filled={filled} />

      <motion.h1
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.4 }}
        className="font-display text-[32px] text-[#0A0A0A] leading-tight"
      >
        Welcome to Mileo, {firstName || "rider"}.
      </motion.h1>

      <motion.p
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.4 }}
        className="text-[15px] text-[#888888] -mt-3"
      >
        Your territory map is ready.
      </motion.p>

      <div className="grid grid-cols-3 gap-3 w-full pt-2">
        <FeatureCard
          delay={1.4}
          icon={<MapPin size={20} className="text-[#F5C842]" />}
          title="Track rides"
          sub="Auto-record every road you ride"
        />
        <FeatureCard
          delay={1.6}
          icon={<Shield size={20} className="text-[#F5C842]" />}
          title="Claim territory"
          sub="Own districts and states across India"
        />
        <FeatureCard
          delay={1.8}
          icon={<BarChart2 size={20} className="text-[#F5C842]" />}
          title="See your stats"
          sub="Coverage score, badges, ride history"
        />
      </div>

      {errorMessage ? (
        <p className="text-[13px] text-[#D94F4F]">{errorMessage}</p>
      ) : null}

      <motion.div
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 2.0, duration: 0.4 }}
        className="w-full"
      >
        <PrimaryButton type="button" submitting={submitting} onClick={onFinish}>
          Start exploring →
        </PrimaryButton>
        <p className="mt-3 text-[11px] text-[#AAAAAA]">
          By continuing you agree to our{" "}
          <a className="underline hover:text-[#0A0A0A]" href="#">
            Terms
          </a>{" "}
          &amp;{" "}
          <a className="underline hover:text-[#0A0A0A]" href="#">
            Privacy Policy
          </a>
        </p>
      </motion.div>
    </motion.div>
  );
}

function FeatureCard({
  icon,
  title,
  sub,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ y: 8, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, duration: 0.4 }}
      className="rounded-[10px] border border-[#E0E0E0] bg-white p-3 text-center"
    >
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-[13px] font-medium text-[#0A0A0A]">{title}</p>
      <p className="text-[11px] text-[#888] mt-0.5 leading-tight">{sub}</p>
    </motion.div>
  );
}

function SuccessMark({ filled }: { filled: boolean }) {
  return (
    <div
      className="relative w-14 h-14 grid place-items-center rounded-full transition-colors duration-300"
      style={{ backgroundColor: filled ? "#F5C842" : "transparent" }}
    >
      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r="26"
          stroke="#0A0A0A"
          strokeWidth="2"
          fill="none"
          strokeDasharray="164"
          strokeDashoffset="164"
          style={{ animation: "mileo-stroke 0.5s ease-out forwards" }}
        />
        <path
          d="M16 29 L25 37 L41 20"
          stroke="#0A0A0A"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray="42"
          strokeDashoffset="42"
          style={{ animation: "mileo-stroke 0.3s ease-out 0.4s forwards" }}
        />
      </svg>
    </div>
  );
}
