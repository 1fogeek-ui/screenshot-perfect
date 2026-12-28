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

/** A friendly 3D-style character that waves hello (animation in styles.css). */
export function WavingBuddy({ size = 76 }: { size?: number }) {
  const skin = "url(#bd-skin)";
  const shirt = "url(#bd-shirt)";
  return (
    <svg
      className="buddy"
      width={size}
      height={size * 1.25}
      viewBox="0 0 120 150"
      role="img"
      aria-label="A friendly character waving hello"
    >
      <defs>
        <radialGradient id="bd-skin" cx="42%" cy="32%" r="75%">
          <stop offset="0" stopColor="#FFE6CF" />
          <stop offset="0.6" stopColor="#F8C9A3" />
          <stop offset="1" stopColor="#E9A67B" />
        </radialGradient>
        <linearGradient id="bd-shirt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE680" />
          <stop offset="0.55" stopColor="#FFC93C" />
          <stop offset="1" stopColor="#E9A800" />
        </linearGradient>
        <linearGradient id="bd-pants" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4A5A8C" />
          <stop offset="1" stopColor="#2C3763" />
        </linearGradient>
        <linearGradient id="bd-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6A4630" />
          <stop offset="1" stopColor="#2E1D14" />
        </linearGradient>
        <radialGradient id="bd-shoe" cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D9D9E3" />
        </radialGradient>
        <clipPath id="bd-mouth">
          <path d="M51 48Q60 60 69 48Z" />
        </clipPath>
      </defs>
      {/* ground shadow */}
      <ellipse cx="60" cy="143" rx="30" ry="5" fill="#1D1D1B" opacity=".14" />
      <g className="buddy-bob">
        {/* legs and shoes */}
        <path d="M38 108h20v28H38z" fill="url(#bd-pants)" />
        <path d="M62 108h20v28H62z" fill="url(#bd-pants)" />
        <path d="M44 108h2v28h-2z" fill="#fff" opacity=".12" />
        <path d="M34 142q0-8 10-8h14v8z" fill="url(#bd-shoe)" />
        <path d="M62 134h14q10 0 10 8H62z" fill="url(#bd-shoe)" />
        {/* resting arm */}
        <path
          d="M37 72Q24 86 27 104"
          stroke="#E9A800"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M37 72Q25 86 28 103"
          stroke={shirt}
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="27.5" cy="108" r="7" fill={skin} />
        {/* torso */}
        <path d="M34 76Q34 62 48 61H72Q86 62 86 76L88 114Q60 121 32 114Z" fill={shirt} />
        <path
          d="M38 78Q38 66 48 65"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".45"
          fill="none"
        />
        <path d="M32 114Q60 121 88 114L88 108Q60 114 32 108Z" fill="#B87F00" opacity=".25" />
        {/* collar and neck */}
        <path d="M53 58h14v8q-7 6-14 0z" fill="#E9A67B" />
        <path
          d="M50 61Q60 72 70 61"
          stroke="#C98A00"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* waving arm (pivots at the shoulder) */}
        <g className="buddy-arm">
          <path
            d="M82 72Q98 66 101 48"
            stroke="#E9A800"
            strokeWidth="14"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M82 72Q97 66 100 49"
            stroke={shirt}
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <g className="buddy-hand">
            <ellipse cx="94" cy="36" rx="2.8" ry="5" transform="rotate(-35 94 36)" fill={skin} />
            <ellipse cx="96" cy="29" rx="2.9" ry="6.5" transform="rotate(-14 96 29)" fill={skin} />
            <ellipse cx="101" cy="27" rx="2.9" ry="7" fill={skin} />
            <ellipse cx="106" cy="29" rx="2.8" ry="6.3" transform="rotate(14 106 29)" fill={skin} />
            <ellipse cx="110" cy="35" rx="2.5" ry="5" transform="rotate(30 110 35)" fill={skin} />
            <ellipse cx="101" cy="42" rx="8.5" ry="8" fill={skin} />
            <ellipse cx="98" cy="39" rx="3" ry="2" fill="#fff" opacity=".4" />
          </g>
        </g>
        {/* head */}
        <circle cx="39" cy="42" r="4.5" fill="#EFB58C" />
        <circle cx="81" cy="42" r="4.5" fill="#EFB58C" />
        <circle cx="60" cy="38" r="23" fill={skin} />
        <ellipse
          cx="50"
          cy="26"
          rx="9"
          ry="5"
          fill="#fff"
          opacity=".28"
          transform="rotate(-20 50 26)"
        />
        {/* hair */}
        <path
          d="M36 38Q32 12 60 13Q88 12 84 38Q80 24 66 22Q56 28 46 24Q38 28 36 38Z"
          fill="url(#bd-hair)"
        />
        <path
          d="M44 20Q54 13 66 16"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity=".3"
          fill="none"
        />
        <path d="M60 13Q70 8 74 14Q68 14 64 18Z" fill="url(#bd-hair)" />
        {/* face */}
        <path
          d="M45 33Q51 30 56 33"
          stroke="#2E1D14"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M64 33Q69 30 75 33"
          stroke="#2E1D14"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <g className="buddy-eyes">
          <ellipse cx="51.5" cy="40" rx="4.6" ry="5.4" fill="#fff" />
          <ellipse cx="68.5" cy="40" rx="4.6" ry="5.4" fill="#fff" />
          <circle cx="52.3" cy="41" r="3.2" fill="#3B2A20" />
          <circle cx="67.7" cy="41" r="3.2" fill="#3B2A20" />
          <circle cx="53.4" cy="39.6" r="1.1" fill="#fff" />
          <circle cx="68.8" cy="39.6" r="1.1" fill="#fff" />
        </g>
        <ellipse cx="45" cy="49" rx="4.2" ry="2.8" fill="#FF8F7A" opacity=".45" />
        <ellipse cx="75" cy="49" rx="4.2" ry="2.8" fill="#FF8F7A" opacity=".45" />
        <path d="M51 48Q60 60 69 48Z" fill="#7A2430" />
        <g clipPath="url(#bd-mouth)">
          <rect x="50" y="47" width="20" height="4" fill="#fff" />
          <ellipse cx="60" cy="57" rx="5" ry="3" fill="#FF8A8A" />
        </g>
      </g>
    </svg>
  );
}
