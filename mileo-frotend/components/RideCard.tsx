"use client";

interface RideCardProps {
  name: string;
  distance: string;
  difficulty: string;
  season: string;
  index?: number;
}

export function RideCard({
  name,
  distance,
  difficulty,
  season,
  index = 0,
}: RideCardProps) {
  return (
    <div className="rt-card p-4 hover:bg-[#F9F9F9] transition-colors cursor-pointer">
      <h3 className="font-semibold text-black text-sm mb-3">{name}</h3>

      <div className="space-y-2 text-xs">
        <p className="text-[#999999]">
          <span className="text-black font-medium">{distance}</span>
        </p>

        <p className="text-[#999999]">
          Difficulty: <span className="text-black font-medium">{difficulty}</span>
        </p>

        <p className="text-[#999999]">
          Best: <span className="text-black font-medium">{season}</span>
        </p>
      </div>
    </div>
  );
}
