"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { AuthGate, ErrorRow, Skeleton, initialsOf } from "@/components/mileo/Primitives";
import {
  disconnectStrava,
  getStravaAuthUrl,
  startStravaSync,
  useStravaStatus,
} from "@/lib/hooks/useStrava";
import { useCoverageScore, useCoverageStats } from "@/lib/hooks/useCoverage";
import { updateProfile, useProfile } from "@/lib/hooks/useProfile";

export default function ProfilePage() {
  return (
    <AuthGate>
      <Profile />
    </AuthGate>
  );
}

function Profile() {
  const { profile, isLoading, error, mutate } = useProfile();
  const { stats } = useCoverageStats();
  const { score } = useCoverageScore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<{ display_name: string; bio: string; home_city: string }>({
    display_name: "",
    bio: "",
    home_city: "",
  });

  useEffect(() => {
    if (profile && !editing) {
      setDraft({
        display_name: profile.displayName ?? "",
        bio: profile.bio ?? "",
        home_city: profile.homeCity ?? "",
      });
    }
  }, [profile, editing]);

  const onSave = async () => {
    await updateProfile(draft);
    setEditing(false);
    void mutate();
  };

  const { status: strava, mutate: mutateStrava } = useStravaStatus(false);
  const stravaConnected = strava && strava.status !== "idle" && strava.status !== "failed";

  const handleStravaConnect = async () => {
    const { url } = await getStravaAuthUrl();
    window.location.href = url;
  };

  const handleSync = async () => {
    await startStravaSync();
    void mutateStrava();
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <Link href="/dashboard">
          <ArrowLeft size={22} className="text-[#0A0A0A]" />
        </Link>
        <span className="font-display text-[18px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          profile
        </span>
        <button onClick={() => setEditing((e) => !e)} aria-label="Edit">
          <Pencil size={18} className="text-[#0A0A0A]" />
        </button>
      </header>

      {error && (
        <div className="p-4">
          <ErrorRow message="Couldn't load profile" />
        </div>
      )}

      {isLoading ? (
        <div className="p-6 space-y-3">
          <Skeleton className="h-[120px]" />
          <Skeleton className="h-[100px]" />
        </div>
      ) : profile ? (
        <>
          <section className="text-center px-6 py-6">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt="" className="w-[72px] h-[72px] rounded-full mx-auto object-cover" />
            ) : (
              <div className="w-[72px] h-[72px] rounded-full bg-[#0A0A0A] text-white mx-auto grid place-items-center">
                <span style={{ fontFamily: "var(--font-fraunces), serif" }} className="text-[28px]">
                  {initialsOf(profile.displayName)}
                </span>
              </div>
            )}

            {editing ? (
              <input
                value={draft.display_name}
                onChange={(e) => setDraft({ ...draft, display_name: e.target.value })}
                className="mt-3 text-center w-full text-[20px] border-b border-[#E0E0E0] py-1 outline-none"
              />
            ) : (
              <h1
                className="mt-3 text-[22px]"
                style={{ fontFamily: "var(--font-fraunces), serif" }}
              >
                {profile.displayName ?? "Rider"}
              </h1>
            )}

            {editing ? (
              <input
                value={draft.home_city}
                onChange={(e) => setDraft({ ...draft, home_city: e.target.value })}
                placeholder="Home city"
                className="mt-1 text-center w-full text-[13px] border-b border-[#E0E0E0] py-1 outline-none text-[#888]"
              />
            ) : (
              <p className="text-[13px] text-[#888] mt-1">{profile.homeCity ?? "—"}</p>
            )}

            {(profile.vehicleTypes ?? []).length > 0 && (
              <div className="flex gap-1.5 justify-center mt-3">
                {profile.vehicleTypes!.map((v) => (
                  <span key={v} className="bg-[#0A0A0A] text-white text-[11px] px-2.5 py-1 rounded-[6px]">
                    {v}
                  </span>
                ))}
              </div>
            )}

            {editing && (
              <div className="mt-3 flex gap-2 justify-center">
                <button onClick={onSave} className="bg-[#0A0A0A] text-white text-[13px] px-4 py-2 rounded-[8px]">
                  Save
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="bg-white text-[#0A0A0A] border border-[#E0E0E0] text-[13px] px-4 py-2 rounded-[8px]"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>

          <section className="flex border-t border-b border-[#F0F0F0] mx-4">
            <Stat n={stats?.total_km ?? 0} l="total km" />
            <div className="w-px bg-[#F0F0F0]" />
            <Stat n={stats?.total_rides ?? 0} l="rides" />
            <div className="w-px bg-[#F0F0F0]" />
            <Stat n={stats?.streak_days ?? 0} l="streak" />
          </section>

          <section className="mx-4 mt-6 bg-[#F5C842] text-[#0A0A0A] rounded-[12px] p-4">
            <p className="text-[12px] font-medium">Coverage Score</p>
            <p
              className="font-display text-[36px] mt-1"
              style={{ fontFamily: "var(--font-fraunces), serif" }}
            >
              {score?.total_score ?? 0}
            </p>
            <p className="text-[12px]">
              Top {score?.percentile_in_state ?? 0}% of riders in your state
            </p>
          </section>

          <section className="mx-4 mt-6">
            <p className="text-[11px] uppercase tracking-widest text-[#888] mb-2">Strava</p>
            <div className="bg-white border border-[#E8E8E8] rounded-[12px] p-4 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-[14px]">
                  {stravaConnected ? `Connected · ${strava?.processed ?? 0} synced` : "Connect Strava to import past rides"}
                </p>
                {stravaConnected && strava?.status === "syncing" && (
                  <p className="text-[12px] text-[#888]">Syncing... {strava.processed}/{strava.total}</p>
                )}
              </div>
              {stravaConnected ? (
                <div className="flex gap-2">
                  <button
                    onClick={handleSync}
                    className="text-[12px] bg-[#0A0A0A] text-white px-3 py-1.5 rounded-[6px]"
                  >
                    Sync
                  </button>
                  <button
                    onClick={() => void disconnectStrava().then(() => mutateStrava())}
                    className="text-[12px] text-[#D94F4F]"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleStravaConnect}
                  className="text-[12px] bg-[#0A0A0A] text-white px-3 py-1.5 rounded-[6px]"
                >
                  Connect
                </button>
              )}
            </div>
          </section>
        </>
      ) : null}

      <BottomNav />
    </div>
  );
}

function Stat({ n, l }: { n: React.ReactNode; l: string }) {
  return (
    <div className="flex-1 text-center py-4">
      <p style={{ fontFamily: "var(--font-fraunces), serif" }} className="text-[18px]">
        {n}
      </p>
      <p className="text-[10px] text-[#888] mt-1">{l}</p>
    </div>
  );
}
