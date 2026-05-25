"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Share2 } from "lucide-react";
import { AuthGate, ErrorRow, Skeleton } from "@/components/mileo/Primitives";
import { useIconicRoute } from "@/lib/hooks/useExplore";

interface Props {
  params: Promise<{ id: string }>;
}

export default function RouteDetailPage({ params }: Props) {
  const { id } = use(params);
  return (
    <AuthGate>
      <RouteDetail id={id} />
    </AuthGate>
  );
}

function mapsLink(lat: number | null, lng: number | null): string {
  if (lat == null || lng == null) return "#";
  if (typeof navigator !== "undefined" && /iPad|iPhone|iPod/u.test(navigator.userAgent)) {
    return `maps://maps.apple.com/?daddr=${lat},${lng}`;
  }
  return `https://maps.google.com/?daddr=${lat},${lng}`;
}

function RouteDetail({ id }: { id: string }) {
  const { route, isLoading, error } = useIconicRoute(id);

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <Link href="/explore" aria-label="Back">
          <ArrowLeft size={22} className="text-[#0A0A0A]" />
        </Link>
        <span
          className="font-display text-[16px] truncate max-w-[60%]"
          style={{ fontFamily: "var(--font-fraunces), serif" }}
        >
          {route?.name ?? "Route"}
        </span>
        <Share2 size={20} className="text-[#0A0A0A]" />
      </header>

      {isLoading && (
        <div className="p-4 space-y-3">
          <Skeleton className="h-[40vh]" />
          <Skeleton className="h-[80px]" />
        </div>
      )}
      {error && (
        <div className="p-4">
          <ErrorRow message="Couldn't load route" />
        </div>
      )}

      {route && (
        <>
          {/* Hero image */}
          <div className="h-[45vh] bg-[#F0F0F0]">
            {route.cover_image_url ? (
              <img src={route.cover_image_url} alt="" className="w-full h-full object-cover" />
            ) : null}
          </div>

          {/* Progress */}
          <section className="bg-white p-4 border-b border-[#F0F0F0]">
            <p className="text-[14px] text-[#888]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
              Your progress
            </p>
            <p
              className="font-display text-[22px] text-[#0A0A0A] mt-1"
              style={{ fontFamily: "var(--font-fraunces), serif" }}
            >
              {route.user_km_covered} of {route.total_distance_km} km
            </p>
            <p
              className="font-display text-[34px] text-[#F5C842] mt-1"
              style={{ fontFamily: "var(--font-fraunces), serif" }}
            >
              {route.user_completion_percent}%
            </p>
            <div className="mt-2 h-1 bg-[#F0F0F0] rounded-full overflow-hidden">
              <div className="h-full bg-[#F5C842]" style={{ width: `${route.user_completion_percent}%` }} />
            </div>
          </section>

          {/* Sections to ride (only unridden) */}
          <section className="px-4 py-5">
            <p className="text-[11px] uppercase tracking-widest text-[#888] mb-3">sections to ride</p>
            <div className="space-y-2">
              {route.segments.filter((s) => !s.user_covered).map((s) => (
                <div
                  key={s.id}
                  className="bg-white border border-[#E8E8E8] rounded-[12px] p-3 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#0A0A0A]">
                      {s.from} → {s.to}
                    </p>
                    <p className="text-[12px] text-[#888]">{s.distance_km} km</p>
                  </div>
                  <a
                    href={mapsLink(s.to_lat, s.to_lng)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[12px] text-[#0A0A0A] underline whitespace-nowrap"
                  >
                    Plan in Maps →
                  </a>
                </div>
              ))}
              {route.segments.filter((s) => !s.user_covered).length === 0 && (
                <p className="text-[13px] italic text-[#888]">
                  You've covered every section of this route.
                </p>
              )}
            </div>
          </section>

          {/* Completions count */}
          <section className="px-4 py-5 border-t border-[#F0F0F0]">
            <p className="text-[13px] text-[#888]">
              {route.completions_count} riders have completed this route
            </p>
          </section>
        </>
      )}
    </div>
  );
}
