import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Coins, Clock, User as UserIcon } from "lucide-react";
import type { Quest } from "../data/types";
import { DifficultyBadge } from "./DifficultyBadge";
import { StatusBadge } from "./StatusBadge";
import { computeDifficulty, daysUntil, formatDeadline, formatGold } from "../lib/progression";
import { useUser } from "../hooks/useUser";
import { Avatar } from "./Avatar";

export function QuestCard({ quest, index = 0 }: { quest: Quest; index?: number }) {
  const { user: poster, loading: posterLoading } = useUser(quest.poster_id);
  const isCritical = quest.status === "Open" && daysUntil(quest.deadline) <= 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3), ease: "easeOut" }}
    >
      <Link
        to={`/quests/${quest.id}`}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-md border border-parchment-400/15 bg-charcoal-800 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-bronze/40 hover:shadow-lift focus-visible:-translate-y-0.5 focus-visible:border-bronze/50"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-bronze/40 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          aria-hidden="true"
        />

        <div>
          <div className="mb-3 flex items-start justify-between gap-3">
            <span className="text-[11px] font-medium uppercase tracking-wider text-ink-faint">Quest #{quest.id}</span>
            <StatusBadge status={quest.status} />
          </div>

          <h3 className="mb-1.5 font-display text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-bronze-light">
            {quest.title}
          </h3>
          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-ink-dim">{quest.description}</p>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between border-t border-parchment-400/10 pt-3">
            <div className="flex items-center gap-1.5">
              <Coins size={15} className="text-bronze-light" />
              <span className="font-mono text-base font-semibold text-bronze-light">{formatGold(quest.reward)}</span>
            </div>
            <DifficultyBadge difficulty={computeDifficulty(quest.reward)} compact />
          </div>

          <div className="flex items-center justify-between text-xs text-ink-faint">
            <div className="flex items-center gap-1.5">
              {poster ? (
                <>
                  <Avatar name={poster.username} size={20} />
                  <span className="max-w-[9rem] truncate">{poster.username}</span>
                </>
              ) : (
                <span className="flex items-center gap-1">
                  <UserIcon size={12} />
                  {posterLoading ? "Loading…" : `Poster #${quest.poster_id}`}
                </span>
              )}
            </div>
            <span className={`flex items-center gap-1 ${isCritical ? "text-crimson-light" : ""}`}>
              <Clock size={12} />
              {formatDeadline(quest.deadline)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
