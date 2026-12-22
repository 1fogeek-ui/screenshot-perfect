import type { Country } from "@/lib/team/holidays";
import type { Mood } from "@/lib/team/data";

const INK = "#1D1D1B";
const YELLOW = "#FFC93C";
const line = {
  fill: "none",
  stroke: INK,
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Soft tinted disc with a small outlined illustration, one per mood. */
export function MoodIcon({ mood, size = 44 }: { mood: Mood; size?: number }) {
  const art: Record<Mood, { bg: string; body: React.ReactNode }> = {
    motivated: {
      bg: "#FFF3C4",
      body: (
        <g {...line}>
          <path d="M31 9c6 0 8 2 8 8 0 7-8 15-15 17l-9-9c2-7 9-16 16-16z" fill="#fff" />
          <circle cx="30" cy="18" r="3" />
          <path d="M15 25l-6 2 5 5M23 33l-2 6-5-5" />
          <path d="M11 37l-4 4M16 41l-3 3" stroke={YELLOW} />
        </g>
      ),
    },
    happy: {
      bg: "#FFF3C4",
      body: (
        <g {...line}>
          <circle cx="24" cy="24" r="13" />
          <path d="M19 21v1M29 21v1" strokeWidth="3" />
          <path d="M18 27c2 4 10 4 12 0" />
        </g>
      ),
    },
    focus: {
      bg: "#D5F5E8",
      body: (
        <g {...line}>
          <circle cx="23" cy="25" r="13" />
          <circle cx="23" cy="25" r="7.5" />
          <circle cx="23" cy="25" r="2.5" fill={INK} />
          <path d="M24 24l12-12M36 12l.5-5M36 12l5-.5" />
        </g>
      ),
    },
    calm: {
      bg: "#E3F4DC",
      body: (
        <g {...line}>
          <path d="M24 9c6 6 7 14 0 23-7-9-6-17 0-23z" fill="#9AD29A" />
          <path d="M24 32c-8 0-13-5-14-12 8 0 13 4 14 12z" fill="#B9E0B3" />
          <path d="M24 32c8 0 13-5 14-12-8 0-13 4-14 12z" fill="#B9E0B3" />
        </g>
      ),
    },
    tired: {
      bg: "#E0F0FC",
      body: (
        <g {...line}>
          <circle cx="22" cy="27" r="11" />
          <path d="M16 26q2 2 4 0M24 26q2 2 4 0M20 32q2 1.5 4 0" />
          <path d="M31 9h5l-5 6h5M38 16h3l-3 4h3" strokeWidth="1.6" />
        </g>
      ),
    },
    stressed: {
      bg: "#EFE3F7",
      body: (
        <g {...line}>
          <circle cx="24" cy="28" r="12" fill="#FDE4DC" />
          <path d="M16 23l5 2M32 23l-5 2M18 29h4M26 29h4M19 36q5-4 10 0" />
          <path d="M24 5c-2 3-3 4-3 5.5a3 3 0 006 0C27 9 26 8 24 5z" fill="#A9D6F5" />
        </g>
      ),
    },
    sick: {
      bg: "#FDE3D8",
      body: (
        <g {...line}>
          <circle cx="22" cy="25" r="12" />
          <path d="M17 23h3M25 23h3M18 31q4-2.5 8 0" />
          <rect x="33" y="14" width="5.5" height="19" rx="2.7" fill="#fff" />
          <circle cx="35.7" cy="36" r="3.2" fill="#F28B82" />
          <path d="M35.7 18v14" stroke="#F28B82" />
        </g>
      ),
    },
  };
  const { bg, body } = art[mood];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <circle cx="24" cy="24" r="24" fill={bg} />
      {body}
    </svg>
  );
}

