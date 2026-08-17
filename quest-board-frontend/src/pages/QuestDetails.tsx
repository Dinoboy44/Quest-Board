import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  Pencil,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { Layout } from "../components/Layout";
import { Button } from "../components/Button";
import { DifficultyBadge } from "../components/DifficultyBadge";
import { StatusBadge } from "../components/StatusBadge";
import { Avatar } from "../components/Avatar";
import { QuestCardSkeleton } from "../components/Skeleton";
import {
  ApiError,
  completeQuest,
  createClaim,
  createReview,
  deleteQuest,
  fetchClaimsForQuest,
  fetchQuestById,
  updateClaimStatus,
  updateQuest,
} from "../lib/api";
import type { Claim, ClaimStatus, Quest } from "../data/types";
import { computeDifficulty, daysUntil, formatDeadline, formatGold, formatReputation, timeAgo } from "../lib/progression";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { useUser } from "../hooks/useUser";

export default function QuestDetails() {
  const { id } = useParams();
  const questId = Number(id);
  const navigate = useNavigate();
  const { push } = useToast();
  const { user } = useAuth();

  const [quest, setQuest] = useState<Quest | null | undefined>(undefined);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(() => {
    if (!Number.isFinite(questId)) return;
    fetchQuestById(questId)
      .then(setQuest)
      .catch((err) => {
        setQuest(null);
        if (!(err instanceof ApiError && err.status === 404)) {
          push({ variant: "error", title: "Couldn't load this quest", message: err instanceof ApiError ? err.message : undefined });
        }
      });
  }, [questId, push]);

  useEffect(() => {
    setQuest(undefined);
    load();
  }, [load]);

  const { user: poster } = useUser(quest?.poster_id ?? null);
  const { user: claimer } = useUser(quest?.claimer_id ?? null);

  if (quest === undefined) {
    return (
      <Layout>
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <QuestCardSkeleton />
        </div>
      </Layout>
    );
  }

  if (quest === null) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl font-semibold text-ink">Quest not found</h1>
          <p className="mt-2 text-sm text-ink-faint">This contract may have been removed or never existed.</p>
          <Link to="/quests" className="mt-6 inline-block">
            <Button variant="secondary">Back to the Quest Board</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const isPoster = user?.id === quest.poster_id;
  const isClaimer = user?.id === quest.claimer_id;
  const isCritical = quest.status === "Open" && daysUntil(quest.deadline) <= 3;

  const handleDelete = async () => {
    if (!confirm("Delete this quest? This cannot be undone, and will also remove its claims and reviews.")) return;
    setActionLoading(true);
    try {
      await deleteQuest(quest.id);
      push({ variant: "success", title: "Quest deleted" });
      navigate("/my-quests");
    } catch (err) {
      push({ variant: "error", title: "Couldn't delete quest", message: err instanceof ApiError ? err.message : undefined });
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    setActionLoading(true);
    try {
      const updated = await completeQuest(quest.id);
      setQuest(updated);
      push({ variant: "xp", title: "Quest marked complete", message: "The claimer's reputation can now be updated with a review." });
    } catch (err) {
      push({ variant: "error", title: "Couldn't complete quest", message: err instanceof ApiError ? err.message : undefined });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Layout>
      <div className="border-b border-parchment-400/10 bg-charcoal-900/40">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-ink-faint transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} />
            Back
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-faint">Quest #{quest.id}</span>
              <span className="text-ink-faint">·</span>
              <StatusBadge status={quest.status} />
            </div>

            <h1 className="mb-4 text-balance font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              {quest.title}
            </h1>

            <div className="mb-8 flex flex-wrap items-center gap-4 rounded-md border border-parchment-400/15 bg-charcoal-800 p-5">
              <div className="flex items-center gap-2.5">
                <Coins size={20} className="text-bronze-light" />
                <p className="font-mono text-lg font-semibold text-bronze-light">{formatGold(quest.reward)} GLD</p>
              </div>
              <div className="hidden h-8 w-px bg-parchment-400/15 sm:block" />
              <DifficultyBadge difficulty={computeDifficulty(quest.reward)} />
              <div className="hidden h-8 w-px bg-parchment-400/15 sm:block" />
              <div className={`flex items-center gap-1.5 text-sm ${isCritical ? "text-crimson-light" : "text-ink-dim"}`}>
                <Clock size={15} />
                {formatDeadline(quest.deadline)}
              </div>
            </div>

            <section className="mb-8">
              <h2 className="mb-3 font-display text-lg font-semibold text-ink">Description</h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-dim">{quest.description}</p>
            </section>

            {isPoster && quest.status === "Open" && <ClaimsPanel quest={quest} onQuestUpdated={setQuest} />}

            {quest.status === "Completed" && (isPoster || isClaimer) && (
              <ReviewPanel quest={quest} isPoster={isPoster} />
            )}
          </motion.div>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="space-y-5 lg:sticky lg:top-24 lg:self-start"
          >
            <div className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-5">
              <PrimaryAction
                quest={quest}
                isPoster={isPoster}
                isClaimer={isClaimer}
                loading={actionLoading}
                onComplete={handleComplete}
                onApplied={load}
                push={push}
              />

              {isPoster && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <EditQuestButton quest={quest} onUpdated={setQuest} />
                  <Button variant="danger" size="sm" onClick={handleDelete} loading={actionLoading}>
                    <Trash2 size={13} /> Delete
                  </Button>
                </div>
              )}

              <div className="mt-4 space-y-2.5 border-t border-parchment-400/10 pt-4 text-xs text-ink-faint">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><CalendarClock size={13} /> Posted</span>
                  <span className="text-ink-dim">{timeAgo(quest.created_at)}</span>
                </div>
                {quest.claimer_id && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5"><Users size={13} /> Claimed by</span>
                    <span className="text-ink-dim">{claimer?.username ?? `#${quest.claimer_id}`}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-5">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-ink-faint">Posted by</p>
              {poster ? (
                <Link to={`/profile/${poster.id}`} className="flex items-center gap-3 group">
                  <Avatar name={poster.username} size={44} />
                  <div>
                    <p className="flex items-center gap-1 text-sm font-medium text-ink group-hover:text-bronze-light">
                      {poster.username}
                      <BadgeCheck size={13} className="text-bronze-light" />
                    </p>
                    <p className="text-xs text-ink-faint">Reputation {formatReputation(poster.reputation)}</p>
                  </div>
                </Link>
              ) : (
                <p className="text-sm text-ink-faint">Poster #{quest.poster_id}</p>
              )}
            </div>
          </motion.aside>
        </div>
      </div>
    </Layout>
  );
}

// ---------------------------------------------------------------------------
// Primary action — differs by quest status and the viewer's relationship to it
// ---------------------------------------------------------------------------

function PrimaryAction({
  quest,
  isPoster,
  isClaimer,
  loading,
  onComplete,
  onApplied,
  push,
}: {
  quest: Quest;
  isPoster: boolean;
  isClaimer: boolean;
  loading: boolean;
  onComplete: () => void;
  onApplied: () => void;
  push: ReturnType<typeof useToast>["push"];
}) {
  const [applying, setApplying] = useState(false);

  const handleApply = async () => {
    setApplying(true);
    try {
      await createClaim(quest.id);
      push({ variant: "success", title: "Application submitted", message: "The poster will review your claim." });
      onApplied();
    } catch (err) {
      push({
        variant: "error",
        title: "Couldn't apply",
        message: err instanceof ApiError ? err.message : "Something went wrong.",
      });
    } finally {
      setApplying(false);
    }
  };

  if (quest.status === "Open") {
    if (isPoster) {
      return (
        <div className="rounded-sm border border-bronze/30 bg-bronze/5 px-4 py-3 text-sm text-ink-dim">
          Review applicants below and accept one to move this quest into progress.
        </div>
      );
    }
    return (
      <Button size="lg" fullWidth loading={applying} onClick={handleApply}>
        Apply to Quest
      </Button>
    );
  }

  if (quest.status === "In Progress") {
    if (isPoster) {
      return (
        <Button size="lg" fullWidth loading={loading} onClick={onComplete}>
          Mark Quest Complete
        </Button>
      );
    }
    if (isClaimer) {
      return (
        <div className="flex items-center justify-center gap-2 rounded-sm border border-bronze/30 bg-bronze/5 py-3.5 text-sm font-medium text-bronze-light">
          In progress — awaiting completion
        </div>
      );
    }
    return (
      <Button size="lg" fullWidth variant="secondary" disabled>
        Claimed by another adventurer
      </Button>
    );
  }

  if (quest.status === "Completed") {
    return (
      <div className="flex items-center justify-center gap-2 rounded-sm border border-verdigris/30 bg-verdigris/10 py-3.5 text-sm font-medium text-verdigris-light">
        <CheckCircle2 size={16} />
        Quest completed
      </div>
    );
  }

  return (
    <Button size="lg" fullWidth variant="secondary" disabled>
      Quest cancelled
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Claims management — poster only, only while the quest is Open
// ---------------------------------------------------------------------------

function ClaimsPanel({ quest, onQuestUpdated }: { quest: Quest; onQuestUpdated: (q: Quest) => void }) {
  const { push } = useToast();
  const [claims, setClaims] = useState<Claim[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [decidingId, setDecidingId] = useState<number | null>(null);

  const load = useCallback(() => {
    fetchClaimsForQuest(quest.id)
      .then(setClaims)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load applicants."));
  }, [quest.id]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (claimId: number, status: ClaimStatus) => {
    setDecidingId(claimId);
    try {
      await updateClaimStatus(claimId, status);
      push({
        variant: status === "Accepted" ? "success" : "info",
        title: status === "Accepted" ? "Applicant accepted" : "Applicant rejected",
        message:
          status === "Accepted"
            ? "The quest is now In Progress. Every other applicant was automatically rejected."
            : undefined,
      });
      load();
      if (status === "Accepted") {
        const updated = await fetchQuestByIdSafe(quest.id);
        if (updated) onQuestUpdated(updated);
      }
    } catch (err) {
      push({ variant: "error", title: "Couldn't update applicant", message: err instanceof ApiError ? err.message : undefined });
    } finally {
      setDecidingId(null);
    }
  };

  return (
    <section className="mb-8">
      <h2 className="mb-3 font-display text-lg font-semibold text-ink">Applicants</h2>
      {error && <p className="text-sm text-crimson-light">{error}</p>}
      {!error && claims === null && <p className="text-sm text-ink-faint">Loading applicants…</p>}
      {claims && claims.length === 0 && (
        <p className="text-sm text-ink-faint">No one has applied yet.</p>
      )}
      {claims && claims.length > 0 && (
        <div className="divide-y divide-parchment-400/10 rounded-md border border-parchment-400/15 bg-charcoal-800">
          {claims.map((claim) => (
            <ClaimRow key={claim.id} claim={claim} deciding={decidingId === claim.id} onDecide={decide} />
          ))}
        </div>
      )}
    </section>
  );
}

function ClaimRow({
  claim,
  deciding,
  onDecide,
}: {
  claim: Claim;
  deciding: boolean;
  onDecide: (claimId: number, status: ClaimStatus) => void;
}) {
  const { user: applicant } = useUser(claim.user_id);
  const isPending = claim.status === "Applied";

  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-3">
        <Avatar name={applicant?.username ?? `User #${claim.user_id}`} size={36} />
        <div>
          <p className="text-sm font-medium text-ink">{applicant?.username ?? `User #${claim.user_id}`}</p>
          <p className={`text-xs ${claim.status === "Accepted" ? "text-verdigris-light" : claim.status === "Rejected" ? "text-crimson-light" : "text-ink-faint"}`}>
            {claim.status}
          </p>
        </div>
      </div>
      {isPending ? (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" loading={deciding} onClick={() => onDecide(claim.id, "Rejected")}>
            Reject
          </Button>
          <Button size="sm" loading={deciding} onClick={() => onDecide(claim.id, "Accepted")}>
            Accept
          </Button>
        </div>
      ) : (
        <span className="text-xs text-ink-faint">Decided</span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Review panel — either participant, once Completed
// ---------------------------------------------------------------------------

function ReviewPanel({ quest, isPoster }: { quest: Quest; isPoster: boolean }) {
  const { push } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const revieweeId = isPoster ? quest.claimer_id : quest.poster_id;

  if (!revieweeId) return null;
  if (submitted) {
    return (
      <section className="mb-8 rounded-md border border-verdigris/30 bg-verdigris/5 p-5">
        <p className="text-sm text-verdigris-light">Review submitted. Thanks for keeping the guild's record honest.</p>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createReview({ quest_id: quest.id, reviewee_id: revieweeId, review: comment.trim(), rating });
      setSubmitted(true);
      push({ variant: "success", title: "Review submitted" });
    } catch (err) {
      push({ variant: "error", title: "Couldn't submit review", message: err instanceof ApiError ? err.message : undefined });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mb-8">
      <h2 className="mb-3 font-display text-lg font-semibold text-ink">Leave a review</h2>
      <form onSubmit={handleSubmit} className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-5">
        <div className="mb-3 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
              <Star size={20} className={n <= rating ? "fill-bronze-light text-bronze-light" : "text-charcoal-500"} />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How did it go?"
          rows={3}
          required
          className="mb-3 w-full rounded-sm border border-parchment-400/20 bg-charcoal-700 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-bronze/50 focus:outline-none"
        />
        <Button type="submit" loading={submitting}>
          Submit review
        </Button>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Edit quest (poster only) — deliberately does NOT expose a status control;
// see UpdateQuestInput in lib/api.ts for why.
// ---------------------------------------------------------------------------

function EditQuestButton({ quest, onUpdated }: { quest: Quest; onUpdated: (q: Quest) => void }) {
  const { push } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(quest.title);
  const [description, setDescription] = useState(quest.description);
  const [reward, setReward] = useState(String(quest.reward));
  const [saving, setSaving] = useState(false);

  if (!open) {
    return (
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <Pencil size={13} /> Edit
      </Button>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateQuest(quest.id, {
        title: title.trim(),
        description: description.trim(),
        reward: Number(reward),
      });
      onUpdated(updated);
      push({ variant: "success", title: "Quest updated" });
      setOpen(false);
    } catch (err) {
      push({ variant: "error", title: "Couldn't update quest", message: err instanceof ApiError ? err.message : undefined });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="col-span-2 space-y-2 rounded-sm border border-parchment-400/20 bg-charcoal-700 p-3">
      <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-sm border border-parchment-400/20 bg-charcoal-800 px-2.5 py-1.5 text-sm text-ink focus:border-bronze/50 focus:outline-none" />
      <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-sm border border-parchment-400/20 bg-charcoal-800 px-2.5 py-1.5 text-sm text-ink focus:border-bronze/50 focus:outline-none" />
      <input type="number" value={reward} onChange={(e) => setReward(e.target.value)} className="w-full rounded-sm border border-parchment-400/20 bg-charcoal-800 px-2.5 py-1.5 text-sm text-ink focus:border-bronze/50 focus:outline-none" />
      <div className="flex gap-2">
        <Button size="sm" loading={saving} onClick={handleSave}>Save</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  );
}

async function fetchQuestByIdSafe(id: number): Promise<Quest | null> {
  try {
    return await fetchQuestById(id);
  } catch {
    return null;
  }
}
