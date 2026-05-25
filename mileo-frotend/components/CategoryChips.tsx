"use client";

import { useState } from "react";

const categories = [
  { id: "scenic", label: "Scenic", emoji: "🏔️" },
  { id: "easy", label: "Easy", emoji: "🚴" },
  { id: "challenging", label: "Challenging", emoji: "⛰️" },
  { id: "coastal", label: "Coastal", emoji: "🌊" },
  { id: "temples", label: "Temples", emoji: "🏛️" },
  { id: "food", label: "Food Stops", emoji: "🍜" },
];

export function CategoryChips() {
  const [selected, setSelected] = useState<string | null>("scenic");

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => setSelected(cat.id)}
          className={`rt-pill flex items-center gap-2 whitespace-nowrap transition-all ${
            selected === cat.id
              ? "bg-black text-white border-black"
              : "bg-white text-black border border-[#E8E8E8] hover:bg-[#F5F5F5]"
          }`}
        >
          <span>{cat.emoji}</span>
          <span className="text-sm font-medium">{cat.label}</span>
        </button>
      ))}
    </div>
  );
}
