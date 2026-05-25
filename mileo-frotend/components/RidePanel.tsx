"use client";

import { useState } from "react";
import { ChevronUp, Play, Pause } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface RidePanelProps {
  isRiding?: boolean;
}

export function RidePanel({ isRiding = false }: RidePanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {!isRiding ? (
        // Ready to Ride State
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-20 left-0 right-0 px-5 w-full flex justify-center"
        >
          <button className="w-full max-w-md bg-gradient-to-r from-[#F5C842] to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black py-4 rounded-full font-bold text-lg transition-all shadow-lg active:scale-95">
            Start your ride
          </button>

          <p className="text-center text-xs text-[#888888] mt-3 italic">
            "The journey of a thousand miles begins with a single ride"
          </p>
        </motion.div>
      ) : (
        // Riding Now State
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-20 left-0 right-0 px-5 w-full flex justify-center"
        >
          <motion.div
            layout
            className="bg-white border-2 border-[#F5C842] rounded-3xl shadow-lg overflow-hidden w-full max-w-md"
          >
            {/* Collapsed Header */}
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-3 flex-1 text-left">
                <div className="w-10 h-10 bg-[#F5C842] rounded-full flex items-center justify-center">
                  <span className="text-lg scale-pulse">●</span>
                </div>
                <div>
                  <p className="font-bold text-black">Riding now</p>
                  <p className="text-xs text-[#888888]">Saudi Arabia</p>
                </div>
              </div>
              <ChevronUp
                className={`w-5 h-5 text-black transition-transform ${
                  expanded ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Expanded Stats */}
            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-[#E8E8E8] bg-gray-50"
                >
                  <div className="p-4 space-y-3">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-black">11</p>
                        <p className="text-xs text-[#888888] mt-1">km</p>
                      </div>
                      <div className="text-center border-l border-r border-[#E8E8E8]">
                        <p className="text-2xl font-bold text-black">2h</p>
                        <p className="text-xs text-[#888888] mt-1">time</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-black">32</p>
                        <p className="text-xs text-[#888888] mt-1">km/h</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button className="flex-1 flex items-center justify-center gap-2 bg-[#F5C842] hover:bg-yellow-500 text-black py-3 rounded-xl font-semibold transition">
                        <Pause className="w-5 h-5" />
                        Pause
                      </button>
                      <button className="flex-1 bg-black hover:bg-gray-900 text-white py-3 rounded-xl font-semibold transition">
                        End ride
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
