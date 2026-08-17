import { Swords } from "lucide-react";
import type { Difficulty } from "../data/types";
import { DIFFICULTY_META } from "../lib/progression";

const PIP_COUNT: Record<Difficulty, number> = {
  novice: 1,
  adept: 2,
  veteran: 3,
  master: 4,
  legendary: 5,
};

export function DifficultyBadge({ difficulty, compact = false }: { difficulty: Difficulty; compact?: boolean }) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-[11px] font-medium uppercase tracking-wider ring-1 ${meta.color} ${meta.textColor} ${meta.ring}`}
      title={`${meta.label} difficulty`}
    >
      <Swords size={11} strokeWidth={2.25} />
      {!compact && meta.label}
      {compact && (
        <span className="flex gap-0.5" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <span
              key={i}
              className={`h-1 w-1 rounded-full ${i < PIP_COUNT[difficulty] ? "bg-current" : "bg-current opacity-20"}`}
            />
          ))}
        </span>
      )}
    </span>
  );
}
