import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Coins, ScrollText, ShieldCheck, Sparkles, Trophy, Users } from "lucide-react";
import { Layout } from "../components/Layout";
import { Button } from "../components/Button";
import { QuestCard } from "../components/QuestCard";
import { QuestCardSkeleton } from "../components/Skeleton";
import { Seal } from "../components/Seal";
import { fetchQuests } from "../lib/api";
import type { Quest } from "../data/types";
import { formatDeadline, formatGold } from "../lib/progression";

const STEPS = [
  { icon: Compass, title: "Discover a quest", body: "Browse open contracts by reward or deadline. Every posting is a real scope, not a vague job ad." },
  { icon: ScrollText, title: "Apply", body: "Apply to a quest that fits you. The poster reviews applicants and accepts the one they want." },
  { icon: Coins, title: "Deliver & get paid", body: "Once accepted, do the work outside the app. The poster marks the quest complete when it's done." },
  { icon: Trophy, title: "Build your name", body: "Completed quests raise your reputation — a record other posters can see before they hire you." },
];

export default function Landing() {
  const [featured, setFeatured] = useState<Quest[]>([]);
  const [openCount, setOpenCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuests({ status: "Open", limit: 50 })
      .then((page) => {
        setOpenCount(page.total);
        setFeatured([...page.items].sort((a, b) => b.reward - a.reward).slice(0, 3));
      })
      .catch(() => {
        setOpenCount(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const heroQuest = featured[0];

  return (
    <Layout marketing>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-parchment-400/10">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 70% 50% at 30% 0%, rgba(200,154,59,0.12), transparent), radial-gradient(ellipse 50% 40% at 90% 20%, rgba(107,38,33,0.1), transparent)",
          }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-8">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
              <span className="mb-5 inline-flex items-center gap-2 rounded-sm border border-bronze/30 bg-bronze/5 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-bronze-light">
                <Sparkles size={13} />
                Now welcoming new adventurers
              </span>
              <h1 className="text-balance font-display text-4xl font-semibold leading-[1.08] text-ink sm:text-5xl lg:text-6xl">
                Find your next quest.
                <br />
                Complete it. <span className="text-bronze-light">Build your reputation.</span>
              </h1>
              <p className="mt-6 max-w-lg text-balance text-base leading-relaxed text-ink-dim sm:text-lg">
                Quest Board is a freelance marketplace run like an adventurer's guild. Real work, posted as clear
                contracts — with rewards, deadlines, and a reputation system built from real reviews.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/quests">
                  <Button size="lg" fullWidth className="sm:w-auto">
                    Browse the Quest Board
                    <ArrowRight size={16} />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary" size="lg" fullWidth className="sm:w-auto">
                    Join as an Adventurer
                  </Button>
                </Link>
              </div>
              {openCount !== null && (
                <p className="mt-10 text-sm text-ink-faint">
                  <span className="font-display text-xl font-semibold text-ink">{openCount}</span> quest{openCount === 1 ? "" : "s"} open on the board right now.
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
              className="relative"
            >
              {loading ? (
                <QuestCardSkeleton />
              ) : heroQuest ? (
                <div className="relative rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 shadow-lift">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-bronze-light">
                      <ShieldCheck size={13} />
                      Highest-reward open quest
                    </span>
                    <Seal tone="bronze" size={30}>
                      <Trophy size={13} />
                    </Seal>
                  </div>
                  <h3 className="mb-2 font-display text-xl font-semibold text-ink">{heroQuest.title}</h3>
                  <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-ink-dim">{heroQuest.description}</p>
                  <div className="mb-5 flex items-center justify-between rounded-sm bg-charcoal-700 px-4 py-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-ink-faint">Reward</p>
                      <p className="font-mono text-lg font-semibold text-bronze-light">{formatGold(heroQuest.reward)} GLD</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] uppercase tracking-wider text-ink-faint">Deadline</p>
                      <p className="text-sm font-medium text-ink-dim">{formatDeadline(heroQuest.deadline)}</p>
                    </div>
                  </div>
                  <Link to={`/quests/${heroQuest.id}`}>
                    <Button fullWidth>View Quest</Button>
                  </Link>
                </div>
              ) : (
                <div className="rounded-md border border-dashed border-parchment-400/20 bg-charcoal-800/40 p-8 text-center">
                  <Compass size={24} className="mx-auto mb-3 text-bronze-light" />
                  <p className="text-sm text-ink-dim">No quests are open yet — be the first to post one.</p>
                  <Link to="/quests/new" className="mt-4 inline-block">
                    <Button variant="secondary" size="sm">Post a quest</Button>
                  </Link>
                </div>
              )}
              <div
                className="absolute -bottom-4 -left-4 -z-10 h-full w-full rounded-md border border-bronze/10 bg-charcoal-800/40 sm:-bottom-6 sm:-left-6"
                aria-hidden="true"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured quests */}
      {(loading || featured.length > 0) && (
        <section className="border-b border-parchment-400/10 bg-charcoal-900/40 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">On the board today</span>
                <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Highest-reward contracts</h2>
              </div>
              <Link to="/quests" className="flex items-center gap-1 text-sm font-medium text-bronze-light hover:text-bronze">
                View all quests <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <QuestCardSkeleton key={i} />)
                : featured.map((q, i) => <QuestCard key={q.id} quest={q} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="border-b border-parchment-400/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-xl">
            <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">How it works</span>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink">Four steps from posting to payout</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
              >
                <Seal tone={i === 3 ? "crimson" : "bronze"} size={48}>
                  <step.icon size={20} />
                </Seal>
                <h3 className="mb-1.5 mt-4 font-display text-lg font-semibold text-ink">{step.title}</h3>
                <p className="text-sm leading-relaxed text-ink-faint">{step.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reputation */}
      <section className="border-b border-parchment-400/10 bg-charcoal-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">Reputation</span>
              <h2 className="mt-2 font-display text-3xl font-semibold text-ink">
                Every review makes your record harder to ignore
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-dim">
                After a quest wraps up, poster and claimer review each other. Your reputation is the real average of
                every rating you've received — visible to anyone deciding whether to work with you.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink-dim">
                <li className="flex items-center gap-2.5">
                  <Seal tone="bronze" size={26} notched={false}><Sparkles size={11} /></Seal>
                  One review per quest, from the other participant
                </li>
                <li className="flex items-center gap-2.5">
                  <Seal tone="silver" size={26} notched={false}><Trophy size={11} /></Seal>
                  Reputation recalculates automatically on every new review
                </li>
                <li className="flex items-center gap-2.5">
                  <Seal tone="crimson" size={26} notched={false}><ShieldCheck size={11} /></Seal>
                  A public profile posters can check before accepting your application
                </li>
              </ul>
            </div>
            <div className="rounded-md border border-parchment-400/15 bg-charcoal-800 p-6 shadow-lift">
              <p className="mb-4 text-xs font-medium uppercase tracking-wider text-ink-faint">Example profile</p>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-bronze font-display text-lg font-semibold text-charcoal-950">CH</div>
                <div>
                  <p className="font-display text-lg font-semibold text-ink">corvid.hale</p>
                  <p className="text-xs text-ink-faint">37 quests completed</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-sm bg-charcoal-700 py-3">
                  <p className="font-display text-lg font-semibold text-ink">4.83</p>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">Reputation</p>
                </div>
                <div className="rounded-sm bg-charcoal-700 py-3">
                  <p className="font-display text-lg font-semibold text-ink">37</p>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">Completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-24">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(200,154,59,0.1), transparent)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <Users size={28} className="mx-auto mb-5 text-bronze-light" />
          <h2 className="text-balance font-display text-3xl font-semibold text-ink sm:text-4xl">
            The board is always open. Your next quest is waiting.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-ink-dim">
            Whether you're posting work or picking it up, Quest Board turns freelancing into something worth
            tracking.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/register">
              <Button size="lg" fullWidth className="sm:w-auto">Create your profile</Button>
            </Link>
            <Link to="/quests">
              <Button variant="secondary" size="lg" fullWidth className="sm:w-auto">Explore open quests</Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
