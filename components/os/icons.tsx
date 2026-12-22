import { useId, type ReactNode } from "react";
import type { AppId, FolderId } from "@/lib/os";

type IconProps = { className?: string };

function Tile({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="13" fill={`url(#${id}-fill)`} />
      <rect x="4" y="4" width="56" height="56" rx="13" fill={`url(#${id}-depth)`} />
      <rect x="4.5" y="4.5" width="55" height="55" rx="12.5" fill="none" stroke="#fff" strokeOpacity="0.35" />
    </>
  );
}

const bin = (
  <>
    <path d="M18 22h28l-2.6 26.5a4 4 0 0 1-4 3.5H24.6a4 4 0 0 1-4-3.5Z" fill="#fff" fillOpacity="0.92" />
    <rect x="15" y="17" width="34" height="6" rx="3" fill="#fff" />
    <path d="M27 28v18M32 28v18M37 28v18" stroke="#8e8e93" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
  </>
);

const glyphs: Record<AppId, { from: string; to: string; glyph: ReactNode }> = {
  files: {
    from: "#ffd75e",
    to: "#f2a516",
    glyph: (
      <>
        <path d="M14 22a4 4 0 0 1 4-4h8.5a3 3 0 0 1 2.1.9L31 21h15a4 4 0 0 1 4 4v1H14Z" fill="#c47a00" fillOpacity="0.55" />
        <rect x="14" y="25" width="36" height="21" rx="4" fill="#fff" fillOpacity="0.95" />
        <path d="M26 36h12" stroke="#d48806" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
  notes: {
    from: "#fffef8",
    to: "#efe9d6",
    glyph: (
      <>
        <path d="M4 17A13 13 0 0 1 17 4h30a13 13 0 0 1 13 13v5H4Z" fill="#fcc73c" />
        {[31, 39, 47].map((y) => (
          <path key={y} d={`M13 ${y}h38`} stroke="#cfc6ad" strokeWidth="1.6" strokeLinecap="round" />
        ))}
      </>
    ),
  },
  terminal: {
    from: "#3c3c40",
    to: "#121214",
    glyph: (
      <>
        <path d="m16 23 9 7-9 7" fill="none" stroke="#f2f2f4" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29 40h16" stroke="#f2f2f4" strokeWidth="3.4" strokeLinecap="round" />
      </>
    ),
  },
  mail: {
    from: "#4cc2ff",
    to: "#0a64d8",
    glyph: (
      <>
        <rect x="13" y="20" width="38" height="26" rx="5" fill="#fff" />
        <path
          d="m14.5 22.5 17.5 12.5 17.5-12.5"
          fill="none"
          stroke="#0a64d8"
          strokeOpacity="0.5"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  preview: {
    from: "#f2f8ff",
    to: "#c4dcf7",
    glyph: (
      <>
        <path d="M20 12h17l9 9v29a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3Z" fill="#fff" stroke="#9ab8da" strokeWidth="1.4" />
        <path d="M37 12v9h9" fill="none" stroke="#9ab8da" strokeWidth="1.4" />
        <circle cx="31" cy="36" r="7" fill="#e8f2ff" stroke="#1f6fe5" strokeWidth="3" />
        <path d="m36 41 6 6" stroke="#1f6fe5" strokeWidth="3.4" strokeLinecap="round" />
      </>
    ),
  },
  settings: {
    from: "#c9c9ce",
    to: "#6e6e73",
    glyph: (
      <>
        <circle cx="32" cy="32" r="15" fill="none" stroke="#f4f4f6" strokeWidth="7" strokeDasharray="5.2 4.2" />
        <circle cx="32" cy="32" r="11" fill="#8e8e93" stroke="#f4f4f6" strokeWidth="2.4" />
        <circle cx="32" cy="32" r="4" fill="#f4f4f6" />
      </>
    ),
  },
  about: {
    from: "#ffa66b",
    to: "#d9480f",
    glyph: (
      <text x="32" y="41" textAnchor="middle" fill="#fff" style={{ font: "700 24px system-ui, sans-serif" }}>
        R.
      </text>
    ),
  },
  trash: { from: "#d8d8dc", to: "#8e8e93", glyph: bin },
};

export function AppIcon({ app, className = "size-12" }: IconProps & { app: AppId }) {
  const id = useId();
  const { from, to, glyph } = glyphs[app];

  return (
    <svg viewBox="0 0 64 64" aria-hidden className={`drop-shadow-[0_3px_6px_rgb(0_0_0/0.24)] ${className}`}>
      <Tile id={id} from={from} to={to} />
      {glyph}
    </svg>
  );
}

export function StartIcon({ className = "size-12" }: IconProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={`drop-shadow-[0_3px_6px_rgb(0_0_0/0.24)] ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5ee0ff" />
          <stop offset="0.5" stopColor="#2f7bf5" />
          <stop offset="1" stopColor="#7a3df0" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill={`url(#${id})`} />
      <rect x="4.5" y="4.5" width="55" height="55" rx="15.5" fill="none" stroke="#fff" strokeOpacity="0.4" />
      <text x="31" y="42" textAnchor="middle" fill="#fff" style={{ font: "800 26px system-ui, sans-serif", letterSpacing: "-1px" }}>
        R.
      </text>
    </svg>
  );
}

const folderGlyphs: Record<FolderId, ReactNode> = {
  projects: (
    <>
      <rect x="23" y="27" width="7.5" height="7.5" rx="2" />
      <rect x="33.5" y="27" width="7.5" height="7.5" rx="2" />
      <rect x="23" y="37.5" width="7.5" height="7.5" rx="2" />
      <rect x="33.5" y="37.5" width="7.5" height="7.5" rx="2" />
    </>
  ),
  experience: (
    <>
      <path d="M27.5 30v-2.5a2.5 2.5 0 0 1 2.5-2.5h4a2.5 2.5 0 0 1 2.5 2.5V30" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <rect x="20" y="30" width="24" height="15" rx="3.5" />
    </>
  ),
  education: (
    <>
      <path d="m32 25 14 6.5-14 6.5-14-6.5Z" />
      <path d="M23.5 35.5v5c2.8 2.6 5.6 3.6 8.5 3.6s5.7-1 8.5-3.6v-5L32 39.4Z" />
    </>
  ),
  skills: <path d="M32 24 34.8 31.8l8.2.3-6.5 5 2.4 8-6.9-4.7-6.9 4.7 2.4-8-6.5-5 8.2-.3Z" />,
};

export function FolderIcon({ className = "size-16", glyph }: IconProps & { glyph?: FolderId }) {
  const id = useId();

  return (
    <svg viewBox="0 0 64 54" aria-hidden className={`drop-shadow-[0_3px_5px_rgb(0_0_0/0.2)] ${className}`}>
      <defs>
        <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5b630" />
          <stop offset="1" stopColor="#e09a12" />
        </linearGradient>
        <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe081" />
          <stop offset="1" stopColor="#ffc63a" />
        </linearGradient>
      </defs>
      <path d="M4 9.5A4.5 4.5 0 0 1 8.5 5h13.3a4.5 4.5 0 0 1 3.2 1.3L28.6 10H55.5A4.5 4.5 0 0 1 60 14.5V22H4Z" fill={`url(#${id}-back)`} />
      <path
        d="M4 18.5A4.5 4.5 0 0 1 8.5 14h47a4.5 4.5 0 0 1 4.5 4.5v27a4.5 4.5 0 0 1-4.5 4.5h-47A4.5 4.5 0 0 1 4 45.5Z"
        fill={`url(#${id}-front)`}
      />
      <path d="M8.5 14.6h47" stroke="#fff" strokeOpacity="0.75" strokeLinecap="round" />
      {glyph ? (
        <g fill="#b97800" fillOpacity="0.5" color="#b97800">
          {folderGlyphs[glyph]}
        </g>
      ) : null}
    </svg>
  );
}

export function TrashIcon({ className = "size-12", full = false }: IconProps & { full?: boolean }) {
  const id = useId();

  return (
    <svg viewBox="0 0 64 64" aria-hidden className={`drop-shadow-[0_4px_8px_rgb(0_0_0/0.25)] ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#cfd8e6" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {full ? (
        <g>
          <rect x="19" y="9" width="14" height="16" rx="2" fill="#fff" stroke="#c7c7cc" transform="rotate(-14 26 17)" />
          <rect x="30" y="7" width="14" height="18" rx="2" fill="#fff7d6" stroke="#e3c76b" transform="rotate(12 37 16)" />
        </g>
      ) : null}
      <path d="M13 18h38l-3.6 37.5A5 5 0 0 1 42.4 60H21.6a5 5 0 0 1-5-4.5Z" fill={`url(#${id})`} stroke="#fff" strokeOpacity="0.95" />
      <ellipse cx="32" cy="18" rx="19.5" ry="3" fill="#fff" fillOpacity="0.7" stroke="#fff" />
      <g fill="none" stroke="#2f9e5b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="m27.5 32 3-5 3 5" />
        <path d="m36.8 36.5 2.7 5.2h-6" />
        <path d="M27.4 41.7h-4.9l2.8-5" />
      </g>
    </svg>
  );
}

export function DocIcon({ className = "size-16", label }: IconProps & { label?: string }) {
  return (
    <svg viewBox="0 0 52 64" aria-hidden className={`drop-shadow-[0_2px_4px_rgb(0_0_0/0.18)] ${className}`}>
      <path d="M7 3h25l15 15v40a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z" fill="#fff" stroke="#d6d6dc" />
      <path d="M32 3v11a4 4 0 0 0 4 4h11" fill="#eef1f6" stroke="#d6d6dc" />
      {label ? (
        <>
          <rect x="3" y="38" width="30" height="15" rx="3" fill="#d93025" />
          <text x="18" y="49" textAnchor="middle" fill="#fff" style={{ font: "800 9px system-ui, sans-serif" }}>
            {label}
          </text>
        </>
      ) : (
        <>
          <rect x="10" y="24" width="22" height="3" rx="1.5" fill="#2f7bf5" fillOpacity="0.8" />
          {[32, 38, 44, 50].map((y) => (
            <path key={y} d={`M10 ${y}h${y === 50 ? 18 : 30}`} stroke="#c7cad1" strokeWidth="1.8" strokeLinecap="round" />
          ))}
        </>
      )}
    </svg>
  );
}

export function ListIcon({ className = "size-16" }: IconProps) {
  return (
    <svg viewBox="0 0 52 64" aria-hidden className={`drop-shadow-[0_2px_4px_rgb(0_0_0/0.18)] ${className}`}>
      <path d="M7 3h38a4 4 0 0 1 4 4v50a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z" fill="#fff" stroke="#d6d6dc" />
      {[16, 26, 36, 46].map((y) => (
        <g key={y}>
          <rect x="9" y={y - 3} width="6" height="6" rx="1.8" fill="var(--accent)" />
          <path d={`M19 ${y}h23`} stroke="#c7cad1" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
