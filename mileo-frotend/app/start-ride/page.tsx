"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, MapPin, Settings, Upload, Camera } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { RidePanel } from "@/components/RidePanel";

export default function StartRidePage() {
  const [isRiding, setIsRiding] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-white w-full overflow-hidden flex flex-col">
      {/* Background - Enhanced with gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F5F5F5] via-white to-[#F0F0F0] z-0" />
      
      {/* Animated decorative SVG background */}
      <svg
        viewBox="0 0 400 800"
        className="absolute inset-0 w-full h-full z-0 opacity-15"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="map-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5C842" />
            <stop offset="100%" stopColor="#E8DCC8" />
          </linearGradient>
        </defs>
        <rect width="400" height="800" fill="url(#map-grad)" opacity="0.1" />
        <circle cx="100" cy="150" r="60" fill="#F5C842" opacity="0.08" />
        <circle cx="300" cy="600" r="80" fill="#E8DCC8" opacity="0.08" />
        <path d="M0 400 Q100 200 200 400 T400 400" fill="#F5C842" opacity="0.05" />
      </svg>

      {/* Header - Floating */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-4 z-40">
        <Link href="/">
          <ChevronDown className="w-6 h-6 text-black hover:opacity-60 transition" />
        </Link>
        <h1 className="text-lg font-semibold text-black">Map</h1>
        <button className="hover:opacity-60 transition">
          <Settings className="w-6 h-6 text-black" />
        </button>
      </div>

      {/* Search & Upload Section - Floating */}
      <div className="absolute top-16 left-0 right-0 px-5 z-30 space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search location"
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E8E8E8] rounded-full text-sm placeholder-[#999999] focus:outline-none focus:border-[#F5C842] shadow-sm"
          />
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
        </div>

        {/* Upload Image Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white border-2 border-[#F5C842] rounded-full text-sm font-semibold text-black hover:bg-[#F5C842]/5 transition"
        >
          <Upload className="w-4 h-4" />
          Add photo
        </button>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />

        {/* Image Preview */}
        {imagePreview && (
          <div className="relative w-full h-32 bg-white rounded-2xl overflow-hidden border-2 border-[#F5C842]">
            <img
              src={imagePreview}
              alt="Route photo"
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => setImagePreview(null)}
              className="absolute top-2 right-2 w-6 h-6 bg-black rounded-full flex items-center justify-center text-white text-xs hover:opacity-80"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Current Location Marker */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="w-5 h-5 bg-[#F5C842] rounded-full animate-pulse shadow-lg" />
        <div className="absolute inset-0 w-5 h-5 bg-[#F5C842] rounded-full opacity-20 scale-150 animate-pulse"></div>
      </div>



      {/* Ride Panel */}
      <RidePanel isRiding={isRiding} />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
