/**
 * Real API client for the Quest Board backend (FastAPI).
 *
 * Base URL comes from VITE_API_URL (see .env.example). Every function here
 * matches an actual documented endpoint — see ARCHITECTURE.md for the full
 * endpoint-by-endpoint mapping, including the known backend bugs/gaps noted
 * below (they are NOT worked around here; the frontend calls the real
 * endpoint and surfaces whatever the backend actually returns).
 */
import type { Claim, ClaimStatus, Quest, QuestPage, QuestStatus, Review, User } from "../data/types";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://127.0.0.1:8000";

const TOKEN_KEY = "qb_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export interface JwtPayload {
  sub?: string; // username
  id?: number; // user id
  exp?: number;
}

/** Decodes (does not verify) the JWT payload — verification happens server-side. */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(normalized)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const isFormBody = options.body instanceof URLSearchParams;

  const headers: Record<string, string> = {
    ...(options.body && !isFormBody ? { "Content-Type": "application/json" } : {}),
    ...(isFormBody ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) ?? {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  let body: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      // Non-JSON body (shouldn't normally happen against this API)
    }
  }

  if (!res.ok) {
    const detail = extractDetail(body, res.status);
    throw new ApiError(res.status, detail);
  }

  return body as T;
}

function extractDetail(body: unknown, status: number): string {
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      // FastAPI/Pydantic validation error array: [{ msg: string, ... }]
      return detail
        .map((d) => (d && typeof d === "object" && "msg" in d ? String((d as { msg: unknown }).msg) : JSON.stringify(d)))
        .join("; ");
    }
  }
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  if (status === 500) return "An unexpected error occurred. Please try again later.";
  return `Request failed (${status})`;
}

// ---------------------------------------------------------------------------
// Auth — POST /auth/createuser, POST /auth/token
// ---------------------------------------------------------------------------

/**
 * Registers a new user. Rate-limited 5/min server-side.
 *
 * NOTE (backend gap, not a frontend workaround): /auth/createuser has no
 * response_model set, so it may return the raw User row — including
 * hashed_password — in the JSON body. We deliberately ignore/discard the
 * response body here rather than trust its shape. Flag this to the backend
 * owner; it should not be relied on or displayed.
 */