/** Laptop with a check mark and a plant. */
export function LaptopArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 145"
      role="img"
      aria-label="A laptop with a check mark next to a plant"
    >
      <path
        d="M30 90c-10-30 20-70 70-72 50-2 100 8 110 42 8 28-30 60-90 62-50 2-82-6-90-32z"
        fill="#FFF6D6"
      />
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <rect x="68" y="30" width="104" height="68" rx="6" fill="#fff" />
        <path d="M56 102h128l6 9H50z" fill="#fff" />
        <circle cx="120" cy="64" r="17" fill={YELLOW} stroke="none" />
        <path d="M111 64l7 7 12-14" fill="none" />
        <path d="M179 118l-3-24h28l-3 24z" fill="#fff" />
        <path d="M190 94c-13-5-19-17-15-28 13 0 20 11 15 28z" fill="#9AD29A" />
        <path d="M194 94c2-17 13-26 26-28 2 11-9 26-26 28z" fill="#9AD29A" />
      </g>
      <g stroke={YELLOW} strokeWidth="3.5" strokeLinecap="round">
        <path d="M92 20l-6-9M120 14V4M148 20l6-9" />
      </g>
    </svg>
  );
}

/** Calendar with a checked day and a clock. */
export function CalendarArt({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 150"
      role="img"
      aria-label="A calendar with a checked day and a clock"
    >
      <path
        d="M20 80c-6-34 24-68 70-66 48 2 92 22 90 56-2 34-44 66-94 64-38-2-60-20-66-54z"
        fill="#FFF6D6"
      />
      <g
        transform="rotate(-6 85 75)"
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <rect x="35" y="35" width="104" height="84" rx="6" fill="#fff" />
        <path d="M55 28v14M87 28v14M119 28v14" fill="none" />
        <g stroke="none" fill="#E5E5E5">
          <rect x="47" y="56" width="16" height="13" rx="2" />
          <rect x="71" y="56" width="16" height="13" rx="2" />
          <rect x="119" y="56" width="16" height="13" rx="2" />
          <rect x="47" y="78" width="16" height="13" rx="2" />
          <rect x="71" y="78" width="16" height="13" rx="2" />
          <rect x="47" y="100" width="16" height="13" rx="2" />
        </g>
        <rect x="95" y="56" width="16" height="13" rx="2" fill={YELLOW} stroke="none" />
        <path d="M99 63l3 3 6-7" fill="none" strokeWidth="2.2" />
      </g>
      <g stroke={INK} strokeWidth="3" strokeLinecap="round">
        <circle cx="140" cy="108" r="24" fill="#fff" />
        <path d="M140 93v15h12" fill="none" />
      </g>
      <g stroke={YELLOW} strokeWidth="3.5" strokeLinecap="round">
        <path d="M150 22l5-8M164 30l8-5" />
      </g>
    </svg>
  );
}

/** A small group of people around a table. */
export function TeamArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 130" role="img" aria-label="A group of people">
      <path
        d="M20 70c-4-30 24-56 66-56 44 0 88 14 92 46 4 30-34 52-84 54-40 2-70-12-74-44z"
        fill="#FFF6D6"
      />
      <g stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="62" cy="64" r="10" fill="#fff" />
        <path d="M42 100c0-18 8-26 20-26" fill="none" />
        <circle cx="138" cy="64" r="10" fill="#fff" />
        <path d="M158 100c0-18-8-26-20-26" fill="none" />
        <circle cx="100" cy="48" r="13" fill="#fff" />
        <path d="M74 100c0-24 11-36 26-36s26 12 26 36z" fill={YELLOW} />
        <path d="M28 104c40-8 104-8 144 0" fill="none" />
      </g>
      <g stroke={YELLOW} strokeWidth="3.5" strokeLinecap="round">
        <path d="M80 22l-6-8M100 18V8M120 22l6-8" />
      </g>
    </svg>
  );
}

