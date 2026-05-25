/**
 * Abstract layered SVG illustrations for RideTrace
 * Using warm muted tones: sand, stone, warm grey with yellow accents
 */

export function CoastalWaveSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="coastal-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E8DCC8" />
          <stop offset="100%" stopColor="#B8AEA0" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="200" height="200" fill="url(#coastal-grad)" />
      {/* Wave patterns */}
      <path d="M 0 80 Q 25 70 50 80 T 100 80 T 150 80 T 200 80 L 200 120 Q 175 110 150 120 T 100 120 T 50 120 T 0 120 Z" 
            fill="#9E9590" opacity="0.6" />
      <path d="M 0 100 Q 30 95 60 100 T 120 100 T 180 100 T 200 100 L 200 140 Q 170 135 140 140 T 80 140 T 20 140 L 0 140 Z" 
            fill="#A8A09B" opacity="0.5" />
      {/* Yellow accent circle */}
      <circle cx="170" cy="60" r="20" fill="#F5C842" opacity="0.7" />
      {/* Texture lines */}
      <line x1="0" y1="50" x2="200" y2="50" stroke="#C4B9A8" strokeWidth="1" opacity="0.3" />
      <line x1="0" y1="150" x2="200" y2="150" stroke="#C4B9A8" strokeWidth="1" opacity="0.3" />
    </svg>
  );
}

export function HistoricGeometricSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="historic-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C4B9A8" />
          <stop offset="100%" stopColor="#E8DCC8" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="200" height="200" fill="url(#historic-grad)" />
      {/* Overlapping rectangles */}
      <rect x="20" y="30" width="80" height="60" fill="#9E9590" opacity="0.7" />
      <rect x="70" y="60" width="80" height="60" fill="#A8A09B" opacity="0.6" />
      <rect x="40" y="100" width="100" height="50" fill="#C4B9A8" opacity="0.5" />
      {/* Yellow accent rectangle */}
      <rect x="140" y="50" width="35" height="70" fill="#F5C842" opacity="0.8" />
      {/* Grid lines */}
      <line x1="50" y1="20" x2="50" y2="180" stroke="#8B8884" strokeWidth="1" opacity="0.2" />
      <line x1="100" y1="20" x2="100" y2="180" stroke="#8B8884" strokeWidth="1" opacity="0.2" />
      <line x1="150" y1="20" x2="150" y2="180" stroke="#8B8884" strokeWidth="1" opacity="0.2" />
    </svg>
  );
}

export function OffbeatCirclesSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="offbeat-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E8DCC8" />
          <stop offset="50%" stopColor="#C4B9A8" />
          <stop offset="100%" stopColor="#9E9590" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="200" height="200" fill="url(#offbeat-grad)" />
      {/* Irregular layered circles */}
      <circle cx="60" cy="70" r="50" fill="#9E9590" opacity="0.6" />
      <circle cx="120" cy="90" r="45" fill="#A8A09B" opacity="0.5" />
      <circle cx="90" cy="140" r="55" fill="#C4B9A8" opacity="0.5" />
      <circle cx="140" cy="60" r="30" fill="#F5C842" opacity="0.7" />
      {/* Accent circles */}
      <circle cx="50" cy="50" r="12" fill="#F5C842" opacity="0.6" />
    </svg>
  );
}

export function LakesOvalsSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="lakes-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E8DCC8" />
          <stop offset="100%" stopColor="#B8AEA0" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="200" height="200" fill="url(#lakes-grad)" />
      {/* Concentric ovals */}
      <ellipse cx="100" cy="100" rx="70" ry="60" fill="none" stroke="#9E9590" strokeWidth="8" opacity="0.6" />
      <ellipse cx="100" cy="100" rx="50" ry="42" fill="none" stroke="#A8A09B" strokeWidth="6" opacity="0.5" />
      <ellipse cx="100" cy="100" rx="30" ry="24" fill="none" stroke="#C4B9A8" strokeWidth="4" opacity="0.5" />
      <ellipse cx="100" cy="100" rx="15" ry="12" fill="#F5C842" opacity="0.7" />
    </svg>
  );
}

export function TempleRadialSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="temple-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C4B9A8" />
          <stop offset="100%" stopColor="#E8DCC8" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="200" height="200" fill="url(#temple-grad)" />
      {/* Radiating lines pattern */}
      <line x1="100" y1="100" x2="100" y2="10" stroke="#9E9590" strokeWidth="3" opacity="0.6" />
      <line x1="100" y1="100" x2="170" y2="50" stroke="#9E9590" strokeWidth="3" opacity="0.6" />
      <line x1="100" y1="100" x2="170" y2="150" stroke="#A8A09B" strokeWidth="3" opacity="0.5" />
      <line x1="100" y1="100" x2="100" y2="190" stroke="#A8A09B" strokeWidth="3" opacity="0.5" />
      <line x1="100" y1="100" x2="30" y2="150" stroke="#C4B9A8" strokeWidth="3" opacity="0.5" />
      <line x1="100" y1="100" x2="30" y2="50" stroke="#C4B9A8" strokeWidth="3" opacity="0.5" />
      {/* Center accent circle */}
      <circle cx="100" cy="100" r="18" fill="#F5C842" opacity="0.8" />
    </svg>
  );
}

export function ViewpointTrianglesSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="viewpoint-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B8AEA0" />
          <stop offset="100%" stopColor="#E8DCC8" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="200" height="200" fill="url(#viewpoint-grad)" />
      {/* Layered triangles */}
      <polygon points="100,20 180,150 20,150" fill="#9E9590" opacity="0.6" />
      <polygon points="100,60 160,140 40,140" fill="#A8A09B" opacity="0.5" />
      <polygon points="100,90 140,140 60,140" fill="#C4B9A8" opacity="0.5" />
      {/* Yellow accent */}
      <polygon points="100,110 125,150 75,150" fill="#F5C842" opacity="0.7" />
    </svg>
  );
}

export function HeroSVG({ className = "w-full h-full" }) {
  return (
    <svg viewBox="0 0 400 220" className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3A3530" />
          <stop offset="100%" stopColor="#C4B9A8" />
        </linearGradient>
      </defs>
      {/* Background */}
      <rect width="400" height="220" fill="url(#hero-grad)" />
      {/* Large geometric shapes */}
      <circle cx="50" cy="50" r="60" fill="#9E9590" opacity="0.7" />
      <circle cx="350" cy="180" r="80" fill="#C4B9A8" opacity="0.6" />
      {/* Yellow prominent element - large diagonal band */}
      <rect x="280" y="20" width="100" height="150" fill="#F5C842" opacity="0.8" transform="rotate(25 330 95)" />
      {/* Additional stone shapes */}
      <polygon points="200,0 320,80 200,160" fill="#8B8884" opacity="0.5" />
      <rect x="0" y="120" width="150" height="100" fill="#3A3530" opacity="0.4" />
    </svg>
  );
}
