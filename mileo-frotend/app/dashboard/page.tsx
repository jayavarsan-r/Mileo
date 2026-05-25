"use client";

import Link from "next/link";
import { Settings as SettingsIcon } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate, EmptyState, ErrorRow, Skeleton, StatCard, initialsOf } from "@/components/mileo/Primitives";
import { HomeMap } from "@/components/mileo/HomeMap";
import { useProfile } from "@/lib/hooks/useProfile";
import { useCoverageStats, useCoverageScore } from "@/lib/hooks/useCoverage";
import { useRides } from "@/lib/hooks/useRides";

export default function DashboardPage() {
  return (
    <AuthGate>
      <Home />
    </AuthGate>
  );
}

function Home() {
  const { profile, isLoading: pLoading } = useProfile();
  const { stats, isLoading: sLoading, error: sErr } = useCoverageStats();
  const { score } = useCoverageScore();
  const { rides, isLoading: rLoading } = useRides(5);

  const name = profile?.displayName ?? "Rider";
  const totalKm = stats?.total_km ?? 0;
  const districts = stats?.districts_claimed ?? 0;
  const streak = stats?.streak_days ?? 0;

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] relative">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <span className="font-display text-[18px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          Mileo
        </span>
        <Link href="/settings" aria-label="Settings">
          <SettingsIcon size={22} className="text-[#0A0A0A]" />
        </Link>
      </header>

      {/* Map */}
      <HomeMap height="60vh" />

      {/* Bottom sheet (static; collapsed view) */}
      <section className="bg-white border-t border-[#E8E8E8] -mt-3 rounded-t-[16px] relative z-10 pb-28">
        <div className="flex justify-center pt-2 pb-2">
          <span className="w-9 h-1 rounded-full bg-[#CCCCCC]" />
        </div>

        <div className="px-4">
          {/* Rider row */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#0A0A0A] text-white grid place-items-center text-[14px] font-medium">
              {initialsOf(name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-medium text-[#0A0A0A] truncate">{name}</p>
              <p className="text-[11px] text-[#888]">
                {pLoading || sLoading
                  ? "Loading..."
                  : `${totalKm} km · ${districts} districts`}
              </p>
            </div>
            <span className="bg-[#F5C842] text-[#0A0A0A] text-[11px] font-medium px-2.5 py-1 rounded-[6px]">
              🔥 {streak}d
            </span>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {sLoading ? (
              <>
                <Skeleton className="h-[64px]" />
                <Skeleton className="h-[64px]" />
                <Skeleton className="h-[64px]" />
              </>
            ) : (
              <>
                <StatCard number={totalKm} label="total km" />
                <StatCard number={districts} label="districts" />
                <StatCard number={score?.total_score ?? "—"} label="coverage" />
              </>
            )}
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            <Link
              href="/start-ride"
              className="bg-[#0A0A0A] text-white text-[13px] py-3 rounded-[8px] text-center font-medium"
            >
              + Add trip
            </Link>
            <Link
              href="/travel-stats"
              className="bg-white text-[#0A0A0A] border border-[#0A0A0A] text-[13px] py-3 rounded-[8px] text-center font-medium"
            >
              Travel stats
            </Link>
          </div>

          {sErr ? <ErrorRow message="Couldn't load stats" /> : null}

          {/* Recent rides */}
          <div className="mb-4">
            <p className="text-[11px] uppercase tracking-widest text-[#888] mb-2">recent rides</p>

            {rLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-[64px]" />
                <Skeleton className="h-[64px]" />
              </div>
            ) : rides.length === 0 ? (
              <EmptyState
                text="Your map is empty — start your first ride to see these roads light up."
                cta={{ label: "Import from Strava", href: "/settings" }}
              />
            ) : (
              <div className="space-y-2">
                {rides.map((r) => (
                  <Link
                    key={r.id}
                    href={`/rides/${r.id}`}
                    className="block bg-white border border-[#E8E8E8] rounded-[12px] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium truncate">
                          Ride on {new Date(r.started_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                        </p>
                        <p className="text-[11px] text-[#888]">
                          {(Number(r.distance_meters) / 1000).toFixed(1)} km ·{" "}
                          {Math.round(r.duration_seconds / 60)}m
                        </p>
                      </div>
                      <span className="text-[#888] text-[16px]">→</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <BottomNav />
    </div>
  );
}
