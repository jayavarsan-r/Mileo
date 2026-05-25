/**
 * Territory Progress Card for Explore page
 * Shows district coverage with motivational context
 */

export function TerritoryProgressCard() {
  return (
    <div className="bg-white border border-[#E8E8E8] rounded-[16px] p-4 mb-6">
      {/* Top row: Label and percentage */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest">
          your territory progress
        </span>
        <span className="text-lg font-bold text-[#0A0A0A]">0.6%</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-[#F0F0F0] rounded-sm mb-3 overflow-hidden">
        <div
          className="h-full bg-[#F5C842] rounded-sm"
          style={{ width: "0.6%" }}
        />
      </div>

      {/* Info columns */}
      <div className="grid grid-cols-2 gap-2 mb-4 pb-4 border-b border-[#F0F0F0]">
        <p className="text-xs text-[#888888]">Mayiladuthurai district</p>
        <p className="text-xs text-[#888888] text-right">5% to unlock explorer badge</p>
      </div>

      {/* Stat pills */}
      <div className="flex gap-2 flex-wrap">
        <div className="bg-white border border-[#E8E8E8] rounded-full px-3 py-1 text-xs text-[#0A0A0A] font-medium">
          1 district
        </div>
        <div className="bg-white border border-[#E8E8E8] rounded-full px-3 py-1 text-xs text-[#0A0A0A] font-medium">
          3 new places
        </div>
        <div className="bg-white border border-[#E8E8E8] rounded-full px-3 py-1 text-xs text-[#0A0A0A] font-medium">
          11 km total
        </div>
      </div>
    </div>
  );
}
