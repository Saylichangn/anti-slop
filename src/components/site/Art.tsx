/** Line art for the landing page. Thin strokes only, no fills, no decoration that carries no meaning. */

export function WirePlanes() {
  const plane = (y: number, opacity: number) => (
    <g opacity={opacity}>
      <path d={`M140 ${y} L260 ${y - 62} L380 ${y} L260 ${y + 62} Z`} fill="none" stroke="url(#wg)" strokeWidth="1" />
      <path d={`M140 ${y} L260 ${y + 62} L260 ${y + 150} L140 ${y + 88} Z`} fill="none" stroke="url(#wg)" strokeWidth="0.7" opacity="0.5" />
      <path d={`M380 ${y} L260 ${y + 62} L260 ${y + 150} L380 ${y + 88} Z`} fill="none" stroke="url(#wg)" strokeWidth="0.7" opacity="0.35" />
    </g>
  );

  return (
    <svg viewBox="0 0 520 400" role="img" aria-label="Isometric wireframe of three stacked design layers">
      <defs>
        <linearGradient id="wg" x1="140" y1="60" x2="380" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9db4ff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#4a6cff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#2246d8" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="wglow" x1="260" y1="100" x2="260" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4a6cff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#4a6cff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="260" cy="262" rx="150" ry="52" fill="url(#wglow)" />

      {plane(210, 0.28)}
      {plane(170, 0.55)}
      <g>
        <path d="M140 130 L260 68 L380 130 L260 192 Z" fill="#4a6cff" fillOpacity="0.07" stroke="url(#wg)" strokeWidth="1.4" />
        <path d="M166 130 L260 84 L354 130 L260 176 Z" fill="none" stroke="#9db4ff" strokeWidth="0.6" opacity="0.5" />
        <path d="M219 130 L260 110 L301 130 L260 150 Z" fill="none" stroke="#b9c8ff" strokeWidth="0.6" opacity="0.45" />
        <path d="M260 68 L260 192" stroke="#9db4ff" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 4" />
      </g>

      {/* dimension lines */}
      <g stroke="#7f9bff" strokeWidth="0.7" opacity="0.5" strokeDasharray="2 3">
        <path d="M150 44 L370 44" />
        <path d="M150 40 L150 48M370 40 L370 48" />
        <path d="M400 130 L400 216" />
        <path d="M396 130 L404 130M396 216 L404 216" />
      </g>
      <g fill="#7f9bff" fontSize="7" fontFamily="IBM Plex Mono, monospace" opacity="0.72" letterSpacing="0.8">
        <text x="222" y="36">max-width 1120</text>
      </g>

      {/* callouts */}
      <g stroke="#5b74c9" strokeWidth="0.6" opacity="0.5">
        <path d="M300 92 L356 74" />
        <path d="M300 150 L356 168" />
        <path d="M200 176 L152 196" />
      </g>
      <g fill="#b9c8ff" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" opacity="0.72" letterSpacing="0.6">
        <text x="360" y="72">type</text>
        <text x="360" y="171">colour</text>
        <text x="112" y="199">layout</text>
      </g>

      {/* ticks */}
      <g fill="#5f7ad4" opacity="0.55">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <circle key={i} cx={276 + i * 12} cy={240 + (i % 2) * 4} r="1.1" />
        ))}
      </g>
    </svg>
  );
}

export function FeatureArt({ variant }: { variant: 0 | 1 | 2 | 3 }) {
  const stroke = "#28344a";
  if (variant === 0) {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" stroke={stroke} strokeWidth="0.9" strokeLinejoin="round">
          <path d="M20 40 L50 25 L80 40 L50 55 Z" fill="#e7ecf6" />
          <path d="M20 52 L50 37 L80 52 L50 67 Z" fill="#dfe6f3" />
          <path d="M20 64 L50 49 L80 64 L50 79 Z" fill="#d7dfee" />
          <path d="M50 25 L50 79" strokeDasharray="2 3" opacity="0.6" />
        </g>
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" stroke={stroke} strokeWidth="0.9">
          <rect x="18" y="24" width="26" height="18" rx="2" />
          <rect x="56" y="38" width="26" height="18" rx="2" />
          <rect x="34" y="60" width="26" height="18" rx="2" />
          <path d="M44 33 L56 47M69 56 L60 60" strokeDasharray="3 3" opacity="0.7" />
        </g>
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <g fill="none" stroke={stroke} strokeWidth="0.9">
          <rect x="16" y="20" width="68" height="60" rx="3" />
          <path d="M28 36h8M44 34h6M58 40h10M72 36h2M30 52h6M42 50h12M62 54h8M32 66h10M50 64h6M64 68h10" opacity="0.7" />
          {[[30, 44], [52, 44], [70, 48], [38, 60], [58, 60], [76, 62]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.4" fill={stroke} opacity="0.55" />
          ))}
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke={stroke} strokeWidth="0.9" strokeLinejoin="round">
        <path d="M50 18 L76 32 L76 62 L50 76 L24 62 L24 32 Z" />
        <path d="M50 18 L50 46M50 46 L76 32M50 46 L24 32M50 46 L50 76" strokeDasharray="2 3" opacity="0.65" />
        <path d="M34 48 L34 60 L46 66" opacity="0.5" />
      </g>
    </svg>
  );
}
