import type { Difficulty, QuestStatus } from "../data/types";

// ---------------------------------------------------------------------------
// Backend-derived display metadata (status is a real field; difficulty is not)
// ---------------------------------------------------------------------------

export const STATUS_META: Record<QuestStatus, { label: string; dot: string; text: string }> = {
  Open: { label: "Open", dot: "bg-verdigris-light", text: "text-verdigris-light" },
  "In Progress": { label: "In Progress", dot: "bg-bronze-light", text: "text-bronze-light" },
  Completed: { label: "Completed", dot: "bg-ink-dim", text: "text-ink-dim" },
  Cancelled: { label: "Cancelled", dot: "bg-crimson-light", text: "text-crimson-light" },
};

/**
 * Difficulty is NOT a backend field — the API has no such column. This is a
 * purely cosmetic tier derived from reward size so quest cards keep some
 * visual variety. It is never sent to the API and never read from it.
 */
export function computeDifficulty(reward: number): Difficulty {
  if (reward < 300) return "novice";
  if (reward < 800) return "adept";
  if (reward < 2000) return "veteran";
  if (reward < 4000) return "master";
  return "legendary";
}

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; order: number; color: string; textColor: string; ring: string }
> = {
  novice: { label: "Novice", order: 1, color: "bg-verdigris/15", textColor: "text-verdigris-light", ring: "ring-verdigris/30" },
  adept: { label: "Adept", order: 2, color: "bg-bronze/15", textColor: "text-bronze-light", ring: "ring-bronze/30" },
  veteran: { label: "Veteran", order: 3, color: "bg-bronze/20", textColor: "text-bronze-light", ring: "ring-bronze/40" },
  master: { label: "Master", order: 4, color: "bg-crimson/15", textColor: "text-crimson-light", ring: "ring-crimson/35" },
  legendary: { label: "Legendary", order: 5, color: "bg-crimson/20", textColor: "text-crimson-light", ring: "ring-crimson/50" },
};

// ---------------------------------------------------------------------------
// Cosmetic progression layer (level / XP / rank title)
//
// None of this exists in the backend's data model — there is no XP, level,
// or rank column anywhere in models.py. Rather than fake persistence, this
// is recomputed on every load from real numbers (completed quest count +
// total reward earned), so it's always an honest reflection of real data —
// it just isn't stored anywhere, and resets its "curve" fresh each session.
// If you later add real XP/level columns server-side, replace this section
// and read the real values from `User` instead.
// ---------------------------------------------------------------------------

const RANK_TITLES: { min: number; title: string }[] = [
  { min: 1, title: "Bronze Seeker" },
  { min: 5, title: "Iron Adventurer" },
  { min: 10, title: "Silver Hunter" },
  { min: 15, title: "Gold Vanguard" },
  { min: 20, title: "Veteran Warden" },
  { min: 26, title: "Legendary Warden" },
];

export function rankTitle(level: number): string {
  let title = RANK_TITLES[0].title;
  for (const r of RANK_TITLES) if (level >= r.min) title = r.title;
  return title;
}

export interface Progression {
  level: number;
  xp: number;
  xpForNextLevel: number;
  title: string;
}

export function computeProgression(completedQuestCount: number, totalRewardEarned: number): Progression {
  const level = 1 + Math.floor(completedQuestCount / 3) + Math.floor(totalRewardEarned / 5000);
  const xpForNextLevel = 1000;
  const questsIntoLevel = completedQuestCount % 3;
  const xp = Math.round((questsIntoLevel / 3) * xpForNextLevel);
  return { level, xp, xpForNextLevel, title: rankTitle(level) };
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

export function formatGold(amount: number): string {
  return new Intl.NumberFormat("en-US").format(amount);
}

/**
 * UserOut.reputation is typed `int` in the backend schema, but the DB column
 * is FLOAT and the review flow writes a rounded float (e.g. 4.33). Format
 * defensively so this renders sensibly whether the API actually returns an
 * int, a float, or something Pydantic coerced oddly.
 */
export function formatReputation(reputation: number): string {
  if (!Number.isFinite(reputation)) return "—";
  return Number.isInteger(reputation) ? reputation.toFixed(1) : reputation.toFixed(2);
}

export function daysUntil(dateIso: string): number {
  const diff = new Date(dateIso).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function formatDeadline(dateIso: string): string {
  const days = daysUntil(dateIso);
  if (days < 0) return "Past due";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  if (days <= 30) return `${days} days left`;
  return new Date(dateIso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function timeAgo(dateIso: string): string {
  const diffMs = Date.now() - new Date(dateIso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

// ---------------------------------------------------------------------------
// Avatars — the backend has no avatar/color field on User, so this derives a
// stable color from the username so the same person always renders the same
// color without storing anything.
// ---------------------------------------------------------------------------

const AVATAR_PALETTE = ["#C89A3B", "#4F7B6D", "#9B3A34", "#71A390", "#8F6C24", "#C1564C", "#365A4F", "#E3BE5C"];

export function colorForUsername(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash << 5) - hash + username.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}
