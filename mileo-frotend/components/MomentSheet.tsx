"use client";

import { Camera, MessageSquare, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface MomentSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MomentSheet({ isOpen, onClose }: MomentSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-40"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 w-full"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#E8E8E8]">
              <h3 className="font-bold text-black text-lg">Add moment</h3>
              <button
                onClick={onClose}
                className="hover:bg-gray-100 p-1 rounded-lg transition"
              >
                <X className="w-6 h-6 text-black" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-3">
              <button className="w-full flex items-center gap-4 p-4 rounded-2xl bg-[#F5F5F5] hover:bg-[#E8E8E8] transition border border-[#E8E8E8]">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F5C842] to-orange-400 flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-semibold text-black text-sm">Add photo</p>
                  <p className="text-xs text-[#888888]">Capture your ride moment</p>
                </div>
              </button>

              <button className="w-full flex items-center gap-4 p-4 rounded-2xl bg-[#F5F5F5] hover:bg-[#E8E8E8] transition border border-[#E8E8E8]">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-500 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-semibold text-black text-sm">Add note</p>
                  <p className="text-xs text-[#888888]">Write about this location</p>
                </div>
              </button>
            </div>

            {/* Bottom padding */}
            <div className="h-6" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
