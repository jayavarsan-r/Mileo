"use client";

import { CoastalWaveSVG, HistoricGeometricSVG, OffbeatCirclesSVG, LakesOvalsSVG, TempleRadialSVG } from "./SVGIllustrations";

const microPlaces = [
  {
    id: 1,
    name: "Mayiladuthurai Old Market",
    distance: "0.8 km",
    category: "market",
    svg: "historic",
  },
  {
    id: 2,
    name: "Sattanur Riverside",
    distance: "1.2 km",
    category: "offbeat",
    svg: "waves",
  },
  {
    id: 3,
    name: "Komal Amman Temple",
    distance: "2.1 km",
    category: "temple",
    svg: "temple",
  },
  {
    id: 4,
    name: "Railway Museum",
    distance: "0.5 km",
    category: "historic",
    svg: "geometric",
  },
  {
    id: 5,
    name: "Cauvery Canal Walk",
    distance: "1.8 km",
    category: "offbeat",
    svg: "ovals",
  },
];

function SVGRenderer({ type }: { type: string }) {
  switch (type) {
    case "waves":
      return <CoastalWaveSVG />;
    case "historic":
      return <HistoricGeometricSVG />;
    case "offbeat":
      return <OffbeatCirclesSVG />;
    case "temple":
      return <TempleRadialSVG />;
    case "geometric":
      return <CoastalWaveSVG />;
    case "ovals":
      return <LakesOvalsSVG />;
    default:
      return <CoastalWaveSVG />;
  }
}

export function MicroExploration() {
  return (
    <div className="mb-8">
      {/* Labels */}
      <p className="text-xs font-semibold text-[#AAAAAA] uppercase tracking-widest mb-1">
        my city
      </p>
      <p className="text-xs text-[#888888] mb-4">
        places you haven&apos;t seen in your own backyard
      </p>

      {/* Horizontal scroll row */}
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-5 px-5">
        {microPlaces.map((place) => (
          <div
            key={place.id}
            className="flex-shrink-0 w-[130px] h-[170px] bg-white border border-[#E8E8E8] rounded-[14px] overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
          >
            {/* SVG Image (55% of height) */}
            <div className="h-[55%] overflow-hidden">
              <SVGRenderer type={place.svg} />
            </div>

            {/* Info section (45% of height) */}
            <div className="h-[45%] bg-white p-2.5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#0A0A0A] line-clamp-2">
                  {place.name}
                </p>
                <p className="text-xs text-[#C49A00] font-medium mt-0.5">
                  {place.distance} away
                </p>
              </div>
              <div className="bg-[#F5F5F5] rounded-full px-2 py-1 inline-flex">
                <span className="text-[9px] text-[#888888] font-medium capitalize">
                  {place.category}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
