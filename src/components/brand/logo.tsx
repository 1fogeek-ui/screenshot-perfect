/** Workly brand colours. */
export const BRAND_INK = "#1D1D1B";
export const BRAND_YELLOW = "#FFC531";

/** The "W" symbol: four rounded strokes in two yellows, with two small rays. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 58"
      width={(size * 64) / 58}
      height={size}
      role="img"
      aria-label="Workly"
      className={className}
      fill="none"
      strokeLinecap="round"
    >
      <g strokeWidth="13">
        <path d="M11 17 L21 43" stroke="#FFD25A" />
        <path d="M21 43 L32 20" stroke="#FFC531" />
        <path d="M32 20 L43 43" stroke="#FFD25A" />
        <path d="M43 43 L53 17" stroke="#FFC531" />
      </g>
      <g stroke="#FFC531" strokeWidth="3.4">
        <path d="M51 7 L55 2" />
        <path d="M58 11 L63 8" />
      </g>
    </svg>
  );
}

/** The Workly logo: the yellow "W" symbol doubles as the first letter, followed by "orkly" in bold type. */
export function Logo({ height = 28, className }: { height?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Workly"
      className={`inline-flex items-center ${className ?? ""}`}
      style={{ gap: height * 0.04 }}
    >
      <LogoMark size={height} />
      <span
        aria-hidden
        className="brand font-extrabold leading-none"
        style={{ color: BRAND_INK, fontSize: height * 0.95, letterSpacing: "-0.02em" }}
      >
        orkly
      </span>
    </span>
  );
}
