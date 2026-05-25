"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Play, User } from "lucide-react";

const NAV = [
  { id: "home", label: "home", icon: Home, href: "/dashboard", match: ["/dashboard", "/"] },
  { id: "explore", label: "explore", icon: Compass, href: "/explore", match: ["/explore"] },
  { id: "reels", label: "reels", icon: Play, href: "/reels", match: ["/reels"] },
  { id: "profile", label: "profile", icon: User, href: "/profile", match: ["/profile"] },
];

export function BottomNav() {
  const pathname = usePathname() ?? "/";
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E8E8E8] z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex justify-around items-center pt-2 pb-2 max-w-md mx-auto">
        {NAV.map((item) => {
          const isActive = item.match.some(
            (m) => pathname === m || (m !== "/" && pathname.startsWith(m + "/")),
          );
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 py-2"
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2 : 1.5}
                className={isActive ? "text-[#0A0A0A]" : "text-[#AAAAAA]"}
              />
              {isActive && (
                <span className="mt-1 w-1 h-1 rounded-full bg-[#F5C842]" />
              )}
              {!isActive && <span className="mt-1 w-1 h-1" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
