"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

interface BottomSheetProps {
  children: React.ReactNode;
  defaultHeight?: number;
  expandedHeight?: number;
  profileContent?: React.ReactNode;
}

export function BottomSheet({
  children,
  defaultHeight,
  expandedHeight,
  profileContent,
}: BottomSheetProps) {
  const screenHeight = typeof window !== "undefined" ? window.innerHeight : 812;
  const calculatedDefaultHeight = Math.round(screenHeight * 0.3);
  const defaultHeightFinal = defaultHeight || calculatedDefaultHeight;
  const expandedHeightFinal = expandedHeight || screenHeight - 60;

  const [height, setHeight] = useState(defaultHeightFinal);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  const handleDragStart = (clientY: number) => {
    startYRef.current = clientY;
    startHeightRef.current = height;
    setIsDragging(true);
  };

  const handleMouseDown = (e: React.MouseEvent) => handleDragStart(e.clientY);
  const handleTouchStart = (e: React.TouchEvent) => handleDragStart(e.touches[0].clientY);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const diff = startYRef.current - e.clientY;
      const newHeight = Math.max(defaultHeightFinal, startHeightRef.current + diff);
      setHeight(Math.min(newHeight, window.innerHeight - 80));
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      const diff = startYRef.current - e.touches[0].clientY;
      const newHeight = Math.max(defaultHeightFinal, startHeightRef.current + diff);
      setHeight(Math.min(newHeight, window.innerHeight - 80));
    };

    const handleDragEnd = () => {
      if (!isDragging) return;
      setIsDragging(false);
      const midpoint = (expandedHeightFinal + defaultHeightFinal) / 2;
      setHeight(height > midpoint ? expandedHeightFinal : defaultHeightFinal);
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleDragEnd);
      document.addEventListener("touchmove", handleTouchMove, { passive: true });
      document.addEventListener("touchend", handleDragEnd);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleDragEnd);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleDragEnd);
    };
  }, [isDragging, height, defaultHeightFinal, expandedHeightFinal]);

  const isExpanded = height > defaultHeightFinal + 50;

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl border-t border-[#E8E8E8] shadow-xl z-40 flex flex-col"
      style={{
        height: height,
        width: "100vw",
        left: 0,
      }}
      animate={{ height }}
    >
      {/* Drag Handle */}
      <div
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        className="flex justify-center items-center py-3 cursor-grab active:cursor-grabbing bg-gradient-to-b from-gray-50 to-white rounded-t-3xl"
      >
        <div className="w-12 h-1.5 bg-[#D0D0D0] rounded-full" />
      </div>

      {/* Profile section - always visible when collapsed, sticky when expanded */}
      {!isExpanded && profileContent && (
        <div className="px-5 pb-2">
          {profileContent}
        </div>
      )}

      {isExpanded && (
        <div className="sticky top-0 bg-white border-b border-[#F0F0F0] px-5 py-3 z-10">
          {profileContent}
        </div>
      )}

      {/* Content area */}
      <div className="flex-1 overflow-y-auto px-5 pb-24">
        {children}
      </div>
    </motion.div>
  );
}
