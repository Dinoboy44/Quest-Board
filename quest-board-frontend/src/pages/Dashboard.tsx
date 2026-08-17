import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Coins, Compass, ScrollText } from "lucide-react";
import { Layout } from "../components/Layout";
import { Avatar } from "../components/Avatar";
import { XPBar } from "../components/XPBar";
import { DifficultyBadge } from "../components/DifficultyBadge";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Skeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { computeDifficulty, formatDeadline, formatGold, formatReputation } from "../lib/progression";

export default function Dashboard() {
  const { user, myQuests, progression } = useAuth();

  if (!user || !myQuests || !progression) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </Layout>
    );
  }

  const activeQuest = myQuests.claimed.find((q) => q.status === "In Progress");
  const completedQuests = myQuests.claimed.filter((q) => q.status === "Completed");
  const questsAwaitingReview = myQuests.posted.filter((q) => q.status === "Open");

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome + progression */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 texture-grain"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar name={user.username} size={64} level={progression.level} />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-bronze-light">{progression.title}</p>
                <h1 className="font-display text-2xl font-semibold text-ink">Welcome back, {user.username}</h1>
                <p className="mt-1 text-sm text-ink-faint">
                  {completedQuests.length} quests completed · {formatReputation(user.reputation)} reputation
                </p>
              </div>
            </div>
            <div className="w-full sm:w-64">
              <div className="mb-1.5 flex items-center justify-between text-xs text-ink-faint">
                <span>Level {progression.level}</span>
                <span>Level {progression.level + 1}</span>
              </div>
              <XPBar current={progression.xp} target={progression.xpForNextLevel} height={8} />
              <p className="mt-1.5 text-right font-mono text-[11px] text-ink-faint">
                Level and XP are a cosmetic layer computed from your completed quests — not stored on the backend.
              </p>
            </div>
          </div>
        </motion.section>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            {/* Current objective */}
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-ink">Current objective</h2>
              {activeQuest ? (
                <Link
                  to={`/quests/${activeQuest.id}`}
                  className="group block rounded-md border border-bronze/30 bg-gradient-to-br from-charcoal-800 to-charcoal-700 p-6 shadow-lift transition-all hover:border-bronze/50"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-bronze-light">
                      <Compass size={13} />
                      In progress
                    </span>
                    <DifficultyBadge difficulty={computeDifficulty(activeQuest.reward)} />
                  </div>
                  <h3 className="mb-2 font-display text-xl font-semibold text-ink transition-colors group-hover:text-bronze-light">
                    {activeQuest.title}
                  </h3>
                  <p className="mb-4 line-clamp-2 text-sm text-ink-dim">{activeQuest.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-mono text-sm text-bronze-light">
                      <Coins size={14} />
                      {formatGold(activeQuest.reward)} GLD
                    </span>
                    <span className="flex items-center gap-1 text-sm font-medium text-ink-dim transition-colors group-hover:text-ink">
                      View quest <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ) : (
                <EmptyState
                  icon={Compass}
                  title="No active quest"
                  description="You don't have a quest in progress. Apply to one from the board and wait for the poster to accept."
                  action={
                    <Link to="/quests">
                      <Button variant="secondary">Browse the board</Button>
                    </Link>
                  }
                />
              )}
            </section>

            {/* Quests needing your attention as a poster */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">Your open postings</h2>
                <Link to="/my-quests" className="text-xs font-medium text-bronze-light hover:text-bronze">
                  See all
                </Link>
              </div>
              {questsAwaitingReview.length === 0 ? (
                <p className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-4 text-sm text-ink-faint">
                  Nothing open right now — quests you post will show up here until you accept an applicant.
                </p>
              ) : (
                <div className="divide-y divide-parchment-400/10 rounded-md border border-parchment-400/15 bg-charcoal-800">
                  {questsAwaitingReview.map((q) => (
                    <Link key={q.id} to={`/quests/${q.id}`} className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-charcoal-700/60">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{q.title}</p>
                        <p className="mt-0.5 text-xs text-ink-faint">Open · {formatDeadline(q.deadline)}</p>
                      </div>
                      <span className="shrink-0 font-mono text-sm text-bronze-light">{formatGold(q.reward)} GLD</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-6">
            {/* Quest history */}
            <section className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-4">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-ink-faint">Quest history</p>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-sm bg-charcoal-700 py-3">
                  <p className="font-display text-lg font-semibold text-ink">{completedQuests.length}</p>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">Completed</p>
                </div>
                <div className="rounded-sm bg-charcoal-700 py-3">
                  <p className="font-display text-lg font-semibold text-ink">{formatReputation(user.reputation)}</p>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">Reputation</p>
                </div>
                <div className="rounded-sm bg-charcoal-700 py-3">
                  <p className="font-display text-lg font-semibold text-ink">{myQuests.posted.length}</p>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">Posted</p>
                </div>
                <div className="rounded-sm bg-charcoal-700 py-3">
                  <p className="font-display text-lg font-semibold text-ink">{myQuests.claimed.length}</p>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">Claimed</p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">Achievements</h2>
                <Link to="/achievements" className="text-xs font-medium text-bronze-light hover:text-bronze">
                  View all
                </Link>
              </div>
              <div className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-4">
                <p className="flex items-center gap-2 text-sm text-ink-faint">
                  <ScrollText size={15} className="text-bronze-light" />
                  Track badges and milestones on the Achievements page.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
