"use client";

import { use } from "react";
import Link from "next/link";
import { ChevronDown, Download, Share2 } from "lucide-react";
import { AuthGate, ErrorRow, Skeleton } from "@/components/mileo/Primitives";
import { ReelArt } from "@/components/mileo/ReelArt";
import { useReel } from "@/lib/hooks/useReels";

interface Props {
  params: Promise<{ id: string }>;
}

export default function ReelDetailPage({ params }: Props) {
  const { id } = use(params);
  return (
    <AuthGate>
      <ReelDetail id={id} />
    </AuthGate>
  );
}

function ReelDetail({ id }: { id: string }) {
  const { reel, isLoading, error } = useReel(id);

  const onShare = async () => {
    if (typeof window !== "undefined" && reel && "share" in navigator) {
      await navigator.share({
        title: reel.title,
        text: reel.route_summary,
        url: window.location.origin + reel.share_url,
      });
    }
  };

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Hero card */}
      <div className="relative h-[56vw] min-h-[280px] bg-[#0A0A0A] overflow-hidden">
        {reel && <ReelArt seed={reel.ride_id} className="absolute inset-0 w-full h-full" />}
        <Link
          href="/reels"
          className="absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center bg-white/20 rounded-full"
          aria-label="Close"
        >
          <ChevronDown size={20} className="text-white" />
        </Link>
        <div className="absolute top-3 left-4 text-white text-[12px]">Mileo</div>

        {isLoading && (
          <div className="absolute inset-0 grid place-items-center">
            <Skeleton className="h-6 w-32 bg-white/30" />
          </div>
        )}

        {reel && (
          <div className="absolute inset-x-0 bottom-6 px-6 text-center">
            <h1
              className="font-display text-[32px] text-white"
              style={{ fontFamily: "var(--font-fraunces), serif" }}
            >
              {reel.title}
            </h1>
            <p className="text-white/80 text-[14px] mt-1">{reel.date_label}</p>

            <div className="mt-5 flex justify-center gap-8">
              <Stat n={reel.stats.km} label="km" />
              <Stat n={reel.stats.days} label="days" />
              <Stat n={reel.stats.districts} label="districts" />
            </div>

            <div className="mt-5 mx-auto w-10 h-0.5 bg-[#F5C842]" />

            {reel.route_summary && (
              <p
                className="italic text-white text-[13px] mt-4"
                style={{ fontFamily: "var(--font-fraunces), serif", fontStyle: "italic" }}
              >
                {reel.route_summary}
              </p>
            )}
          </div>
        )}

        <div className="absolute bottom-3 right-3 flex gap-2">
          <button className="w-9 h-9 rounded-full bg-white/20 grid place-items-center" aria-label="Download">
            <Download size={16} className="text-white" />
          </button>
          <button
            onClick={onShare}
            className="w-9 h-9 rounded-full bg-white/20 grid place-items-center"
            aria-label="Share"
          >
            <Share2 size={16} className="text-white" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4">
          <ErrorRow message="Couldn't load reel" />
        </div>
      )}

      {/* Photo timeline */}
      {reel && reel.photos.length > 0 && (
        <section className="px-4 py-5">
          <p className="text-[14px] text-[#888] font-display mb-3" style={{ fontFamily: "var(--font-fraunces), serif" }}>
            from the ride
          </p>
          <div className="space-y-3">
            {reel.photos.map((p, i) => (
              <div key={i} className="flex gap-3 items-start">
                <p className="text-[11px] text-[#888] w-16 flex-none mt-2">
                  {new Date(p.taken_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
                <img src={p.thumbnail_url} alt="" className="flex-1 rounded-[10px] max-h-[280px] object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Summary card */}
      {reel && (
        <section className="px-4 py-5">
          <div className="bg-white border border-[#E0E0E0] rounded-[12px] p-4">
            <p className="text-[14px] text-[#0A0A0A]">
              {reel.stats.km} km · {reel.stats.days} {reel.stats.days === 1 ? "day" : "days"} · {reel.stats.districts} districts
            </p>
            <button
              onClick={onShare}
              className="w-full mt-4 bg-[#0A0A0A] text-white text-[13px] py-3 rounded-[8px]"
            >
              Share ride card
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <p className="text-white text-[22px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
        {n}
      </p>
      <p className="text-white/70 text-[10px] uppercase tracking-wider mt-0.5">{label}</p>
    </div>
  );
}
