/**
 * Circular progress ring for territory coverage
 */

export function TerritoryRing() {
  const percentage = 0.6;
  const circumference = 2 * Math.PI * 70; // radius 70
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <svg width="140" height="140" className="mb-4">
        {/* Track */}
        <circle
          cx="70"
          cy="70"
          r="70"
          fill="none"
          stroke="#F0F0F0"
          strokeWidth="8"
        />
        {/* Progress */}
        <circle
          cx="70"
          cy="70"
          r="70"
          fill="none"
          stroke="#F5C842"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transform: "rotate(-90deg)", transformOrigin: "70px 70px" }}
        />
      </svg>

      {/* Center text */}
      <div className="text-center">
        <p className="text-3xl font-bold text-[#0A0A0A]">0.6%</p>
        <p className="text-xs text-[#888888] mt-1">district covered</p>
      </div>

      {/* Motivational text */}
      <p className="text-xs text-[#888888] italic text-center mt-4 max-w-xs">
        cover 4.4% more to unlock District Explorer badge
      </p>
    </div>
  );
}
