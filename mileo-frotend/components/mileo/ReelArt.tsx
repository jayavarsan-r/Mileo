"use client";

/**
 * Deterministic abstract SVG built from a string seed. Layered earth-tone
 * shapes with a single yellow accent. No gradients beyond a flat fill set.
 */
function hashSeed(seed: string): number {
  let h = 5381;
  for (let i = 0; i < seed.length; i += 1) h = (h * 33) ^ seed.charCodeAt(i);
  return Math.abs(h);
}

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function ReelArt({ seed, className = "" }: { seed: string; className?: string }) {
  const r = rng(hashSeed(seed));
  const palette = ["#E8DCC8", "#C4B9A8", "#9E9590"];
  const bg = palette[Math.floor(r() * palette.length)];
  const c1 = palette[Math.floor(r() * palette.length)];
  const c2 = palette[Math.floor(r() * palette.length)];
  const yX = 320 + Math.floor(r() * 40);
  const yY = 30 + Math.floor(r() * 120);
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <rect width="400" height="200" fill={bg} />
      <circle cx={60 + r() * 280} cy={40 + r() * 120} r={50 + r() * 50} fill={c1} opacity="0.55" />
      <circle cx={60 + r() * 280} cy={40 + r() * 120} r={30 + r() * 60} fill={c2} opacity="0.45" />
      <path
        d={`M0 ${100 + r() * 60} Q100 ${20 + r() * 40} 200 ${100 + r() * 60} T400 ${80 + r() * 60}`}
        fill={c1}
        opacity="0.4"
      />
      <rect x={yX} y={yY} width="32" height="32" fill="#F5C842" rx="4" />
    </svg>
  );
}
