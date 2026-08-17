import type { QuestStatus } from "../data/types";
import { STATUS_META } from "../lib/progression";

export function StatusBadge({ status }: { status: QuestStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider ${meta.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
