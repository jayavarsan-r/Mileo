"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthGate } from "@/components/mileo/Primitives";
import { signOut } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";
import { useProfile } from "@/lib/hooks/useProfile";
import {
  disconnectStrava,
  getStravaAuthUrl,
  useStravaStatus,
} from "@/lib/hooks/useStrava";

export default function SettingsPage() {
  return (
    <AuthGate>
      <Settings />
    </AuthGate>
  );
}

const PRIVACY_KEY = "mileo.settings.privacy";
const TRACKING_KEY = "mileo.settings.tracking";

interface Tracking {
  autoTrack: boolean;
  minKm: 0.5 | 1 | 2 | 5;
  batteryMode: "Standard" | "Saver";
}

interface Privacy {
  visibility: "Only me" | "Followers" | "Anyone";
  hideHomeArea: boolean;
}

function loadLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Settings() {
  const router = useRouter();
  const { profile } = useProfile();
  const { status: strava, mutate: mutateStrava } = useStravaStatus(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const [tracking, setTracking] = useState<Tracking>(() =>
    loadLocal(TRACKING_KEY, { autoTrack: true, minKm: 1, batteryMode: "Standard" }),
  );
  const [privacy, setPrivacy] = useState<Privacy>(() =>
    loadLocal(PRIVACY_KEY, { visibility: "Only me", hideHomeArea: false }),
  );

  useEffect(() => {
    window.localStorage.setItem(TRACKING_KEY, JSON.stringify(tracking));
  }, [tracking]);
  useEffect(() => {
    window.localStorage.setItem(PRIVACY_KEY, JSON.stringify(privacy));
  }, [privacy]);

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  const stravaConnected = strava && strava.status !== "idle" && strava.status !== "failed";

  const onConnectStrava = async () => {
    const { url } = await getStravaAuthUrl();
    window.location.href = url;
  };

  const onImportGpx = async (files: FileList | null) => {
    if (!files?.length) return;
    setImporting(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token ?? "";
      const form = new FormData();
      for (const f of Array.from(files)) form.append("files", f);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/v1/import/gpx`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        },
      );
      const json = await res.json();
      alert(`Imported ${json?.data?.imported ?? 0} ride(s)`);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-12">
      <header className="sticky top-0 z-30 bg-white border-b border-[#E8E8E8] px-4 h-[52px] flex items-center justify-between">
        <Link href="/dashboard">
          <ArrowLeft size={22} className="text-[#0A0A0A]" />
        </Link>
        <span className="font-display text-[18px]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          settings
        </span>
        <span className="w-6" />
      </header>

      <div className="p-4 space-y-7">
        <Section label="TRACKING">
          <Row label="Auto-track">
            <Toggle
              on={tracking.autoTrack}
              onChange={(v) => setTracking({ ...tracking, autoTrack: v })}
            />
          </Row>
          <Row label="Minimum ride distance">
            <Pills
              value={String(tracking.minKm)}
              options={["0.5", "1", "2", "5"]}
              onChange={(v) => setTracking({ ...tracking, minKm: Number(v) as 0.5 | 1 | 2 | 5 })}
              suffix=" km"
            />
          </Row>
          <Row label="Battery mode">
            <Pills
              value={tracking.batteryMode}
              options={["Standard", "Saver"]}
              onChange={(v) => setTracking({ ...tracking, batteryMode: v as "Standard" | "Saver" })}
            />
          </Row>
        </Section>

        <Section label="PRIVACY">
          <Row label="Who sees my rides">
            <Pills
              value={privacy.visibility}
              options={["Only me", "Followers", "Anyone"]}
              onChange={(v) => setPrivacy({ ...privacy, visibility: v as Privacy["visibility"] })}
            />
          </Row>
          <Row label="Hide home area">
            <Toggle
              on={privacy.hideHomeArea}
              onChange={(v) => setPrivacy({ ...privacy, hideHomeArea: v })}
            />
          </Row>
        </Section>

        <Section label="INTEGRATIONS">
          <Row label="Strava">
            {stravaConnected ? (
              <button
                onClick={() => void disconnectStrava().then(() => mutateStrava())}
                className="text-[12px] text-[#D94F4F]"
              >
                Disconnect
              </button>
            ) : (
              <button
                onClick={onConnectStrava}
                className="text-[12px] bg-[#0A0A0A] text-white px-3 py-1.5 rounded-[6px]"
              >
                Connect
              </button>
            )}
          </Row>
          <Row label="Import GPX">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={importing}
              className="text-[12px] bg-[#0A0A0A] text-white px-3 py-1.5 rounded-[6px] disabled:opacity-50"
            >
              {importing ? "Importing..." : "Choose files"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".gpx"
              multiple
              hidden
              onChange={(e) => onImportGpx(e.target.files)}
            />
          </Row>
        </Section>

        <Section label="ACCOUNT">
          <Row label="Email">
            <span className="text-[13px] text-[#888]">{profile?.email ?? "—"}</span>
          </Row>
          <Row label="Subscription">
            <span className="text-[13px] text-[#888]">Free</span>
          </Row>
          <button onClick={handleSignOut} className="text-[13px] text-[#D94F4F] mt-2">
            Sign out
          </button>
        </Section>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <p
        className="text-[11px] uppercase tracking-widest text-[#888] mb-3"
        style={{ fontFamily: "var(--font-fraunces), serif" }}
      >
        {label}
      </p>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-[#F5F5F5]">
      <span className="text-[14px]">{label}</span>
      <div>{children}</div>
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`w-10 h-6 rounded-full p-0.5 transition-colors ${
        on ? "bg-[#F5C842]" : "bg-[#E0E0E0]"
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full bg-white transition-transform ${
          on ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function Pills({
  value,
  options,
  onChange,
  suffix = "",
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  suffix?: string;
}) {
  return (
    <div className="flex gap-1">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`text-[11px] px-2 py-1 rounded-[6px] border ${
            value === o
              ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
              : "bg-white text-[#0A0A0A] border-[#E0E0E0]"
          }`}
        >
          {o}{suffix}
        </button>
      ))}
    </div>
  );
}