/** Small SVG flags (emoji flags do not render on Windows). */
export function Flag({ country, size = 14 }: { country: Country; size?: number }) {
  const h = Math.round(size * 0.7);
  return (
    <svg
      width={size}
      height={h}
      viewBox="0 0 30 21"
      role="img"
      aria-label={country}
      className="flag inline-block shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]"
    >
      {country === "FR" && (
        <>
          <rect width="10" height="21" fill="#0055A4" />
          <rect x="10" width="10" height="21" fill="#fff" />
          <rect x="20" width="10" height="21" fill="#EF4135" />
        </>
      )}
      {country === "ES" && (
        <>
          <rect width="30" height="21" fill="#AA151B" />
          <rect y="5" width="30" height="11" fill="#F1BF00" />
        </>
      )}
      {country === "PT" && (
        <>
          <rect width="12" height="21" fill="#046A38" />
          <rect x="12" width="18" height="21" fill="#DA291C" />
          <circle cx="12" cy="10.5" r="4" fill="#FFE000" />
          <circle cx="12" cy="10.5" r="2" fill="#DA291C" />
        </>
      )}
      {country === "NL" && (
        <>
          <rect width="30" height="7" fill="#AE1C28" />
          <rect y="7" width="30" height="7" fill="#fff" />
          <rect y="14" width="30" height="7" fill="#21468B" />
        </>
      )}
    </svg>
  );
}

export function HolidayFlags({
  holidays,
  size = 12,
}: {
  holidays: { country: Country }[];
  size?: number;
}) {
  return (
    <span className="inline-flex gap-0.5">
      {holidays.map((h) => (
        <Flag key={h.country} country={h.country} size={size} />
      ))}
    </span>
  );
}

/* ---------- Status glyphs (two-tone, drawn on a 24px grid) ---------- */
type GlyphProps = { size?: number | string; className?: string; strokeWidth?: number };
const glyph = (size: GlyphProps["size"], className?: string) => ({
  width: size ?? 16,
  height: size ?? 16,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true,
  className,
});

