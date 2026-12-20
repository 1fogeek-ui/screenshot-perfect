/** Workly brand colours: soft yellow and deep green. */
export const BRAND_GREEN = "#03382A";
export const BRAND_YELLOW = "#FFF08A";

/** The Workly logo: a yellow "W" tile followed by "orkly" in regular type, so it reads "Workly". */
export function Logo({ height = 28, className }: { height?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Workly"
      className={`inline-flex items-center ${className ?? ""}`}
      style={{ gap: height * 0.06 }}
    >
      <LogoMark size={height} />
      <span
        aria-hidden
        className="brand font-extrabold leading-none"
        style={{ color: BRAND_GREEN, fontSize: height * 0.86, letterSpacing: "-0.01em" }}
      >
        orkly
      </span>
    </span>
  );
}

/** Square "W" tile, used where the full wordmark does not fit. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label="Workly"
      className={className}
    >
      <rect width="64" height="64" rx="15" fill={BRAND_YELLOW} />
      <path
        d="M10 16 L22 47 L32 27 L42 47 L54 16"
        fill="none"
        stroke={BRAND_GREEN}
        strokeWidth="9"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        strokeMiterlimit="3"
      />
    </svg>
  );
}
