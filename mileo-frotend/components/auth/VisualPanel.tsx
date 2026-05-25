"use client";

import { motion } from "framer-motion";

export function VisualPanel() {
  return (
    <div className="relative hidden md:flex w-1/2 min-h-screen flex-col justify-between bg-[#0A0A0A] text-white overflow-hidden p-10">
      <MileoHeader />
      <CenterArt />
      <BottomTagline />
    </div>
  );
}

export function MobileVisualBanner() {
  return (
    <div className="relative md:hidden w-full h-[180px] bg-[#0A0A0A] text-white overflow-hidden flex items-center justify-center">
      <div className="text-center">
        <p className="font-display text-white text-[20px] leading-none">Mileo</p>
        <p className="font-display-italic text-white/70 text-[14px] mt-2">
          Map every road you have ever ridden.
        </p>
      </div>
      <span className="absolute top-3 right-3 inline-flex items-center gap-1.5">
        <span
          className="w-1.5 h-1.5 rounded-full bg-[#F5C842]"
          style={{ animation: "mileo-pulse-dot 1.6s ease-in-out infinite" }}
        />
        <span className="text-[10px] tracking-widest text-white/40">LIVE</span>
      </span>
    </div>
  );
}

function MileoHeader() {
  return (
    <motion.div
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex items-start justify-between"
    >
      <p className="font-display text-white text-[20px] tracking-tight">Mileo</p>
      <span className="text-white/40 text-[11px] tracking-[0.2em] uppercase">India</span>
    </motion.div>
  );
}

function BottomTagline() {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
      className="max-w-md"
    >
      <p className="font-display-italic text-white text-[28px] leading-[1.2]">
        Map every road
        <br />
        you have ever ridden.
      </p>
      <p className="mt-3 text-[13px] text-white/45">The explorer&apos;s app for Indian riders.</p>
    </motion.div>
  );
}

function CenterArt() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center -mt-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        aria-hidden="true"
      >
        <IndiaTerritoryArt />
      </motion.div>

      <div className="relative mt-8 w-[320px] h-[180px]">
        <FloatingCard delay={0.3} style={{ top: 0, left: 0, animationDelay: "0s" }}>
          <StatCardContent />
        </FloatingCard>
        <FloatingCard delay={0.5} style={{ top: 28, right: 0, animationDelay: "1.3s" }}>
          <TestimonialCardContent />
        </FloatingCard>
        <FloatingCard delay={0.7} style={{ bottom: 0, left: 30, animationDelay: "2.6s" }}>
          <MiniMapCardContent />
        </FloatingCard>
      </div>
    </div>
  );
}

function FloatingCard({
  children,
  delay,
  style,
}: {
  children: React.ReactNode;
  delay: number;
  style: React.CSSProperties;
}) {
  return (
    <motion.div
      initial={{ y: 12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className="absolute"
      style={style}
    >
      <div
        className="rounded-[12px] border border-white/10 bg-white/[0.07] backdrop-blur-sm"
        style={{ animation: "mileo-float 4s ease-in-out infinite", animationDelay: style.animationDelay as string }}
      >
        {children}
      </div>
    </motion.div>
  );
}

function StatCardContent() {
  return (
    <div className="px-4 py-3.5 w-[180px] relative">
      <span
        className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#F5C842]"
        style={{ animation: "mileo-pulse-dot 1.6s ease-in-out infinite" }}
      />
      <p className="font-display text-white text-[18px] leading-tight">10,000+ km</p>
      <p className="text-white/50 text-[11px] mt-0.5">claimed by Indian riders this week</p>
    </div>
  );
}

function TestimonialCardContent() {
  return (
    <div className="px-4 py-3.5 w-[200px]">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-[#F5C842] flex items-center justify-center text-[#0A0A0A] text-[10px] font-medium">
          RK
        </div>
        <span className="text-white/80 text-[12px]">Rahul K.</span>
      </div>
      <p className="font-display-italic text-white/75 text-[13px] mt-2 leading-snug">
        &ldquo;Every road I&apos;ve ridden, finally on a map.&rdquo;
      </p>
    </div>
  );
}

function MiniMapCardContent() {
  return (
    <div className="p-2.5 w-[180px]">
      <svg viewBox="0 0 160 60" className="w-full h-[60px]" aria-hidden="true">
        <path d="M0 30 Q40 10 80 30 T160 30" stroke="#F5C842" strokeWidth="1.5" fill="none" />
        <path d="M0 45 Q40 25 80 45 T160 45" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" />
        <path d="M10 15 L40 25 L70 12 L110 22 L150 15" stroke="#F5C842" strokeWidth="1.2" fill="none" />
        <path d="M10 55 L40 50 L80 58 L120 52 L150 55" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" />
        <path d="M30 5 Q60 30 30 55" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" />
        <path d="M130 5 Q100 30 130 55" stroke="#F5C842" strokeWidth="1.2" fill="none" />
      </svg>
      <p className="text-white/50 text-[11px] mt-1">Your territory, visualised</p>
    </div>
  );
}

function IndiaTerritoryArt() {
  return (
    <svg width="260" height="220" viewBox="0 0 260 220" fill="none" aria-hidden="true">
      <g stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d="M130 10 C 95 30, 60 60, 55 100 C 50 140, 80 175, 120 200 C 160 218, 190 200, 200 170 C 215 130, 200 80, 175 50 C 160 30, 145 18, 130 10 Z" />
        <path d="M130 10 C 145 35, 150 60, 145 85" />
        <path d="M55 100 C 95 95, 130 105, 165 115" />
        <path d="M165 115 C 175 140, 165 170, 130 195" />
        <path d="M85 70 C 110 95, 130 130, 155 165" />
      </g>
      <g stroke="#F5C842" strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M70 130 C 95 125, 120 140, 145 155" />
        <path d="M115 60 C 130 78, 145 92, 165 100" />
        <path d="M150 180 L 175 165" />
      </g>
      <circle cx="115" cy="60" r="2.5" fill="#F5C842" />
      <circle cx="145" cy="155" r="2.5" fill="#F5C842" />
      <circle cx="175" cy="165" r="2.5" fill="#F5C842" />
      <circle cx="70" cy="130" r="2.5" fill="#F5C842" />
    </svg>
  );
}
