"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
  placeholder?: string;
  onClear?: () => void;
}

export function SearchBar({
  placeholder = "Find your next ride...",
  onClear,
}: SearchBarProps) {
  const [value, setValue] = useState("");

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#888888]" />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full pl-10 pr-10 py-3 bg-[#F5F5F5] border border-[#E8E8E8] rounded-full text-sm placeholder-[#888888] focus:outline-none focus:border-[#F5C842]"
      />
      {value && (
        <button
          onClick={() => {
            setValue("");
            onClear?.();
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2"
        >
          <X className="w-5 h-5 text-[#888888]" />
        </button>
      )}
    </div>
  );
}
