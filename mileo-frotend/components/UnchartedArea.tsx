"use client";

interface UnchartedAreaProps {
  district: string;
  distance: string;
  km: number;
  index?: number;
}

export function UnchartedArea({
  district,
  distance,
  km,
}: UnchartedAreaProps) {
  return (
    <div className="rt-card p-4 flex items-center justify-between hover:bg-[#F9F9F9] transition-colors cursor-pointer">
      <div>
        <h4 className="font-semibold text-black text-sm mb-1">{district}</h4>
        <p className="text-xs text-[#999999]">
          {distance} · <span className="text-black font-medium">{km} km</span>
        </p>
      </div>
      <div className="text-sm font-semibold text-[#999999]">→</div>
    </div>
  );
}
