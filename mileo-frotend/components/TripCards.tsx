"use client";

import Image from "next/image";
import { tripsData } from "@/lib/data";

export function TripCards() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "live":
        return (
          <div className="rt-pill bg-black text-white text-xs font-semibold">
            LIVE
          </div>
        );
      case "planned":
        return (
          <div className="rt-pill bg-[#F0F0F0] text-[#666666] text-xs font-semibold">
            PLANNED
          </div>
        );
      case "completed":
        return (
          <div className="rt-pill bg-[#E8E8E8] text-[#666666] text-xs font-semibold">
            COMPLETED
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4 mb-6">
      <p className="section-label mb-4">your trips</p>

      {tripsData.map((trip) => (
        <div
          key={trip.id}
          className="rt-card overflow-hidden"
        >
          {/* Image Container */}
          <div className="relative w-full h-[140px] bg-gray-100 overflow-hidden">
            <Image
              src={trip.image}
              alt={trip.name}
              fill
              className="object-cover"
              sizes="(max-width: 375px) 100vw, 375px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

            {/* Status Badge */}
            <div className="absolute top-3 left-3">
              {getStatusBadge(trip.status)}
            </div>
          </div>

          {/* Trip Info */}
          <div className="p-4">
            <h3 className="font-semibold text-black text-base mb-2">
              {trip.name}
            </h3>
            <p className="text-xs text-[#999999] mb-3">{trip.date}</p>
            <p className="text-xs text-[#999999]">
              <span className="text-black font-semibold">{trip.days}</span> days · <span className="text-black font-semibold">{trip.km} km</span>
            </p>
          </div>
        </div>
      ))}

      <div className="text-center pt-2">
        <p className="text-xs text-[#888888] hover:text-black transition cursor-pointer font-medium">
          see all trips
        </p>
      </div>
    </div>
  );
}
