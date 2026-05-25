/**
 * Badges with trophy room feel
 * Earned and locked badges with unlock hints
 */

import { MapPin, Plane, Trophy, Map, Star, Globe } from "lucide-react";

const earnedBadges = [
  {
    id: 1,
    icon: MapPin,
    name: "First Ride",
    condition: "logged your first trip",
  },
  {
    id: 2,
    icon: Plane,
    name: "Traveller",
    condition: "visited another country",
  },
];

const lockedBadges = [
  {
    id: 3,
    icon: Trophy,
    name: "Century Rider",
    hint: "ride 89 km more",
  },
  {
    id: 4,
    icon: Map,
    name: "District Explorer",
    hint: "cover 5% of district",
  },
  {
    id: 5,
    icon: Star,
    name: "Week Warrior",
    hint: "ride 3 more days in a row",
  },
  {
    id: 6,
    icon: Globe,
    name: "World Rider",
    hint: "visit 2 more countries",
  },
];

export function BadgesSection() {
  return (
    <div>
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-4">
        badges
      </p>

      {/* Earned Badges */}
      <div className="space-y-2 mb-6">
        {earnedBadges.map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.id}
              className="bg-white border border-[#E8E8E8] rounded-[14px] p-4 flex items-center gap-3"
            >
              {/* Icon Circle */}
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#F5C842] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#0A0A0A]" />
              </div>

              {/* Content */}
              <div className="flex-1">
                <p className="text-sm font-medium text-[#0A0A0A]">{badge.name}</p>
                <p className="text-xs text-[#888888]">{badge.condition}</p>
              </div>

              {/* Earned pill */}
              <div className="flex-shrink-0 bg-[#0A0A0A] text-white px-2.5 py-1 rounded-full">
                <span className="text-[9px] font-medium">earned</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Locked Badges */}
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-3 mt-6">
        locked
      </p>
      <p className="text-xs text-[#888888] mb-3 italic">keep riding to unlock</p>
      <div className="space-y-2">
        {lockedBadges.map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.id}
              className="bg-white border border-[#E8E8E8] rounded-[14px] p-4 flex items-center gap-3 opacity-60"
            >
              {/* Icon Circle - grey */}
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#CCCCCC]" />
              </div>

              {/* Content */}
              <div className="flex-1">
                <p className="text-sm font-medium text-[#0A0A0A]">{badge.name}</p>
                <p className="text-xs text-[#888888]">locked</p>
              </div>

              {/* Hint in yellow */}
              <p className="text-xs text-[#C49A00] font-medium text-right flex-shrink-0">
                {badge.hint}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
