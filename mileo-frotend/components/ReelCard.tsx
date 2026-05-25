"use client";

import { Share2 } from "lucide-react";

interface ReelCardProps {
  id: string;
  name: string;
  status: "live" | "completed" | "planned";
  date: string;
  km: number;
  country: number;
  places: number;
  onPlay: (id: string) => void;
  onViewJourney?: (id: string) => void;
}

export function ReelCard({
  id,
  name,
  status,
  date,
  km,
  country,
  places,
  onPlay,
  onViewJourney,
}: ReelCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case "live":
        return "bg-[#F5C842] text-black";
      case "completed":
        return "bg-black text-white";
      case "planned":
        return "bg-[#F0F0F0] text-[#666666]";
      default:
        return "bg-white text-black";
    }
  };

  return (
    <div className="rt-card overflow-hidden border border-[#E8E8E8] rounded-3xl hover:shadow-md transition-shadow">
      {/* Visual Header with Abstract SVG */}
      <div className="relative w-full h-44 bg-white overflow-hidden">
        <svg
          viewBox="0 0 400 200"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient
              id={`grad-${id}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#E8DCC8" />
              <stop offset="50%" stopColor="#C4B9A8" />
              <stop offset="100%" stopColor="#9E9590" />
            </linearGradient>
          </defs>

          {/* Background */}
          <rect width="400" height="200" fill="url(#grad-1)" />

          {/* Geometric shapes */}
          <circle cx="80" cy="60" r="50" fill="#C4B9A8" opacity="0.6" />
          <circle cx="320" cy="140" r="60" fill="#9E9590" opacity="0.5" />
          <path d="M0 150 Q100 50 200 120 T400 100" fill="#E8DCC8" opacity="0.4" />

          {/* Yellow accent */}
          <rect x="350" y="30" width="30" height="30" fill="#F5C842" rx="4" />
        </svg>

        {/* Status Pill - Top Left */}
        <div className="absolute top-3 left-3">
          <div
            className={`rt-pill text-xs font-semibold capitalize ${getStatusColor()}`}
          >
            {status === "live" ? "NOW TRAVELLING" : status}
          </div>
        </div>

        {/* Share Icon - Top Right */}
        <button className="absolute top-3 right-3 w-7 h-7 bg-white rounded-full flex items-center justify-center hover:bg-gray-50">
          <Share2 className="w-4 h-4 text-black" />
        </button>

        {/* Play Button - Bottom Right */}
        <button
          onClick={() => onPlay(id)}
          className="absolute bottom-4 right-4 w-12 h-12 bg-black rounded-full flex items-center justify-center hover:bg-[#1a1a1a] active:scale-95 transition-all shadow-lg"
        >
          <div className="w-0 h-0 border-l-4 border-l-white border-t-3 border-t-transparent border-b-3 border-b-transparent ml-1" />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5">
        <h3 className="font-semibold text-black text-base mb-1.5">{name}</h3>
        <p className="text-xs text-[#888888] mb-4 font-medium">{date}</p>

        {/* Stats Row */}
        <div className="flex items-center justify-between text-center mb-5 px-1">
          <div>
            <p className="text-sm font-bold text-black">{km}</p>
            <p className="text-[10px] text-[#999999] mt-0.5 font-medium">km</p>
          </div>
          <div className="w-px h-9 bg-[#E8E8E8]" />
          <div>
            <p className="text-sm font-bold text-black">{country}</p>
            <p className="text-[10px] text-[#999999] mt-0.5 font-medium">country</p>
          </div>
          <div className="w-px h-9 bg-[#E8E8E8]" />
          <div>
            <p className="text-sm font-bold text-black">{places}</p>
            <p className="text-[10px] text-[#999999] mt-0.5 font-medium">places</p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-[#E8E8E8]">
          <button 
            onClick={() => onViewJourney?.(id)}
            className="text-xs text-black font-semibold hover:opacity-60 transition"
          >
            view journey →
          </button>
          <button className="p-2 hover:opacity-60 transition">
            <Share2 className="w-4 h-4 text-[#999999]" />
          </button>
        </div>
      </div>
    </div>
  );
}
