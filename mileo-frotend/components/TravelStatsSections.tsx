/**
 * Additional sections for Travel Stats page
 */

export function MicroExplorationStats() {
  return (
    <div className="bg-white border border-[#E8E8E8] rounded-[16px] p-4">
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-3">
        micro exploration
      </p>
      <p className="text-sm font-medium text-[#0A0A0A] mb-1">
        3 new places discovered this month
      </p>
      <p className="text-xs text-[#888888] mb-4">1 unique district explored</p>

      {/* Divider */}
      <div className="flex justify-center mb-4">
        <div className="w-10 h-0.5 bg-[#F5C842]" />
      </div>

      <p className="text-xs text-[#888888] italic text-center">
        most riders spend their whole life in a 5 km radius. you are already mapping territory beyond that.
      </p>
    </div>
  );
}

export function FurthestAdventure() {
  return (
    <div className="bg-white border border-[#E8E8E8] rounded-[16px] p-4">
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-3">
        furthest adventure
      </p>
      <p className="text-xl font-semibold text-[#0A0A0A] mb-1">Saudi Arabia</p>
      <p className="text-xs text-[#888888] mb-4">2,400 km from Mayiladuthurai</p>

      {/* Arc visual */}
      <svg viewBox="0 0 300 80" className="w-full mb-4" preserveAspectRatio="xMidYMid meet">
        {/* Dashed arc */}
        <path
          d="M 30 60 Q 150 10 270 60"
          fill="none"
          stroke="#0A0A0A"
          strokeWidth="2"
          strokeDasharray="5,5"
        />
        {/* Left dot - home */}
        <circle cx="30" cy="60" r="5" fill="#0A0A0A" />
        {/* Right dot - destination */}
        <circle cx="270" cy="60" r="5" fill="#F5C842" />
        {/* Labels */}
        <text x="30" y="75" textAnchor="middle" fontSize="11" fill="#888888">
          home
        </text>
        <text x="270" y="75" textAnchor="middle" fontSize="11" fill="#888888">
          Saudi Arabia
        </text>
      </svg>

      <p className="text-xs text-[#888888] italic text-center">
        your furthest point yet — the horizon keeps moving
      </p>
    </div>
  );
}

export function TerritoryMap() {
  return (
    <div className="bg-white border border-[#E8E8E8] rounded-[16px] p-4">
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-3">
        where you&apos;ve been
      </p>

      {/* Simple India map SVG */}
      <svg viewBox="0 0 400 500" className="w-full h-44 mb-4" preserveAspectRatio="xMidYMid meet">
        {/* India outline - simplified */}
        <path
          d="M 200 80 L 240 90 L 260 110 L 280 140 L 290 170 L 280 200 L 270 220 L 250 230 L 230 240 L 210 245 L 190 240 L 170 235 L 160 215 L 155 190 L 150 160 L 155 130 L 170 110 L 190 95 Z"
          fill="none"
          stroke="#0A0A0A"
          strokeWidth="1.5"
        />
        {/* Tamil Nadu highlight - light yellow */}
        <ellipse cx="220" cy="220" rx="35" ry="40" fill="#FFF8DC" opacity="0.8" />
        {/* Mayiladuthurai dot */}
        <circle cx="220" cy="215" r="4" fill="#0A0A0A" />
      </svg>

      {/* Territory info */}
      <div className="space-y-2 border-t border-[#F0F0F0] pt-3">
        <div className="flex justify-between text-xs">
          <span className="text-[#0A0A0A] font-medium">India</span>
          <span className="text-[#888888]">1 district · 0.6% of district</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-[#0A0A0A] font-medium">Tamil Nadu</span>
          <span className="text-[#888888]">1 district visited</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-[#0A0A0A] font-medium">Mayiladuthurai</span>
          <span className="text-[#888888]">11 km ridden</span>
        </div>
      </div>
    </div>
  );
}
