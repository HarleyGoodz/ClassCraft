/*
 * BadgeMedal.jsx: the picture of one badge.
 * Purpose: draws a badge the same way everywhere (dashboard grid and unlock celebration).
 * What it does: a hexagon medal with ribbons, coloured by tier (bronze, silver, gold,
 * legendary), with the badge's icon in the middle. A locked badge is drawn greyed out with a
 * padlock. With `shine`, a light sweep runs across the face (used by the celebration and
 * on hover).
 */
import { useId } from "react";

const TIER_COLORS = {
  bronze: { light: "#F2B783", mid: "#CD7F45", dark: "#7A4321", ribbon: "#B5562F" },
  silver: { light: "#F4F7FC", mid: "#B7C3D6", dark: "#5F6E87", ribbon: "#4A6194" },
  gold: { light: "#FFF1A8", mid: "#FFD34D", dark: "#B7861A", ribbon: "#C6F13A" },
  legendary: { light: "#E4DCFF", mid: "#A08CFF", dark: "#4B3AA8", ribbon: "#FF8FA3" },
};

// 24×24 line icons, drawn in the tier colour.
const ICONS = {
  // Learn the Basics lesson badges
  blueprint: (
    <>
      <rect x="3" y="4" width="13" height="16" />
      <path d="M3 9h13M3 14h13M8 4v16" />
      <path d="M19 8l2.5 2.5L19 13M16 10.5h5.5" />
    </>
  ),
  hammer: (
    <>
      <path d="M14 3l7 7-2.5 2.5-7-7z" />
      <path d="M12.8 8.2 3.5 17.5a1.8 1.8 0 0 0 2.5 2.5l9.3-9.3" />
    </>
  ),
  nodes: (
    <>
      <rect x="2" y="3" width="8" height="6" />
      <rect x="14" y="15" width="8" height="6" />
      <path d="M6 9v9h8" />
      <path d="M6 13l-2 2 2 2 2-2z" />
    </>
  ),
  temple: (
    <>
      <path d="M2 8 12 3l10 5z" />
      <path d="M5 10v8M10 10v8M14 10v8M19 10v8" />
      <path d="M3 21h18M3 18.5h18" />
    </>
  ),
  cap: (
    <>
      <path d="M1 9l11-5 11 5-11 5z" />
      <path d="M6 11.5V17c3 2.5 9 2.5 12 0v-5.5" />
      <path d="M21 10v6" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </>
  ),
  books: (
    <>
      <rect x="3" y="4" width="4.5" height="16" />
      <rect x="9.5" y="4" width="4.5" height="16" />
      <path d="M16 5.2 19.6 4l3 15-3.6 1.2z" />
      <path d="M3 8h4.5M9.5 16H14" />
    </>
  ),
  flag: (
    <>
      <path d="M5 22V3" />
      <path d="M5 4h12l-2.5 4.5L17 13H5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </>
  ),
  crosshair: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </>
  ),
  trend: (
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M14 7h7v7" />
    </>
  ),
  flame: (
    <path d="M12 2.5c.8 3.6 5.5 5.7 5.5 11a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4.3 2.4-6.6 1.3 1 2.1 2.4 2.4 3.8.9-2.8.2-5.6.7-8.2z" />
  ),
  classbox: (
    <>
      <rect x="4" y="3" width="16" height="18" />
      <path d="M4 8.5h16M4 14.5h16M7 11.5h7M7 17.5h9" />
    </>
  ),
  link: (
    <>
      <rect x="2.5" y="3.5" width="8" height="6" />
      <rect x="13.5" y="14.5" width="8" height="6" />
      <path d="M10.5 6.5h4v8" />
      <path d="M12.5 12.5l2 2 2-2" />
    </>
  ),
  multiplicity: (
    <>
      <path d="M2 12h20" />
      <path d="M4 7.5V4M3 4.5l1-1v4" />
      <path d="M15 4.5h1M17.5 4.5h1" />
      <path d="M21 3l-2 3M19 3l2 3M18.6 4.5h2.8" />
      <rect x="2" y="15" width="5" height="5" />
      <rect x="17" y="15" width="5" height="5" />
    </>
  ),
  pillars: (
    <>
      <path d="M12 2.5 21 7.5H3z" />
      <path d="M3 21h18M4 9.5h16M6 9.5V19M10 9.5V19M14 9.5V19M18 9.5V19M4 19h16" />
    </>
  ),
  diagram: (
    <>
      <rect x="8.5" y="2" width="7" height="5.5" />
      <rect x="2" y="16.5" width="7" height="5.5" />
      <rect x="15" y="16.5" width="7" height="5.5" />
      <path d="M12 7.5V12M5.5 12h13M5.5 12v4.5M18.5 12v4.5" />
    </>
  ),
  // Challenge mode: a mountain peak with a flag
  summit: (
    <>
      <path d="M1.5 21 9 8l4 6.5 2.5-3.5 7 10z" />
      <path d="M9 8V2.5l4.5 1.5L9 5.5" />
      <path d="M6.2 13l2.8 2 2-1.6" />
    </>
  ),
  // On a Roll (Challenge questions in a row): a lightning bolt
  bolt: (
    <>
      <path d="M13.5 2 4.5 13.5h6.5L10 22l9.5-12H13z" />
    </>
  ),
  trophy: (
    <>
      <path d="M7 3h10v6a5 5 0 0 1-10 0z" />
      <path d="M7 5H3.5v1.5A3.5 3.5 0 0 0 7 10M17 5h3.5v1.5A3.5 3.5 0 0 1 17 10" />
      <path d="M12 14v4M8 21h8M9.5 18h5" />
    </>
  ),
  crown: (
    <>
      <path d="M2.5 8 7 12l5-7 5 7 4.5-4-2 11.5h-15z" />
      <path d="M4.5 22h15" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10.5" rx="1.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.3" fill="currentColor" />
    </>
  ),
};

