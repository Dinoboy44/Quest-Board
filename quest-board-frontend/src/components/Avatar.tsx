import { Seal } from "./Seal";
import { colorForUsername } from "../lib/progression";

interface AvatarProps {
  name: string;
  color?: string;
  size?: number;
  level?: number;
  ring?: boolean;
}

function initials(name: string) {
  return name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function Avatar({ name, color, size = 44, level, ring = false }: AvatarProps) {
  const bg = color ?? colorForUsername(name);
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        className={`flex h-full w-full items-center justify-center rounded-full font-display text-sm font-semibold text-charcoal-950 ${ring ? "ring-2 ring-bronze/60 ring-offset-2 ring-offset-charcoal-900" : ""}`}
        style={{ backgroundColor: bg, fontSize: size * 0.36 }}
      >
        {initials(name)}
      </span>
      {level !== undefined && (
        <span className="absolute -bottom-1.5 -right-1.5">
          <Seal tone="bronze" size={Math.max(20, size * 0.42)}>
            <span className="font-mono font-semibold" style={{ fontSize: Math.max(9, size * 0.19) }}>
              {level}
            </span>
          </Seal>
        </span>
      )}
    </span>
  );
}
