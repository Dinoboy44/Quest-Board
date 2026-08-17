import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { BadgeCheck, Briefcase, Star } from "lucide-react";
import { Layout } from "../components/Layout";
import { Avatar } from "../components/Avatar";
import { XPBar } from "../components/XPBar";
import { Skeleton } from "../components/Skeleton";
import { ApiError, fetchMyQuests, fetchReviewsForUser, fetchUserById } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { Quest, Review, User } from "../data/types";
import { computeProgression, formatGold, formatReputation } from "../lib/progression";
import { useToast } from "../context/ToastContext";

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={13} className={i < Math.round(rating) ? "fill-bronze-light text-bronze-light" : "text-charcoal-500"} />
      ))}
    </div>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const { push } = useToast();

  const profileId = id ? Number(id) : me?.id;
  const isOwnProfile = !!me && profileId === me.id;

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [quests, setQuests] = useState<{ posted: Quest[]; claimed: Quest[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);
    Promise.all([fetchUserById(profileId), fetchReviewsForUser(profileId), fetchMyQuests(profileId)])
      .then(([u, r, q]) => {
        setProfileUser(u);
        setReviews(r);
        setQuests(q);
      })
      .catch((err) => {
        push({ variant: "error", title: "Couldn't load profile", message: err instanceof ApiError ? err.message : undefined });
      })
      .finally(() => setLoading(false));
  }, [profileId, push]);

  if (loading || !profileUser || !quests) {
    return (
      <Layout>
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    );
  }

  const completed = quests.claimed.filter((q) => q.status === "Completed");
  const totalRewardEarned = completed.reduce((sum, q) => sum + q.reward, 0);
  const progression = computeProgression(completed.length, totalRewardEarned);
  const ratingAvg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 texture-grain sm:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <Avatar name={profileUser.username} size={88} level={progression.level} />
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <h1 className="font-display text-2xl font-semibold text-ink">{profileUser.username}</h1>
                  <BadgeCheck size={16} className="text-bronze-light" />
                </div>
                <p className="mb-2 text-sm text-ink-faint">{progression.title}{isOwnProfile && " · This is you"}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-ink-faint">
                  <span className="flex items-center gap-1"><Briefcase size={13} /> {completed.length} quests completed</span>
                  <span className="flex items-center gap-1"><Briefcase size={13} /> {quests.posted.length} quests posted</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-sm bg-charcoal-700 px-4 py-2.5">
              <StarRow rating={ratingAvg} />
              <span className="font-mono text-sm text-ink">{formatReputation(profileUser.reputation)}</span>
              <span className="text-xs text-ink-faint">({reviews.length})</span>
            </div>
          </div>

          <div className="mt-6 max-w-sm">
            <div className="mb-1.5 flex items-center justify-between text-xs text-ink-faint">
              <span>Level {progression.level}</span>
              <span>{progression.xp} / {progression.xpForNextLevel} XP</span>
            </div>
            <XPBar current={progression.xp} target={progression.xpForNextLevel} height={7} />
            <p className="mt-1.5 text-xs text-ink-faint">Cosmetic, computed from completed quests — not a backend field.</p>
          </div>
        </motion.section>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-6">
            {/* Reviews */}
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-ink">Reviews</h2>
              <div className="space-y-3">
                {reviews.map((r) => (
                  <ReviewCard key={r.review_id} review={r} />
                ))}
                {reviews.length === 0 && (
                  <p className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-5 text-sm text-ink-faint">
                    No reviews yet.
                  </p>
                )}
              </div>
            </section>

            {/* Completed quests */}
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-ink">Completed quests</h2>
              <div className="divide-y divide-parchment-400/10 rounded-md border border-parchment-400/15 bg-charcoal-800">
                {completed.map((q) => (
                  <div key={q.id} className="flex items-center justify-between gap-4 p-4">
                    <p className="truncate text-sm font-medium text-ink">{q.title}</p>
                    <span className="shrink-0 font-mono text-sm text-bronze-light">{formatGold(q.reward)} GLD</span>
                  </div>
                ))}
                {completed.length === 0 && <p className="p-5 text-sm text-ink-faint">No completed quests yet.</p>}
              </div>
            </section>
          </div>

          <div className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-4">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-ink-faint">About reputation</p>
            <p className="text-xs leading-relaxed text-ink-faint">
              Reputation is computed server-side as the average rating across every review this user has ever
              received, recalculated on each new review.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-5">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs text-ink-faint">From user #{review.reviewer_id} · Quest #{review.quest_id}</p>
        <StarRow rating={review.rating} />
      </div>
      <p className="text-sm leading-relaxed text-ink-dim">{review.review}</p>
    </div>
  );
}
