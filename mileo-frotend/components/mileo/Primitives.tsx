"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

/** Wraps any protected page; redirects to /login if Supabase has no session. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { session, loading } = useAuth();
  useEffect(() => {
    if (!loading && !session) router.replace("/login");
  }, [loading, session, router]);
  if (loading || !session) {
    return (
      <div className="min-h-screen grid place-items-center bg-white">
        <div className="w-6 h-6 rounded-full border-2 border-[#E0E0E0] border-t-[#0A0A0A] animate-spin" />
      </div>
    );
  }
  return <>{children}</>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`bg-[#F0F0F0] animate-pulse rounded-[8px] ${className}`} />;
}

export function ErrorRow({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="text-[12px] text-[#D94F4F] flex items-center gap-3">
      <span>{message}</span>
      {onRetry ? (
        <button onClick={onRetry} className="underline">
          retry
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  text,
  cta,
}: {
  text: string;
  cta?: { label: string; href?: string; onClick?: () => void };
}) {
  return (
    <div className="text-center py-8 px-6">
      <p className="text-[13px] italic text-[#888]" style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}>
        {text}
      </p>
      {cta ? (
        cta.href ? (
          <a
            href={cta.href}
            className="inline-block mt-4 bg-[#0A0A0A] text-white text-[13px] px-4 py-2 rounded-[8px]"
          >
            {cta.label}
          </a>
        ) : (
          <button
            onClick={cta.onClick}
            className="mt-4 bg-[#0A0A0A] text-white text-[13px] px-4 py-2 rounded-[8px]"
          >
            {cta.label}
          </button>
        )
      ) : null}
    </div>
  );
}

export function StatCard({
  number,
  label,
  yellow = false,
}: {
  number: React.ReactNode;
  label: string;
  yellow?: boolean;
}) {
  return (
    <div className="bg-white border border-[#E8E8E8] rounded-[10px] px-3 py-3 text-center">
      <p
        className={`font-display text-[22px] leading-none ${yellow ? "text-[#F5C842]" : "text-[#0A0A0A]"}`}
        style={{ fontFamily: "var(--font-fraunces), serif" }}
      >
        {number}
      </p>
      <p className="mt-1.5 text-[10px] text-[#888] uppercase tracking-wide">{label}</p>
    </div>
  );
}

export function initialsOf(name: string | undefined | null): string {
  if (!name) return "M";
  const parts = name.trim().split(/\s+/u).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "M";
}
