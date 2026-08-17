import type { ReactNode } from "react";

type SealTone = "bronze" | "silver" | "crimson" | "verdigris" | "platinum" | "muted";

const TONE_STYLES: Record<SealTone, { ring: string; fill: string; glow: string }> = {
  bronze: { ring: "#C89A3B", fill: "#2D2214", glow: "rgba(200,154,59,0.25)" },
  silver: { ring: "#C7BFA8", fill: "#232323", glow: "rgba(199,191,168,0.2)" },
  crimson: { ring: "#C1564C", fill: "#2A1815", glow: "rgba(193,86,76,0.25)" },
  verdigris: { ring: "#71A390", fill: "#16211D", glow: "rgba(113,163,144,0.25)" },
  platinum: { ring: "#F1EBDA", fill: "#241F17", glow: "rgba(241,235,218,0.28)" },
  muted: { ring: "#5C5747", fill: "#1D1912", glow: "rgba(92,87,71,0.15)" },
};

interface SealProps {
  tone?: SealTone;
  size?: number;
  children?: ReactNode;
  className?: string;
  notched?: boolean;
}

/**
 * A notched, stamp-like seal. Used consistently across the app for level
 * badges, difficulty markers, and achievement icons so the visual language
 * stays coherent instead of using different badge shapes everywhere.
 */
export function Seal({ tone = "bronze", size = 44, children, className = "", notched = true }: SealProps) {
  const { ring, fill, glow } = TONE_STYLES[tone];
  const points = notched ? 12 : 0;
  const outerR = size / 2;
  const innerR = outerR - size * 0.09;

  const path = notched
    ? Array.from({ length: points })
        .map((_, i) => {
          const angle = (i / points) * Math.PI * 2;
          const r = i % 2 === 0 ? outerR : outerR - size * 0.055;
          const x = outerR + r * Math.cos(angle);
          const y = outerR + r * Math.sin(angle);
          return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join(" ") + " Z"
    : "";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size, filter: `drop-shadow(0 0 8px ${glow})` }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
        {notched ? (
          <path d={path} fill={fill} stroke={ring} strokeWidth={1.25} />
        ) : (
          <circle cx={outerR} cy={outerR} r={outerR - 1} fill={fill} stroke={ring} strokeWidth={1.25} />
        )}
        <circle cx={outerR} cy={outerR} r={innerR} fill="none" stroke={ring} strokeWidth={0.75} opacity={0.5} />
      </svg>
      <span className="relative flex items-center justify-center text-ink" style={{ color: ring }}>
        {children}
      </span>
    </span>
  );
}
