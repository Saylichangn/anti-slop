import type { CSSProperties, ReactNode } from "react";

const P: Record<string, ReactNode> = {
  theme: <><rect x="2" y="2" width="12" height="12" rx="2" /><path d="M2 9h12M6 9v5" /></>,
  palette: <><path d="M8 2a6 6 0 1 0 0 12c1 0 1.6-.8 1.6-1.7 0-1 .7-1.6 1.7-1.6H13a1 1 0 0 0 1-1A6 6 0 0 0 8 2Z" /><circle cx="5.6" cy="6" r=".8" /><circle cx="9" cy="4.8" r=".8" /><circle cx="11.4" cy="7" r=".8" /></>,
  type: <><path d="M3 3h10M8 3v10M5.5 13h5" /></>,
  image: <><rect x="2" y="3" width="12" height="10" rx="1.4" /><circle cx="5.6" cy="6.4" r="1" /><path d="M2.6 11.4 6 8.4l2.2 2 1.8-1.4 3.4 2.8" /></>,
  icons: <><circle cx="5" cy="5" r="2.4" /><rect x="8.8" y="8.8" width="4.6" height="4.6" rx=".8" /><path d="M11.5 2.6 14 7H9Z" /></>,
  layout: <><rect x="2" y="2.6" width="12" height="10.8" rx="1.2" /><path d="M2 6h12M7 6v7.4" /></>,
  spacing: <><path d="M3 4h10M3 12h10M3 4v8M13 4v8" /><path d="M6.6 8h2.8" /></>,
  shape: <><rect x="2.4" y="2.4" width="6" height="6" rx="1.6" /><circle cx="11" cy="11" r="2.8" /><path d="M9 2.6 13.4 7" /></>,
  components: <><rect x="2" y="2.4" width="12" height="4" rx="1" /><rect x="2" y="7.8" width="5.4" height="5.8" rx="1" /><rect x="8.6" y="7.8" width="5.4" height="5.8" rx="1" /></>,
  pages: <><path d="M4 2h5.5L13 5.5V14H4z" /><path d="M9 2v3.6h3.6" /><path d="M6 9h4.6M6 11.4h3" /></>,
  motion: <><path d="M2.4 11.2c2-4 3.4-6 5.4-6s3.4 2 5.8 6" /><path d="M2.4 13.6h11.2" /><circle cx="8" cy="5" r="1.1" /></>,
  effects: <><circle cx="8" cy="8" r="2.2" /><path d="M8 1.6v1.8M8 12.6v1.8M1.6 8h1.8M12.6 8h1.8M3.6 3.6 4.9 4.9M11.1 11.1l1.3 1.3M12.4 3.6 11.1 4.9M4.9 11.1 3.6 12.4" /></>,
  nav: <><rect x="2" y="3.4" width="12" height="9.2" rx="1.2" /><path d="M2 6.4h12" /><path d="M5 9.4h2M9 9.4h2" /></>,
  responsive: <><rect x="1.8" y="3" width="8.4" height="7" rx="1" /><rect x="11" y="6.4" width="3.2" height="6.6" rx=".8" /><path d="M1.8 12h6" /></>,
  brand: <><circle cx="8" cy="8" r="5.4" /><path d="M8 2.6v10.8M2.6 8h10.8" /></>,
  accessibility: <><circle cx="8" cy="3.6" r="1.4" /><path d="M3.4 6.4h9.2M8 6.4v3.2M8 9.6 5.6 13.6M8 9.6l2.4 4" /></>,
  code: <><path d="M5.6 4.6 2.2 8l3.4 3.4M10.4 4.6 13.8 8l-3.4 3.4" /><path d="M9.2 3.2 6.8 12.8" /></>,
  check: <path d="M3 8.4 6.2 11.6 13 4.4" />,
  alert: <><path d="M8 2.8 14 13H2z" /><path d="M8 6.4v3.2M8 11.2v.2" /></>,
  copy: <><rect x="5.4" y="5.4" width="8" height="8" rx="1.2" /><path d="M10.6 3.4V2.8a.8.8 0 0 0-.8-.8H3.4a.8.8 0 0 0-.8.8v6.4c0 .4.4.8.8.8h.6" /></>,
  download: <><path d="M8 2.6v7.2M5.2 7.2 8 10l2.8-2.8" /><path d="M2.8 12.2h10.4" /></>,
  undo: <><path d="M6 4.4 3 7.4l3 3" /><path d="M3 7.4h6.2a4 4 0 0 1 0 8H8.4" /></>,
  redo: <><path d="M10 4.4l3 3-3 3" /><path d="M13 7.4H6.8a4 4 0 0 0 0 8h.8" /></>,
  plus: <path d="M8 3v10M3 8h10" />,
  minus: <path d="M3 8h10" />,
  trash: <><path d="M3 4.6h10M6.4 4.6V3h3.2v1.6M4.4 4.6 5 13h6l.6-8.4" /></>,
  eye: <><path d="M1.6 8S3.8 4.2 8 4.2 14.4 8 14.4 8 12.2 11.8 8 11.8 1.6 8 1.6 8Z" /><circle cx="8" cy="8" r="1.9" /></>,
  eyeoff: <><path d="M2.6 6C1.9 6.8 1.6 8 1.6 8S3.8 11.8 8 11.8c1.2 0 2.2-.3 3.1-.8M13 10c.9-.9 1.4-2 1.4-2S12.2 4.2 8 4.2c-.5 0-1 .1-1.4.2" /><path d="M2.4 2.4 13.6 13.6" /></>,
  chevron: <path d="M4.4 6.4 8 10l3.6-3.6" />,
  close: <path d="M3.6 3.6l8.8 8.8M12.4 3.6l-8.8 8.8" />,
  search: <><circle cx="7" cy="7" r="4" /><path d="M10 10l3.2 3.2" /></>,
  arrow: <><path d="M2.6 8h10.4M9.4 4.4 13 8l-3.6 3.6" /></>,
  sparkle: <><path d="M8 2.4 9.3 6.7 13.6 8 9.3 9.3 8 13.6 6.7 9.3 2.4 8 6.7 6.7Z" /></>,
  grid: <><rect x="2.4" y="2.4" width="4.6" height="4.6" rx=".6" /><rect x="9" y="2.4" width="4.6" height="4.6" rx=".6" /><rect x="2.4" y="9" width="4.6" height="4.6" rx=".6" /><rect x="9" y="9" width="4.6" height="4.6" rx=".6" /></>,
  surfaces: <><circle cx="4" cy="4" r="1" /><circle cx="8" cy="4" r="1" /><circle cx="12" cy="4" r="1" /><circle cx="4" cy="8" r="1" /><circle cx="8" cy="8" r="1" /><circle cx="12" cy="8" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="8" cy="12" r="1" /><circle cx="12" cy="12" r="1" /></>,
  cursor: <><path d="M4 2.6 11.6 8 8.4 8.9 7.4 12.6Z" /><path d="M9.4 10.4 12.4 13.4" /></>,
  move: <><path d="M8 1.8v12.4M1.8 8h12.4" /><path d="M8 1.8 6 3.8M8 1.8l2 2M8 14.2l-2-2M8 14.2l2-2M1.8 8l2-2M1.8 8l2 2M14.2 8l-2-2M14.2 8l-2 2" /></>,
  polygon: <><path d="M8 1.6 14.2 5.8 11.9 13.9H4.1L1.8 5.8Z" /></>,
  magnet: <><path d="M3 3v4.6a5 5 0 0 0 10 0V3" /><path d="M3 6.4h3.4M9.6 6.4H13" /></>,
  lock: <><rect x="3.4" y="7" width="9.2" height="6.6" rx="1.2" /><path d="M5.6 7V5.2a2.4 2.4 0 0 1 4.8 0V7" /></>,
  device: <><rect x="4.4" y="2" width="7.2" height="12" rx="1.4" /><path d="M7 12.2h2" /></>,
  desktop: <><rect x="1.8" y="3" width="12.4" height="8" rx="1.2" /><path d="M5.4 13.4h5.2" /></>,
  tablet: <><rect x="3.2" y="2.2" width="9.6" height="11.6" rx="1.2" /><path d="M7 12h2" /></>,
  chevronRight: <path d="M6.4 4.4 10 8l-3.6 3.6" />,
  refresh: <><path d="M13 8a5 5 0 1 1-1.7-3.7" /><path d="M13.4 2.6v3.2h-3.2" /></>,
};

export function Icon({
  name,
  size = 16,
  style,
  className,
}: {
  name: keyof typeof P | string;
  size?: number;
  style?: CSSProperties;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={style}
      className={className}
    >
      {P[name] ?? P.grid}
    </svg>
  );
}

export function BrandMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="brand-mark">
      <path d="M12 2.4 21.6 12 12 21.6 2.4 12Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.6 16.4 12 12 16.4 7.6 12Z" fill="currentColor" opacity="0.85" />
    </svg>
  );
}
