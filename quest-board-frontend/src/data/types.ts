/**
 * These types mirror the actual backend response shapes (schemas.py), not an
 * idealized frontend model. Where the frontend wants something the backend
 * doesn't provide (difficulty, level, XP, achievements, skills/category), that
 * is computed client-side in lib/progression.ts and clearly kept separate from
 * these API-backed types. See ARCHITECTURE.md for the full mapping.
 */

export type QuestStatus = "Open" | "In Progress" | "Completed" | "Cancelled";
export type ClaimStatus = "Applied" | "Rejected" | "Accepted";

/** GET /users/me, GET /users/{id} → UserOut */
export interface User {
  id: number;
  username: string;
  /** Backend column is FLOAT; schema types it as int. Treat as a number and
   *  format defensively (see formatReputation in lib/progression.ts). */
  reputation: number;
}

/** QuestOut */
export interface Quest {
  id: number;
  title: string;
  description: string;
  reward: number;
  status: QuestStatus;
  created_at: string; // ISO datetime
  deadline: string; // ISO datetime
  poster_id: number;
  claimer_id: number | null;
}

/** GET /quests/ → QuestPage */
export interface QuestPage {
  total: number;
  items: Quest[];
}

/** ClaimOut */
export interface Claim {
  id: number;
  quest_id: number;
  user_id: number;
  status: ClaimStatus;
}

/** ReviewOut */
export interface Review {
  review_id: number;
  review: string;
  quest_id: number;
  reviewer_id: number;
  reviewee_id: number;
  rating: number;
}

/**
 * Cosmetic-only difficulty tier, derived client-side from reward size.
 * Not a backend field — never sent to or received from the API.
 */
export type Difficulty = "novice" | "adept" | "veteran" | "master" | "legendary";
