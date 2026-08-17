import { motion } from "framer-motion";

interface XPBarProps {
  current: number;
  target: number;
  height?: number;
  showLabel?: boolean;
}

export function XPBar({ current, target, height = 8, showLabel = false }: XPBarProps) {
  const pct = Math.min(100, Math.round((current / target) * 100));

  return (
    <div className="w-full">
      <div
        className="relative w-full overflow-hidden rounded-full bg-charcoal-700 ring-1 ring-inset ring-parchment-400/10"
        style={{ height }}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Experience progress"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-gradient-to-r from-bronze-dark via-bronze to-bronze-light"
        />
      </div>
      {showLabel && (
        <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-ink-faint">
          <span>{current.toLocaleString()} XP</span>
          <span>{target.toLocaleString()} XP</span>
        </div>
      )}
    </div>
  );
}
