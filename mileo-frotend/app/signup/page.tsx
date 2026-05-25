"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { VisualPanel, MobileVisualBanner } from "@/components/auth/VisualPanel";
import { SignupStepper } from "@/components/auth/SignupStepper";
import { useAuth } from "@/lib/auth";

export default function SignupPage() {
  const router = useRouter();
  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading && session) router.replace("/dashboard");
  }, [loading, session, router]);

  if (loading || session) {
    return (
      <div className="fixed inset-0 bg-white grid place-items-center">
        <div className="w-6 h-6 rounded-full border-2 border-[#E0E0E0] border-t-[#0A0A0A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      <VisualPanel />
      <MobileVisualBanner />
      <div className="flex-1 flex items-start md:items-center justify-center p-6 md:p-10">
        <SignupStepper />
      </div>
    </div>
  );
}
