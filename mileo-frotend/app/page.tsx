"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function RootRedirect() {
  const router = useRouter();
  const { session, loading } = useAuth();
  useEffect(() => {
    if (loading) return;
    router.replace(session ? "/dashboard" : "/login");
  }, [loading, session, router]);
  return (
    <div className="fixed inset-0 bg-white grid place-items-center">
      <div className="w-6 h-6 rounded-full border-2 border-[#E0E0E0] border-t-[#0A0A0A] animate-spin" />
    </div>
  );
}