export async function registerUser(username: string, password: string): Promise<void> {
  await apiFetch<unknown>("/auth/createuser", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

/**
 * Logs in via OAuth2 password flow (form-encoded, not JSON). Stores the
 * returned JWT and returns the decoded { id, username } from its payload —
 * there is no separate "who am I" field in the token response itself.
 */
export async function loginUser(username: string, password: string): Promise<{ id: number; username: string }> {
  const form = new URLSearchParams();
  form.set("username", username);
  form.set("password", password);

  const res = await apiFetch<{ access_token: string; token_type: string }>("/auth/token", {
    method: "POST",
    body: form,
  });

  setToken(res.access_token);
  const payload = decodeJwt(res.access_token);
  if (!payload?.id || !payload?.sub) {
    throw new ApiError(500, "Logged in, but couldn't read the session token. Contact the backend owner.");
  }
  return { id: payload.id, username: payload.sub };
}

export function logoutUser(): void {
  clearToken();
}

// ---------------------------------------------------------------------------
// Users — /users
// ---------------------------------------------------------------------------

export async function fetchMe(): Promise<User> {
  return apiFetch<User>("/users/me");
}

export async function fetchUserById(id: number): Promise<User> {
  return apiFetch<User>(`/users/${id}`);
}

export interface LeaderboardEntry {
  id: number;
  username: string;
  reputation: number;
  completed_quests: number;
}

export interface LeaderboardPage {
  total: number;
  items: LeaderboardEntry[];
}

export async function fetchLeaderboard(
  skip = 0,
  limit = 50
): Promise<LeaderboardPage> {
  const qs = new URLSearchParams();
  qs.set("skip", String(skip));
  qs.set("limit", String(limit));

  return apiFetch<LeaderboardPage>(`/users/?${qs.toString()}`);
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiFetch<void>("/users/me/password", {
    method: "PATCH",
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
}

// Small cache so list views don't re-fetch the same poster/claimer repeatedly.
// Cleared on full page reload; not persisted.
const userCache = new Map<number, User>();
const userInFlight = new Map<number, Promise<User>>();

export async function getCachedUser(id: number): Promise<User> {
  const cached = userCache.get(id);
  if (cached) return cached;
  const inFlight = userInFlight.get(id);
  if (inFlight) return inFlight;

  const promise = fetchUserById(id)
    .then((u) => {
      userCache.set(id, u);
      userInFlight.delete(id);
      return u;
    })
    .catch((err) => {
      userInFlight.delete(id);
      throw err;
    });
  userInFlight.set(id, promise);
  return promise;
}

// ---------------------------------------------------------------------------
// Quests — /quests
// ---------------------------------------------------------------------------

export interface QuestListParams {
  skip?: number;
  limit?: number;
  status?: QuestStatus;
}

export async function fetchQuests(params: QuestListParams = {}): Promise<QuestPage> {
  const qs = new URLSearchParams();
  if (params.skip !== undefined) qs.set("skip", String(params.skip));
  if (params.limit !== undefined) qs.set("limit", String(params.limit));
  if (params.status) qs.set("status_filter", params.status);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiFetch<QuestPage>(`/quests/${suffix}`);
}

export async function fetchQuestById(id: number): Promise<Quest> {
  return apiFetch<Quest>(`/quests/${id}`);
}

/**
 * The backend has no poster_id/claimer_id query param on GET /quests/ (and
 * no /users/me/quests endpoint), so there is no server-side way to ask for
 * "my quests" directly. This fetches a broad page and filters client-side.
 * Fine for a small/demo dataset; ask the backend owner for a real filter
 * (or a dedicated endpoint) before relying on this at real scale — quests
 * beyond the fetched page simply won't be considered.
 */
export async function fetchMyQuests(userId: number, limit = 200): Promise<{ posted: Quest[]; claimed: Quest[] }> {
  const page = await fetchQuests({ limit });
  return {
    posted: page.items.filter((q) => q.poster_id === userId),
    claimed: page.items.filter((q) => q.claimer_id === userId),
  };
}

export interface CreateQuestInput {
  title: string;
  description: string;
  reward: number;
  deadline: string; // ISO datetime
}

export async function createQuest(input: CreateQuestInput): Promise<Quest> {
  return apiFetch<Quest>("/quests/", { method: "POST", body: JSON.stringify(input) });
}

export interface UpdateQuestInput {
  title?: string;
  description?: string;
  reward?: number;
  deadline?: string;
  /**
   * The backend does NOT validate status transitions on this endpoint — a
   * poster can PATCH status straight to Completed/Cancelled, bypassing the
   * claimer/reputation side effects that POST /quests/{id}/complete triggers.
   * The frontend intentionally never exposes a raw status dropdown for this
   * reason; use completeQuest() for marking a quest done.
   */
  status?: QuestStatus;
}

export async function updateQuest(id: number, input: UpdateQuestInput): Promise<Quest> {
  return apiFetch<Quest>(`/quests/${id}`, { method: "PATCH", body: JSON.stringify(input) });
}

/** Poster-only. Requires the quest to be In Progress with a non-null claimer_id (400 otherwise). */
export async function completeQuest(id: number): Promise<Quest> {
  return apiFetch<Quest>(`/quests/${id}/complete`, { method: "POST" });
}

/** Poster-only. No status guard server-side — can delete a quest with active claims (cascade deletes them). */
export async function deleteQuest(id: number): Promise<void> {
  await apiFetch<void>(`/quests/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// Claims — /claims
// ---------------------------------------------------------------------------

/**
 * Applies to a quest. Blocked server-side (400) for: your own quest, a
 * non-Open quest, or a duplicate Applied/Accepted claim. A prior Rejected
 * claim is flipped back to Applied instead of erroring.
 */
export async function createClaim(questId: number): Promise<Claim> {
  return apiFetch<Claim>("/claims/", { method: "POST", body: JSON.stringify({ quest_id: questId }) });
}

/** Poster-only. Returns every claim on the quest regardless of status. */
export async function fetchClaimsForQuest(questId: number): Promise<Claim[]> {
  return apiFetch<Claim[]>(`/claims/quest/${questId}`);
}

/**
 * ⚠️ Confirmed broken server-side: crud.my_claims treats current_user as a
 * dict (`current_user['user_id']`) when it's actually a SQLAlchemy model
 * instance, so this raises a TypeError → the global handler turns it into a
 * 500 on every call. This function calls the real endpoint as documented and
 * will throw an ApiError(500, ...) until the backend is fixed — it is NOT
 * worked around here. Callers should catch and degrade gracefully (see
 * MyQuests.tsx and QuestDetails.tsx) rather than assume this succeeds.
 */
export async function fetchMyClaims(): Promise<Claim[]> {
  return apiFetch<Claim[]>("/claims/mine");
}

/**
 * Poster-only. Accepting sets quest.claimer_id + status "In Progress" and
 * auto-rejects every other Applied claim on the quest, server-side, in one
 * transaction. No guard against re-accepting/re-rejecting an already-decided
 * claim, or accepting on a non-Open quest — the backend will overwrite
 * claimer_id again if you call this out of order.
 */
export async function updateClaimStatus(claimId: number, status: ClaimStatus): Promise<Claim> {
  return apiFetch<Claim>(`/claims/${claimId}`, { method: "PATCH", body: JSON.stringify({ status }) });
}

// ---------------------------------------------------------------------------
// Reviews — /reviews
// ---------------------------------------------------------------------------

export interface CreateReviewInput {
  quest_id: number;
  reviewee_id: number;
  review: string;
  rating: number; // 1-5
}

/**
 * Requires: quest Completed, reviewer is the quest's poster or claimer,
 * reviewee is the other participant, one review per reviewer per quest.
 * On success the backend recomputes reviewee.reputation as the average of
 * ALL reviews they've ever received (not just this quest).
 */
export async function createReview(input: CreateReviewInput): Promise<Review> {
  return apiFetch<Review>("/reviews/", { method: "POST", body: JSON.stringify(input) });
}

/** Public. All reviews ever received by this user, no pagination. */
export async function fetchReviewsForUser(userId: number): Promise<Review[]> {
  return apiFetch<Review[]>(`/reviews/user/${userId}`);
}
