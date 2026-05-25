"use client";

import Link from "next/link";
import { ArrowLeft, Share2 } from "lucide-react";
import { AuthGate, ErrorRow, Skeleton } from "@/components/mileo/Primitives";
import { useYearStats } from "@/lib/hooks/useStats";
import { useCoverageStats } from "@/lib/hooks/useCoverage";

export default function StatsPage() {
  return (
    <AuthGate>
      <Stats />
    </AuthGate>
  );
}

function Stats() {
  const year = new Date().getUTCFullYear();
  const { year: yearStats, isLoading: yL, error: yE } = useYearStats(year);
  const { stats } = useCoverageStats();

  const maxMonthly = Math.max(1, ...(yearStats?.monthly_km.map((m) => m.km) ?? [0]));
  const currentMonth = new Date().getUTCMonth() + 1;

  const onShare = async () => {
    if (!yearStats || typeof window === "undefined" || !("share" in navigator)) return;
    await navigator.share({
      title: `My ${yearStats.year} on Mileo`,
      text: `I've ridden ${yearStats.total_km} km across ${yearStats.states_ridden} states in ${yearStats.year}. ${stats?.districts_claimed ?? 0} districts claimed. Tracked on Mileo.`,
    });
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <Link href="/dashboard">
          <ArrowLeft size={22} className="text-[#0A0A0A]" />
        </Link>
        <span className="font-display text-[18px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          your year
        </span>
        <span className="text-[13px] text-[#888]">{year}</span>
      </header>

      <div className="p-4">
        {yE && <ErrorRow message="Couldn't load stats" />}

        {/* Hero */}
        <div className="text-center py-8">
          {yL ? (
            <Skeleton className="h-[60px] w-[200px] mx-auto" />
          ) : (
            <>
              <p
                className="font-display text-[52px] leading-none text-[#0A0A0A]"
                style={{ fontFamily: "var(--font-fraunces), serif" }}
              >
                {yearStats?.total_km ?? 0}
              </p>
              <p className="text-[14px] text-[#888] mt-2">km ridden in {year}</p>
            </>
          )}
        </div>

        {/* Monthly chart */}
        <div className="mb-8">
          <div className="flex items-end gap-1 h-[100px]">
            {(yearStats?.monthly_km ?? Array.from({ length: 12 }, (_, i) => ({ month: i + 1, km: 0 }))).map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center justify-end">
                <div
                  className="w-full rounded-t-[2px]"
                  style={{
                    height: `${(m.km / maxMonthly) * 100}%`,
                    minHeight: "2px",
                    backgroundColor: m.month === currentMonth ? "#F5C842" : "#E0E0E0",
                  }}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-1 mt-1">
            {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => (
              <span key={i} className="flex-1 text-center text-[10px] text-[#888]">
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Stat grid */}
        <div className="grid grid-cols-2 gap-2 mb-8">
          {yL ? (
            Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-[64px]" />)
          ) : (
            <>
              <StatCardBig n={yearStats?.total_rides ?? 0} l="total rides" />
              <StatCardBig n={yearStats?.new_roads_per_week_avg ?? 0} l="new km/week avg" />
              <StatCardBig n={yearStats?.iconic_routes_touched ?? 0} l="iconic routes" />
              <StatCardBig n={yearStats?.states_ridden ?? 0} l="states ridden" />
              <StatCardBig n={stats?.streak_days ?? 0} l="streak days" />
              <StatCardBig n={yearStats?.longest_ride_km ?? 0} l="longest km" />
              <StatCardBig n={stats?.districts_claimed ?? 0} l="districts" />
              <StatCardBig
                n={stats?.furthest_from_home_km ?? 0}
                l={stats?.furthest_location_name ? `to ${stats.furthest_location_name}` : "furthest km"}
              />
            </>
          )}
        </div>

        {/* State coverage */}
        <p className="text-[14px] mb-3" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          regions
        </p>
        <div className="space-y-2 mb-8">
          {(yearStats?.state_coverage ?? []).map((s) => (
            <div key={s.state_name}>
              <div className="flex items-center justify-between">
                <p className="text-[14px]">{s.state_name}</p>
                <p className="text-[14px] text-[#F5C842]">{s.coverage_percent}%</p>
              </div>
              <div className="mt-1 h-0.5 bg-[#F0F0F0] rounded-full overflow-hidden">
                <div className="h-full bg-[#F5C842]" style={{ width: `${Math.min(100, s.coverage_percent)}%` }} />
              </div>
            </div>
          ))}
          {yearStats?.state_coverage.length === 0 && (
            <p className="text-[13px] italic text-[#888]">No regions yet — go ride!</p>
          )}
        </div>

        <button
          onClick={onShare}
          className="w-full bg-[#0A0A0A] text-white text-[14px] py-3.5 rounded-[8px] flex items-center justify-center gap-2"
        >
          <Share2 size={16} /> Share my year →
        </button>
      </div>
    </div>
  );
}

function StatCardBig({ n, l }: { n: React.ReactNode; l: string }) {
  return (
    <div className="bg-white border border-[#E8E8E8] rounded-[12px] p-3.5">
      <p
        className="font-display text-[26px] leading-none text-[#0A0A0A]"
        style={{ fontFamily: "var(--font-fraunces), serif" }}
      >
        {n}
      </p>
      <p className="text-[11px] text-[#888] mt-1">{l}</p>
    </div>
  );
}
