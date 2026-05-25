"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Share2 } from "lucide-react";
import { AuthGate, EmptyState, ErrorRow, Skeleton } from "@/components/mileo/Primitives";
import { deleteRide, useRide } from "@/lib/hooks/useRides";
import { generateReel } from "@/lib/hooks/useReels";

const MAPBOX_TOKEN =
  process.env.NEXT_PUBLIC_MAPBOX_TOKEN ||
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ||
  "";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function RideDetailPage({ params }: PageProps) {
  const { id } = use(params);
  return (
    <AuthGate>
      <RideDetail id={id} />
    </AuthGate>
  );
}

function RideDetail({ id }: { id: string }) {
  const router = useRouter();
  const { ride, isLoading, error } = useRide(id);
  const [generating, setGenerating] = useState(false);

  const onShare = async () => {
    if (typeof window !== "undefined" && "share" in navigator) {
      await navigator.share({ title: "My Mileo ride", url: window.location.href });
    }
  };

  const onDelete = async () => {
    if (!confirm("Delete this ride? This cannot be undone.")) return;
    await deleteRide(id);
    router.push("/dashboard");
  };

  const onGenerateReel = async () => {
    setGenerating(true);
    try {
      const r = await generateReel(id);
      router.push(`/reels/${r.reel_id}`);
    } finally {
      setGenerating(false);
    }
  };

  const r = ride?.ride;
  const distanceKm = r ? Math.round((Number(r.distance_meters) / 1000) * 10) / 10 : 0;
  const newRoadsKm = r ? Math.round((Number(r.new_road_meters) / 1000) * 10) / 10 : 0;
  const duration = r ? formatDuration(r.duration_seconds) : "—";

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <Link href="/dashboard" aria-label="Back">
          <ArrowLeft size={22} className="text-[#0A0A0A]" />
        </Link>
        <span className="font-display text-[16px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          Ride
        </span>
        <button onClick={onShare} aria-label="Share">
          <Share2 size={20} className="text-[#0A0A0A]" />
        </button>
      </header>

      {isLoading && (
        <div className="p-4 space-y-3">
          <Skeleton className="h-[200px]" />
          <Skeleton className="h-[72px]" />
          <Skeleton className="h-[100px]" />
        </div>
      )}
      {error && (
        <div className="p-4">
          <ErrorRow message="Couldn't load ride" />
        </div>
      )}

      {ride && r && (
        <>
          {/* Hero map (static image) */}
          <div className="h-[200px] bg-[#0A0A0A] relative overflow-hidden">
            {MAPBOX_TOKEN && r.track_simplified_geojson ? (
              <img
                src={staticMapUrl(r.track_simplified_geojson)}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full grid place-items-center text-[#888] text-[12px]">
                No track preview
              </div>
            )}
            <div className="absolute bottom-3 left-3 bg-white text-[#0A0A0A] px-3 py-1.5 rounded-[8px] font-display text-[14px]">
              Ride on {new Date(r.started_at).toLocaleDateString("en-IN", { month: "long", day: "numeric" })}
            </div>
          </div>

          {/* Stats strip */}
          <div className="flex overflow-x-auto gap-4 px-4 py-4 border-b border-[#F0F0F0]">
            <StatBlock big yellow value={distanceKm} label="km" />
            <StatBlock value={duration} label="duration" />
            <StatBlock value={Number(r.max_speed_kmh ?? 0).toFixed(0)} label="max km/h" />
            <StatBlock value={Number(r.elevation_gain_m ?? 0).toFixed(0)} label="elev m" />
          </div>

          {/* Territories claimed */}
          {(ride.claimedDistricts.length > 0 || ride.claimedStates.length > 0) && (
            <Section label="what you claimed">
              <div className="flex flex-wrap gap-2">
                {ride.claimedDistricts.map((c, i) => (
                  <span
                    key={`d-${i}`}
                    className="bg-[#F5C842] text-[#0A0A0A] text-[13px] font-display px-3 py-1 rounded-[6px]"
                    style={{ fontFamily: "var(--font-fraunces), serif" }}
                  >
                    {c.district.name} District
                  </span>
                ))}
                {ride.claimedStates.map((c, i) => (
                  <span
                    key={`s-${i}`}
                    className="bg-[#F5C842] text-[#0A0A0A] text-[13px] font-display px-3 py-1 rounded-[6px]"
                    style={{ fontFamily: "var(--font-fraunces), serif" }}
                  >
                    {c.state.name}
                  </span>
                ))}
              </div>
            </Section>
          )}

          {/* New roads */}
          {newRoadsKm > 0 && (
            <Section label="new roads">
              <p className="text-[14px]">{newRoadsKm} km of new roads ridden</p>
              <div className="mt-2 h-1 bg-[#F0F0F0] rounded-full overflow-hidden">
                <div className="h-full bg-[#F5C842]" style={{ width: `${Math.min(100, (newRoadsKm / distanceKm) * 100)}%` }} />
              </div>
            </Section>
          )}

          {/* Photos */}
          <Section label="photos">
            {ride.photos.length === 0 ? (
              <EmptyState text="Add photos from this ride to pin them on your route." />
            ) : (
              <div className="flex gap-1.5 overflow-x-auto pb-2">
                {ride.photos.map((p) => (
                  <img
                    key={p.id}
                    src={p.thumbPath ?? p.storagePath}
                    alt=""
                    className="w-20 h-20 rounded-[6px] object-cover flex-none"
                  />
                ))}
              </div>
            )}
          </Section>

          {/* Weather */}
          {r.weather && (
            <Section label="weather">
              <p className="text-[12px] text-[#888]">
                {r.weather.temp_c}°C · {r.weather.condition} · {r.weather.wind_kmh} km/h wind
              </p>
            </Section>
          )}

          {/* Ride card */}
          <Section label="ride card">
            <button
              onClick={onGenerateReel}
              disabled={generating}
              className="bg-[#0A0A0A] text-white text-[13px] py-2.5 px-4 rounded-[8px] disabled:opacity-50"
            >
              {generating ? "Generating..." : "Generate ride reel"}
            </button>
          </Section>

          <div className="px-4 mt-8">
            <button onClick={onDelete} className="text-[12px] text-[#D94F4F] underline">
              Delete ride
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-5 border-b border-[#F0F0F0]">
      <p className="text-[11px] uppercase tracking-widest text-[#888] mb-2">{label}</p>
      {children}
    </div>
  );
}

function StatBlock({
  value,
  label,
  big = false,
  yellow = false,
}: {
  value: React.ReactNode;
  label: string;
  big?: boolean;
  yellow?: boolean;
}) {
  return (
    <div className="flex-none text-center min-w-[72px]">
      <p
        className={`font-display ${big ? "text-[20px]" : "text-[16px]"} ${yellow ? "text-[#F5C842]" : "text-[#0A0A0A]"}`}
        style={{ fontFamily: "var(--font-fraunces), serif" }}
      >
        {value}
      </p>
      <p className="text-[10px] text-[#888] uppercase tracking-wide mt-1">{label}</p>
    </div>
  );
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function staticMapUrl(geojson: GeoJSON.LineString): string {
  const encoded = encodeURIComponent(JSON.stringify({
    type: "Feature",
    properties: { stroke: "#F5C842", "stroke-width": 4 },
    geometry: geojson,
  }));
  return `https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/geojson(${encoded})/auto/800x400@2x?access_token=${MAPBOX_TOKEN}`;
}
