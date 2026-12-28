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

/** Mood pictures (PNGs in /public/icons/mood), one per mood. */
export function MoodIcon({ mood, size = 44 }: { mood: Mood; size?: number }) {
  return (
    <img
      src={`/icons/mood/${mood}.png`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className="shrink-0 rounded-full"
    />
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

/** Status pictures (transparent PNGs in /public/icons/status). */
function statusImage(name: string) {
  return function StatusImage({ size, className }: GlyphProps) {
    return (
      <img
        src={`/icons/status/${name}.png`}
        alt=""
        width={size ?? 16}
        height={size ?? 16}
        draggable={false}
        className={className}
      />
    );
  };
}
export const OfficeGlyph = statusImage("office");
export const RemoteGlyph = statusImage("remote");
export const HolidayGlyph = statusImage("holiday");
export const AbsentGlyph = statusImage("absence");
export const TripGlyph = statusImage("trip");
export const UnavailableGlyph = statusImage("unavailable");

/** A small friendly character that waves hello (animation in styles.css). */
export function WavingBuddy({ size = 56 }: { size?: number }) {
  return (
    <svg
      className="buddy"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="A friendly character waving hello"
    >
      <g className="buddy-bob">
        {/* body */}
        <path
          d="M18 62c0-11 6-18 14-18s14 7 14 18z"
          fill="#CFC2F5"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* resting arm */}
        <path d="M20 50c-3 3-4 7-4 11" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        {/* waving arm, pivots at the shoulder */}
        <g className="buddy-arm">
          <path d="M44 50c4-4 8-9 9-17" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="53" cy="31" r="4" fill="#FFC93C" stroke={INK} strokeWidth="2.5" />
        </g>
        {/* head */}
        <circle cx="32" cy="27" r="16" fill="#FFD84D" stroke={INK} strokeWidth="2.5" />
        <path d="M24 12c3-4 9-5 14-3" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <g className="buddy-eyes" fill={INK}>
          <ellipse cx="26" cy="25" rx="2" ry="2.6" />
          <ellipse cx="38" cy="25" rx="2" ry="2.6" />
        </g>
        <circle cx="21.5" cy="31" r="2.6" fill="#FF9E8A" opacity=".7" />
        <circle cx="42.5" cy="31" r="2.6" fill="#FF9E8A" opacity=".7" />
        <path d="M27 32c2 3 8 3 10 0" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
