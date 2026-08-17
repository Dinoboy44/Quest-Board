import { Info, Lock, Star, Target, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { Layout } from "../components/Layout";
import { Avatar } from "../components/Avatar";
import { XPBar } from "../components/XPBar";
import { Seal } from "../components/Seal";
import { Skeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { formatReputation } from "../lib/progression";

interface AchievementDef {
  id: string;
  title: string;
  description: string;
  tier: "bronze" | "silver" | "gold";
  current: number;
  target: number;
}

export default function Achievements() {
  const { user, myQuests, progression } = useAuth();

  if (!user || !myQuests || !progression) {
    return (
      <Layout>
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </Layout>
    );
  }

  const completed = myQuests.claimed.filter((q) => q.status === "Completed");
  const totalRewardEarned = completed.reduce((sum, q) => sum + q.reward, 0);
  const postedCount = myQuests.posted.length;

  const achievements: AchievementDef[] = [
    { id: "a-1", title: "First Contract", description: "Complete your first quest.", tier: "bronze", current: completed.length, target: 1 },
    { id: "a-2", title: "Ten Seals Earned", description: "Complete 10 quests.", tier: "bronze", current: completed.length, target: 10 },
    { id: "a-3", title: "Guild Regular", description: "Complete 25 quests.", tier: "silver", current: completed.length, target: 25 },
    { id: "a-4", title: "Master of the Craft", description: "Complete 50 quests.", tier: "gold", current: completed.length, target: 50 },
    { id: "a-5", title: "Trusted Hand", description: "Reach a reputation of 4.5 or higher.", tier: "gold", current: Math.round(user.reputation * 10), target: 45 },
    { id: "a-6", title: "Guild Sponsor", description: "Post 5 quests of your own.", tier: "silver", current: postedCount, target: 5 },
    { id: "a-7", title: "High Roller", description: "Earn 5,000 total gold from completed quests.", tier: "gold", current: totalRewardEarned, target: 5000 },
  ];

  const unlocked = achievements.filter((a) => a.current >= a.target);
  const locked = achievements.filter((a) => a.current < a.target);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-2 rounded-md border border-bronze/20 bg-bronze/5 px-4 py-3 text-xs text-ink-dim">
          <Info size={14} className="mt-0.5 shrink-0 text-bronze-light" />
          Levels, XP, and achievements are a cosmetic layer computed from your real quest history — the backend
          has no XP/level/achievement columns. Nothing here is stored; it's recalculated from your completed
          quests, postings, and reputation every time this page loads.
        </div>

        {/* Progression header */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10 rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 texture-grain sm:p-8"
        >
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
            <Avatar name={user.username} size={80} level={progression.level} />
            <div className="flex-1">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-bronze-light">Current rank</p>
                  <h1 className="font-display text-2xl font-semibold text-ink">{progression.title}</h1>
                </div>
                <p className="font-mono text-sm text-ink-faint">
                  Level {progression.level} <span className="mx-1">→</span> Level {progression.level + 1}
                </p>
              </div>
              <XPBar current={progression.xp} target={progression.xpForNextLevel} height={9} showLabel />
            </div>
          </div>
        </motion.section>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <StatBlock icon={Trophy} label="Badges earned" value={`${unlocked.length} / ${achievements.length}`} />
          <StatBlock icon={Target} label="Quests completed" value={String(completed.length)} />
          <StatBlock icon={Star} label="Reputation" value={formatReputation(user.reputation)} />
        </div>

        {/* Unlocked */}
        <section className="mb-10">
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">Unlocked</h2>
          {unlocked.length === 0 ? (
            <p className="text-sm text-ink-faint">Complete your first quest to start unlocking badges.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {unlocked.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.3) }}
                  className="flex items-start gap-4 rounded-md border border-parchment-400/15 bg-charcoal-800 p-5"
                >
                  <Seal tone={a.tier === "gold" ? "bronze" : "silver"} size={48}>
                    <Trophy size={20} />
                  </Seal>
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-ink">{a.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">{a.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Locked */}
        <section>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink">In progress</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {locked.map((a) => (
              <div key={a.id} className="rounded-md border border-parchment-400/10 bg-charcoal-800/50 p-5">
                <div className="mb-3 flex items-start gap-4">
                  <Seal tone="muted" size={48}>
                    <Lock size={16} />
                  </Seal>
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-ink-dim">{a.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">{a.description}</p>
                  </div>
                </div>
                <div className="mb-1 flex items-center justify-between text-[11px] text-ink-faint">
                  <span>Progress</span>
                  <span>{Math.min(a.current, a.target)} / {a.target}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-charcoal-700">
                  <div
                    className="h-full rounded-full bg-ink-faint/50"
                    style={{ width: `${Math.min(100, (a.current / a.target) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}

function StatBlock({ icon: Icon, label, value }: { icon: typeof Trophy; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-parchment-400/15 bg-charcoal-800 p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-charcoal-700 text-bronze-light">
        <Icon size={17} />
      </span>
      <div>
        <p className="font-display text-lg font-semibold text-ink">{value}</p>
        <p className="text-[11px] uppercase tracking-wider text-ink-faint">{label}</p>
      </div>
    </div>
  );
}
