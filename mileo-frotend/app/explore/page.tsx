"use client";

import { useState } from "react";
import Link from "next/link";
import { Filter, Search } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate, EmptyState, ErrorRow, Skeleton } from "@/components/mileo/Primitives";
import { useIconicRoutes, useMicroExploration } from "@/lib/hooks/useExplore";

export default function ExplorePage() {
  return (
    <AuthGate>
      <Explore />
    </AuthGate>
  );
}

function Explore() {
  const [q, setQ] = useState("");
  const { routes, isLoading: rL, error: rE } = useIconicRoutes();
  const { micro, isLoading: mL } = useMicroExploration();

  const filtered = q.trim()
    ? routes.filter((r) => r.name.toLowerCase().includes(q.toLowerCase()) || r.region.toLowerCase().includes(q.toLowerCase()))
    : routes;

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <Search size={20} className="text-[#0A0A0A]" />
        <span className="font-display text-[18px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          explore
        </span>
        <Filter size={20} className="text-[#0A0A0A]" />
      </header>

      <div className="p-4">
        <div className="relative mb-5">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search routes, districts, places..."
            className="w-full h-11 px-4 border border-[#E0E0E0] rounded-[8px] text-[14px] outline-none focus:border-[#F5C842]"
          />
        </div>

        <p className="text-[11px] uppercase tracking-widest text-[#888] mb-3">iconic routes</p>
        {rE && <ErrorRow message="Couldn't load routes" />}
        {rL ? (
          <div className="flex gap-3 overflow-x-auto">
            <Skeleton className="h-[220px] w-[180px] flex-none" />
            <Skeleton className="h-[220px] w-[180px] flex-none" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState text="No iconic routes available yet." />
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
            {filtered.map((r) => (
              <Link
                key={r.id}
                href={`/explore/routes/${r.slug}`}
                className="block w-[180px] h-[220px] rounded-[12px] overflow-hidden border border-[#E8E8E8] flex-none"
              >
                <div className="h-[60%] bg-[#F0F0F0]">
                  {r.cover_image_url ? (
                    <img src={r.cover_image_url} alt="" className="w-full h-full object-cover" />
                  ) : null}
                </div>
                <div className="h-[40%] p-2.5">
                  <p className="text-[13px] font-semibold leading-tight">{r.name}</p>
                  <p className="text-[11px] text-[#888] mt-0.5">
                    {r.total_distance_km} km · {r.region}
                  </p>
                  <div className="mt-2 h-0.5 bg-[#F0F0F0] rounded-full overflow-hidden">
                    <div className="h-full bg-[#F5C842]" style={{ width: `${r.user_completion_percent}%` }} />
                  </div>
                  <p className="text-[10px] text-[#C49A00] mt-1">{r.user_completion_percent}% complete</p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <p className="text-[11px] uppercase tracking-widest text-[#888] mt-8 mb-3">micro exploration</p>
        {mL ? (
          <Skeleton className="h-[180px]" />
        ) : micro ? (
          <div className="bg-white border border-[#E8E8E8] rounded-[12px] p-4">
            <p className="text-[15px] font-medium">
              {micro.new_places_this_month} new places discovered this month
            </p>
            <p className="text-[13px] text-[#888] mt-0.5">in {micro.district_name}</p>
            <div className="my-4 mx-auto w-10 h-0.5 bg-[#F5C842]" />
            <p
              className="text-[12px] text-[#888] italic text-center"
              style={{ fontFamily: "var(--font-fraunces), serif", fontStyle: "italic" }}
            >
              Most riders spend their whole life in a 5 km radius.
              You are already mapping territory beyond that.
            </p>
            {micro.unvisited_places.length > 0 && (
              <div className="mt-4 space-y-2">
                {micro.unvisited_places.slice(0, 3).map((p) => (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-[6px] bg-[#F0F0F0] flex-none">
                      {p.image_url ? <img src={p.image_url} className="w-full h-full object-cover rounded-[6px]" alt="" /> : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate">{p.name}</p>
                      <p className="text-[11px] text-[#888] truncate">{p.area}</p>
                    </div>
                    <span className="text-[#888]">→</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* District map block */}
        {micro && micro.district_id && (
          <div className="mt-8">
            <p className="text-[11px] uppercase tracking-widest text-[#888] mb-3">district map</p>
            <div className="bg-white border border-[#E8E8E8] rounded-[12px] p-4">
              <p className="text-[14px]">
                You've covered <span className="font-medium">{micro.coverage_percent}%</span> of {micro.district_name}
              </p>
              <div className="mt-2 h-1 bg-[#F0F0F0] rounded-full overflow-hidden">
                <div className="h-full bg-[#F5C842]" style={{ width: `${micro.coverage_percent}%` }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