export function OfficeGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="15.5" cy="8.5" r="7.5" fill="#fff" fillOpacity=".85" />
      <rect x="4" y="3.5" width="9.5" height="17.5" rx="1.4" fill="#B45309" />
      <g fill="#FFF3D6">
        <rect x="5.8" y="6.2" width="1.9" height="1.9" rx=".4" />
        <rect x="5.8" y="9.6" width="1.9" height="1.9" rx=".4" />
        <rect x="5.8" y="13" width="1.9" height="1.9" rx=".4" />
      </g>
      <rect x="7.6" y="7.6" width="7.2" height="13.4" rx="1.2" fill="#D97706" />
      <g fill="#9A3412">
        <rect x="9" y="10" width="1.8" height="1.9" rx=".4" />
        <rect x="11.8" y="10" width="1.8" height="1.9" rx=".4" />
        <rect x="9" y="13" width="1.8" height="1.9" rx=".4" />
        <rect x="11.8" y="13" width="1.8" height="1.9" rx=".4" />
        <rect x="9.6" y="16.6" width="3.2" height="4.4" rx=".6" />
      </g>
      <rect x="14.6" y="10.6" width="5.6" height="10.4" rx="1.1" fill="#7C2D12" />
      <g fill="#D97706">
        <rect x="16.6" y="12.6" width="1.7" height="1.7" rx=".4" />
        <rect x="16.6" y="15.4" width="1.7" height="1.7" rx=".4" />
        <rect x="16.6" y="18.2" width="1.7" height="1.7" rx=".4" />
      </g>
      <ellipse cx="3.6" cy="16.6" rx="2.5" ry="3.3" fill="#D97706" />
      <rect x="3.1" y="17" width="1" height="4" rx=".5" fill="#9A3412" />
    </svg>
  );
}
export function RemoteGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="15.5" cy="8.5" r="7.5" fill="#E3E3F8" />
      <path d="M5.4 5.2h13.2c.9 0 1.6.7 1.6 1.6v9.7H3.8V6.8c0-.9.7-1.6 1.6-1.6z" fill="#4B50B8" />
      <rect x="5.2" y="6.6" width="13.6" height="8.6" rx=".8" fill="#E8E9FB" />
      <path d="M12 7.6l-3.9 3.3h1.1v3.2h2.1v-2.2h1.4v2.2h2.1v-3.2h1.1z" fill="#4B50B8" />
      <rect x="1.8" y="16.4" width="20.4" height="3" rx="1.5" fill="#4B50B8" />
      <rect x="9.6" y="16.4" width="4.8" height="1.1" rx=".5" fill="#3A3F9E" />
    </svg>
  );
}
export function PublicHolidayGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      {/* sun */}
      <circle cx="17.6" cy="6.6" r="3.1" fill="#FF9A2E" />
      <g stroke="#FFB347" strokeWidth="1.1" strokeLinecap="round">
        <path d="M17.6 1.6v1.2M21.3 3l-.9.9M23 6.6h-1.2M21.3 10.2l-.9-.9M13.9 3l.9.9" />
      </g>
      {/* palm */}
      <path
        d="M6.6 19.2c-.4-3.6 0-7 2-10.4"
        stroke="#2A5FB0"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <g fill="#27B38A">
        <path d="M8.4 8.8C7 4.2 3.6 3 1.2 4.6c3.2-.1 5.2 1.5 7.2 4.2z" />
        <path d="M8.6 8.8c.6-3.8 3.6-5.4 6.6-4.4-3 .2-4.8 1.8-6.4 4.4z" />
        <path d="M8.8 9c2.6-1.2 5.4.2 5.8 3.2-1.8-1.9-3.6-2.5-5.8-3.2z" />
        <path d="M8.2 9.2c-2.6 0-4.4 1.8-4.4 4.6 1-2.2 2.4-3.6 4.4-4.6z" />
      </g>
      {/* sand, lounger, waves */}
      <path d="M1.2 21.4c.8-2.2 4.6-3 8-2.2 1.8.4 3.2 1.2 4.2 2.2z" fill="#F8C777" />
      <path d="M10.2 12.4l3.2 3.6" stroke="#2F8CF0" strokeWidth="2" strokeLinecap="round" />
      <rect x="12.6" y="15" width="8.6" height="2" rx="1" fill="#2F8CF0" />
      <path
        d="M14 17.4l-1.4 3M20 17.4l.8 3"
        stroke="#1E4FA0"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M11.5 22c1.2-1 2.4-1 3.6 0s2.4 1 3.6 0 2.4-1 3.6 0"
        stroke="#5BA8F0"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function AbsentGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="15.5" cy="8.5" r="7.5" fill="#FBE6E0" />
      <circle cx="8.8" cy="8" r="4.1" fill="#EE7E64" />
      <path d="M1.6 20.6c0-4.2 3.2-6.8 7.2-6.8s7.2 2.6 7.2 6.8z" fill="#EA6C55" />
      <circle cx="17.6" cy="16.6" r="4.9" fill="#EE6F58" stroke="#FBE6E0" strokeWidth="1.2" />
      <path
        d="M15.5 14.5l4.2 4.2M19.7 14.5l-4.2 4.2"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function TripGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="16" cy="9" r="7.5" fill="#E1F0EE" />
      <rect x="8" y="3.4" width="7.4" height="5" rx="1.8" stroke="#3F8F94" strokeWidth="1.8" />
      <rect x="2.8" y="7.2" width="17.4" height="13.2" rx="2.8" fill="#4FA39A" />
      <path
        transform="translate(2.4 2.6) scale(.8)"
        d="M16.4 10.2c.7-.7 1.6-.7 2.1-.2s.5 1.4-.2 2.1l-3 3 .7 4-1 .9-2-3.6-2.8 2.8.2 1.6-.8.8-1.2-2-2-1.2.8-.8 1.6.2 2.8-2.8-3.6-2 .9-1 4 .7z"
        fill="#fff"
      />
    </svg>
  );
}
export function OtherGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="12" cy="11" r="9" fill="#FBE3EA" />
      <path
        d="M12 22c-4.2-4.6-6.6-8-6.6-11.2a6.6 6.6 0 1113.2 0C18.6 14 16.2 17.4 12 22z"
        fill="#D9567A"
      />
      <circle cx="12" cy="10.6" r="2.6" fill="#fff" />
    </svg>
  );
}
function CalendarBase({ color, soft }: { color: string; soft: string }) {
  return (
    <>
      <rect x="2" y="4.5" width="17" height="15" rx="2.6" fill={color} />
      <rect x="4" y="9" width="13" height="8.5" rx="1" fill="#fff" opacity=".92" />
      <rect
        x="6"
        y="1.8"
        width="2"
        height="4.4"
        rx="1"
        fill={color}
        stroke="#fff"
        strokeWidth=".8"
      />
      <rect
        x="13"
        y="1.8"
        width="2"
        height="4.4"
        rx="1"
        fill={color}
        stroke="#fff"
        strokeWidth=".8"
      />
      <g fill={soft}>
        <rect x="5.6" y="10.6" width="2.4" height="2.2" rx=".5" />
        <rect x="9.3" y="10.6" width="2.4" height="2.2" rx=".5" />
        <rect x="13" y="10.6" width="2.4" height="2.2" rx=".5" />
        <rect x="5.6" y="14" width="2.4" height="2.2" rx=".5" />
        <rect x="9.3" y="14" width="2.4" height="2.2" rx=".5" />
      </g>
    </>
  );
}
export function UnavailableGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="14.5" cy="8.5" r="7.5" fill="#E6E8F2" />
      <rect x="2.6" y="4.6" width="15" height="15" rx="2.6" fill="#E9ECF6" />
      <path d="M2.6 7.2c0-1.4 1.2-2.6 2.6-2.6h9.8c1.4 0 2.6 1.2 2.6 2.6v2.4H2.6z" fill="#7C8DB5" />
      <rect
        x="5.8"
        y="2.6"
        width="2"
        height="4.6"
        rx="1"
        fill="#7C8DB5"
        stroke="#E6E8F2"
        strokeWidth=".8"
      />
      <rect
        x="12.4"
        y="2.6"
        width="2"
        height="4.6"
        rx="1"
        fill="#7C8DB5"
        stroke="#E6E8F2"
        strokeWidth=".8"
      />
      <g fill="#9DABC8">
        <rect x="5.6" y="11.6" width="3.2" height="3" rx=".8" />
        <rect x="10.4" y="11.6" width="3.2" height="3" rx=".8" />
        <rect x="5.6" y="15.6" width="3.2" height="3" rx=".8" />
        <rect x="10.4" y="15.6" width="3.2" height="3" rx=".8" />
      </g>
      <circle cx="17.6" cy="16.8" r="5" fill="#5D6E97" stroke="#F3F4F9" strokeWidth="1.2" />
      <path
        d="M17.6 13.9v3h2.3"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function HolidayGlyph({ size, className }: GlyphProps) {
  return (
    <svg {...glyph(size, className)}>
      <circle cx="12" cy="8.5" r="7.8" fill="#FDEFD2" />
      <rect x="1.8" y="5.2" width="15.6" height="14.4" rx="2.6" fill="#FDF3DC" />
      <path d="M1.8 7.8c0-1.4 1.2-2.6 2.6-2.6h10.4c1.4 0 2.6 1.2 2.6 2.6v2.2H1.8z" fill="#F9B233" />
      <rect
        x="5.2"
        y="2.8"
        width="2"
        height="4.6"
        rx="1"
        fill="#F9B233"
        stroke="#FDEFD2"
        strokeWidth=".8"
      />
      <rect
        x="12"
        y="2.8"
        width="2"
        height="4.6"
        rx="1"
        fill="#F9B233"
        stroke="#FDEFD2"
        strokeWidth=".8"
      />
      <path
        d="M9.6 11.2l1.1 2.3 2.5.3-1.8 1.8.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.8 2.5-.3z"
        fill="#F9B233"
      />
      <path
        d="M19.4 20c-.3-2.4-.2-5 .6-7.4"
        stroke="#F5A02E"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <g fill="#F5A02E">
        <path d="M20 12.6c-1-2.2-3-2.8-4.6-2 1.8 0 3 .6 4.6 2z" />
        <path d="M20.1 12.5c.3-2.2 2-3.2 3.6-2.6-1.6.2-2.6.9-3.6 2.6z" />
        <path d="M20 12.8c1.6-.6 3 .2 3.3 1.8-1-.9-2-1.3-3.3-1.8z" />
        <path d="M19.8 12.9c-1.6-.2-2.8.8-2.8 2.2.6-1 1.5-1.6 2.8-2.2z" />
      </g>
      <path d="M10.4 21c1.6-1.8 7-2.2 12.4 0z" fill="#F9B233" />
    </svg>
  );
}
