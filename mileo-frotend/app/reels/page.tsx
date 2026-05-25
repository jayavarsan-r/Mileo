"use client";

import Link from "next/link";
import { Camera, Play, Share2 } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate, EmptyState, ErrorRow, Skeleton } from "@/components/mileo/Primitives";
import { ReelArt } from "@/components/mileo/ReelArt";
import { useReels } from "@/lib/hooks/useReels";

export default function ReelsPage() {
  return (
    <AuthGate>
      <ReelsList />
    </AuthGate>
  );
}

function ReelsList() {
  const { reels, isLoading, error } = useReels();

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <span className="font-display text-[18px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          reels
        </span>
        <Camera size={22} className="text-[#0A0A0A]" />
      </header>

      <div className="p-4 space-y-3">
        {isLoading && (
          <>
            <Skeleton className="h-[260px]" />
            <Skeleton className="h-[260px]" />
          </>
        )}
        {error && <ErrorRow message="Couldn't load reels" />}
        {!isLoading && reels.length === 0 && (
          <EmptyState text="Complete your first ride to generate a reel." cta={{ label: "View rides", href: "/dashboard" }} />
        )}
        {reels.map((reel) => (
          <article
            key={reel.id}
            className="bg-white border border-[#E8E8E8] rounded-[16px] overflow-hidden"
          >
            <div className="relative h-[160px]">
              <ReelArt seed={reel.ride_id} className="w-full h-full" />
              <span
                className={`absolute top-3 left-3 text-[11px] font-medium px-2.5 py-1 rounded-[6px] ${
                  reel.status === "live"
                    ? "bg-[#F5C842] text-[#0A0A0A]"
                    : reel.status === "completed"
                      ? "bg-[#0A0A0A] text-white"
                      : "bg-[#F0F0F0] text-[#888]"
                }`}
              >
                {reel.status === "live" ? "now travelling" : reel.status}
              </span>
              <button
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white grid place-items-center"
                aria-label="Share"
              >
                <Share2 size={14} className="text-[#0A0A0A]" />
              </button>
              <Link
                href={`/reels/${reel.id}`}
                className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-[#0A0A0A] grid place-items-center"
                aria-label="Open reel"
              >
                <Play size={16} className="text-white fill-white ml-0.5" />
              </Link>
            </div>
            <div className="p-3.5">
              <h3
                className="font-display text-[16px] font-semibold text-[#0A0A0A]"
                style={{ fontFamily: "var(--font-fraunces), serif" }}
              >
                {reel.title}
              </h3>
              <p className="text-[12px] text-[#888] mt-0.5">{reel.date_label}</p>
              <div className="flex gap-4 mt-2.5">
                <StatItem n={reel.stats.km} label="km" />
                <StatItem n={reel.stats.districts} label="districts" />
                <StatItem n={reel.stats.places} label="photos" />
              </div>
              <div className="flex items-center justify-between mt-3">
                <Link href={`/reels/${reel.id}`} className="text-[13px] text-[#0A0A0A] underline">
                  view journey →
                </Link>
                <Share2 size={14} className="text-[#888]" />
              </div>
            </div>
          </article>
        ))}
      </div>

      <BottomNav />
    </div>
  );
}

function StatItem({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <p className="text-[13px] font-medium text-[#0A0A0A]">{n}</p>
      <p className="text-[10px] text-[#888]">{label}</p>
    </div>
  );
}