const HEX_OUTER = "60,10 103,35 103,85 60,110 17,85 17,35";
const HEX_INNER = "60,22 92.5,41 92.5,79 60,98 27.5,79 27.5,41";

export default function BadgeMedal({ badge, locked = false, shine = false, size = 96, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const colors = TIER_COLORS[badge.tier] ?? TIER_COLORS.bronze;
  const icon = locked ? ICONS.lock : ICONS[badge.icon] ?? ICONS.target;

  return (
    <svg
      className={`badge-medal badge-medal--${badge.tier}${locked ? " badge-medal--locked" : ""}${shine ? " badge-medal--shine" : ""} ${className}`}
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors.light} />
          <stop offset="0.5" stopColor={colors.mid} />
          <stop offset="1" stopColor={colors.dark} />
        </linearGradient>
        <radialGradient id={`face-${uid}`} cx="0.5" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#1c2942" />
          <stop offset="1" stopColor="#070b14" />
        </radialGradient>
        <linearGradient id={`shine-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`clip-${uid}`}>
          <polygon points={HEX_OUTER} />
        </clipPath>
      </defs>

      {/* Ribbons behind the medal */}
      <polygon points="40,92 28,136 42,127 52,139 60,100" fill={colors.ribbon} />
      <polygon points="80,92 92,136 78,127 68,139 60,100" fill={colors.ribbon} />
      <polygon points="40,92 28,136 42,127 52,139 60,100" fill="#000" opacity="0.18" />

      {/* Medal */}
      <polygon points={HEX_OUTER} fill={`url(#rim-${uid})`} stroke={colors.dark} strokeWidth="2" />
      <polygon points={HEX_INNER} fill={`url(#face-${uid})`} stroke={colors.light} strokeWidth="1.5" strokeOpacity="0.6" />

      {/* Icon */}
      <g
        transform="translate(37 37) scale(1.92)"
        fill="none"
        stroke={colors.light}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        color={colors.light}
      >
        {icon}
      </g>

      {/* Light sweep */}
      <g clipPath={`url(#clip-${uid})`}>
        <rect className="badge-medal-shine" x="-60" y="0" width="40" height="120" fill={`url(#shine-${uid})`} transform="skewX(-20)" />
      </g>
    </svg>
  );
}
