import { useEffect, useState } from "react";
import {
  Crown,
  Medal,
  RefreshCw,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import { Layout } from "../components/Layout";
import { EmptyState } from "../components/EmptyState";
import {
  ApiError,
  fetchLeaderboard,
  type LeaderboardEntry,
} from "../lib/api";
import { useToast } from "../context/ToastContext";


export default function Leaderboard() {
  const { push } = useToast();

  const [users, setUsers] = useState<LeaderboardEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = () => {
    setLoading(true);

    fetchLeaderboard(0, 50)
      .then((page) => {
        setUsers(page.items);
        setTotal(page.total);
      })
      .catch((err) => {
        push({
          variant: "error",
          title: "Couldn't load the leaderboard",
          message:
            err instanceof ApiError
              ? err.message
              : "Check your connection and try again.",
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const getInitials = (username: string) =>
    username.slice(0, 2).toUpperCase();

  return (
    <Layout>
      {/* Header */}
      <div className="border-b border-parchment-400/10 bg-charcoal-900/40">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">
            Guild ranking
          </span>

          <div className="mt-2 flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
                Leaderboard
              </h1>

              <p className="mt-2 max-w-xl text-sm text-ink-dim">
                The guild's most accomplished adventurers, ranked by
                reputation and completed quests.
              </p>
            </div>

            {!loading && users.length > 0 && (
              <button
                onClick={loadLeaderboard}
                className="hidden items-center gap-2 rounded-sm border border-parchment-400/20 px-3 py-2 text-xs font-medium text-ink-dim transition-colors hover:border-bronze/50 hover:text-bronze-light sm:flex"
              >
                <RefreshCw size={14} />
                Refresh
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            <div className="h-40 animate-pulse rounded-md border border-parchment-400/10 bg-charcoal-900/40" />

            <div className="overflow-hidden rounded-md border border-parchment-400/10">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-16 animate-pulse items-center gap-4 border-b border-parchment-400/10 bg-charcoal-900/30 px-5"
                >
                  <div className="h-6 w-8 rounded bg-parchment-400/10" />
                  <div className="h-8 w-8 rounded-full bg-parchment-400/10" />
                  <div className="h-4 w-32 rounded bg-parchment-400/10" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty */}
        {!loading && users.length === 0 && (
          <EmptyState
            icon={Trophy}
            title="No guild rankings yet"
            description="The leaderboard is waiting for adventurers to complete their first quests."
          />
        )}

        {/* Content */}
        {!loading && users.length > 0 && (
          <div className="space-y-8">
            {/* Top 3 */}
            {users.length >= 3 && (
              <div className="grid gap-4 sm:grid-cols-3">
                {/* 2nd */}
                <div className="order-2 flex flex-col items-center rounded-md border border-parchment-400/10 bg-charcoal-900/40 px-6 py-8 text-center transition-transform duration-200 hover:-translate-y-1 sm:order-1">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-parchment-400/20 bg-charcoal-800 text-sm font-semibold text-ink">
                    {getInitials(users[1].username)}
                  </div>

                  <Medal className="mb-2 h-5 w-5 text-ink-dim" />

                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-faint">
                    Rank II
                  </span>

                  <h2 className="mt-1 max-w-full truncate font-display text-lg font-semibold text-ink">
                    {users[1].username}
                  </h2>

                  <div className="mt-4 flex gap-5 text-xs text-ink-dim">
                    <span>
                      <strong className="text-bronze-light">
                        {users[1].reputation}
                      </strong>{" "}
                      rep
                    </span>

                    <span>
                      <strong className="text-ink">
                        {users[1].completed_quests}
                      </strong>{" "}
                      quests
                    </span>
                  </div>
                </div>

                {/* 1st */}
                <div className="order-1 relative flex flex-col items-center rounded-md border border-bronze/40 bg-bronze/[0.06] px-6 py-10 text-center shadow-[0_0_35px_rgba(180,130,60,0.08)] transition-transform duration-200 hover:-translate-y-1 sm:order-2">
                  <div className="absolute -top-3 rounded-full border border-bronze/40 bg-charcoal-900 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-bronze-light">
                    Guild Champion
                  </div>

                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-bronze/50 bg-bronze/10 font-display text-lg font-semibold text-bronze-light">
                    {getInitials(users[0].username)}
                  </div>

                  <Crown className="mb-2 h-6 w-6 text-bronze-light" />

                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-bronze-light">
                    Rank I
                  </span>

                  <h2 className="mt-1 max-w-full truncate font-display text-xl font-semibold text-ink">
                    {users[0].username}
                  </h2>

                  <div className="mt-4 flex gap-5 text-xs text-ink-dim">
                    <span>
                      <strong className="text-bronze-light">
                        {users[0].reputation}
                      </strong>{" "}
                      rep
                    </span>

                    <span>
                      <strong className="text-ink">
                        {users[0].completed_quests}
                      </strong>{" "}
                      quests
                    </span>
                  </div>
                </div>

                {/* 3rd */}
                <div className="order-3 flex flex-col items-center rounded-md border border-parchment-400/10 bg-charcoal-900/40 px-6 py-8 text-center transition-transform duration-200 hover:-translate-y-1">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-parchment-400/20 bg-charcoal-800 text-sm font-semibold text-ink">
                    {getInitials(users[2].username)}
                  </div>

                  <Medal className="mb-2 h-5 w-5 text-ink-faint" />

                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-faint">
                    Rank III
                  </span>

                  <h2 className="mt-1 max-w-full truncate font-display text-lg font-semibold text-ink">
                    {users[2].username}
                  </h2>

                  <div className="mt-4 flex gap-5 text-xs text-ink-dim">
                    <span>
                      <strong className="text-bronze-light">
                        {users[2].reputation}
                      </strong>{" "}
                      rep
                    </span>

                    <span>
                      <strong className="text-ink">
                        {users[2].completed_quests}
                      </strong>{" "}
                      quests
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Guild statistics */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-md border border-parchment-400/10 bg-charcoal-900/40 p-5">
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">
                  <Trophy size={14} />
                  Guild members
                </div>

                <p className="mt-2 font-display text-2xl font-semibold text-ink">
                  {total}
                </p>
              </div>

              <div className="rounded-md border border-parchment-400/10 bg-charcoal-900/40 p-5">
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">
                  <Star size={14} />
                  Top reputation
                </div>

                <p className="mt-2 font-display text-2xl font-semibold text-bronze-light">
                  {users[0]?.reputation ?? 0}
                </p>
              </div>

              <div className="col-span-2 rounded-md border border-parchment-400/10 bg-charcoal-900/40 p-5 sm:col-span-1">
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">
                  <Target size={14} />
                  Top quests
                </div>

                <p className="mt-2 font-display text-2xl font-semibold text-ink">
                  {users[0]?.completed_quests ?? 0}
                </p>
              </div>
            </div>

            {/* Rankings */}
            <div>
              <div className="mb-4">
                <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">
                  Guild records
                </span>

                <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                  All rankings
                </h2>
              </div>

              <div className="overflow-hidden rounded-md border border-parchment-400/10 bg-charcoal-900/40">
                {/* Table header */}
                <div className="hidden grid-cols-[70px_1fr_140px_140px] border-b border-parchment-400/10 px-5 py-3 text-[10px] font-medium uppercase tracking-wider text-ink-faint sm:grid">
                  <span>Rank</span>
                  <span>Adventurer</span>
                  <span>Reputation</span>
                  <span>Completed</span>
                </div>

                {users.map((user, index) => {
                  const rank = index + 1;

                  return (
                    <div
                      key={user.id}
                      className="grid grid-cols-[45px_1fr_auto] items-center gap-3 border-b border-parchment-400/10 px-4 py-4 transition-colors last:border-b-0 hover:bg-bronze/[0.03] sm:grid-cols-[70px_1fr_140px_140px] sm:px-5"
                    >
                      {/* Rank */}
                      <span
                        className={`font-display text-sm font-semibold ${
                          rank <= 3
                            ? "text-bronze-light"
                            : "text-ink-faint"
                        }`}
                      >
                        #{rank}
                      </span>

                      {/* User */}
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-parchment-400/10 bg-charcoal-800 text-[10px] font-semibold text-ink-dim">
                          {getInitials(user.username)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {user.username}
                          </p>

                          <p className="text-xs text-ink-faint">
                            Guild rank #{rank}
                          </p>
                        </div>
                      </div>

                      {/* Reputation */}
                      <div className="text-right sm:text-left">
                        <span className="text-sm font-semibold text-bronze-light">
                          {user.reputation}
                        </span>

                        <span className="ml-1 text-xs text-ink-faint sm:hidden">
                          rep
                        </span>
                      </div>

                      {/* Completed */}
                      <div className="hidden text-sm text-ink-dim sm:block">
                        {user.completed_quests} quests
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile refresh */}
              <button
                onClick={loadLeaderboard}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm border border-parchment-400/20 px-3 py-2.5 text-xs font-medium text-ink-dim transition-colors hover:border-bronze/50 hover:text-bronze-light sm:hidden"
              >
                <RefreshCw size={14} />
                Refresh rankings
              </button>
            </div>

            {total > users.length && (
              <p className="text-center text-xs text-ink-faint">
                Showing the first {users.length} of {total} guild members.
              </p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}