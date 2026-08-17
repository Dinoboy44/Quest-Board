import { useEffect, useMemo, useState } from "react";
import { Compass, Search, SlidersHorizontal, X } from "lucide-react";
import { Layout } from "../components/Layout";
import { QuestCard } from "../components/QuestCard";
import { QuestCardSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { Button } from "../components/Button";
import { ApiError, fetchQuests } from "../lib/api";
import { useToast } from "../context/ToastContext";
import type { Difficulty, Quest } from "../data/types";
import { DIFFICULTY_META, computeDifficulty } from "../lib/progression";

const DIFFICULTIES: Difficulty[] = ["novice", "adept", "veteran", "master", "legendary"];
type SortKey = "newest" | "reward-high" | "reward-low" | "deadline";

export default function QuestBoard() {
  const { push } = useToast();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    fetchQuests({ status: "Open", limit: 100 })
      .then((page) => {
        setQuests(page.items);
        setTotal(page.total);
      })
      .catch((err) => {
        push({
          variant: "error",
          title: "Couldn't load the quest board",
          message: err instanceof ApiError ? err.message : "Check your connection and try again.",
        });
      })
      .finally(() => setLoading(false));
  }, [push]);

  const filtered = useMemo(() => {
    let list = [...quests];
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter((q) => q.title.toLowerCase().includes(s) || q.description.toLowerCase().includes(s));
    }
    if (difficulty !== "all") list = list.filter((q) => computeDifficulty(q.reward) === difficulty);

    switch (sort) {
      case "reward-high":
        list.sort((a, b) => b.reward - a.reward);
        break;
      case "reward-low":
        list.sort((a, b) => a.reward - b.reward);
        break;
      case "deadline":
        list.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        break;
      default:
        list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list;
  }, [quests, search, difficulty, sort]);

  const clearFilters = () => {
    setDifficulty("all");
    setSearch("");
  };

  return (
    <Layout>
      <div className="border-b border-parchment-400/10 bg-charcoal-900/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">The quest board</span>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">Open contracts</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-dim">
            {loading
              ? "Loading the board…"
              : `${filtered.length} of ${total} open quest${total === 1 ? "" : "s"} shown.`}
          </p>
          {!loading && total > quests.length && (
            <p className="mt-1 max-w-xl text-xs text-ink-faint">
              Showing the first {quests.length} open quests. Search/sort/filter only apply within this page — ask
              your backend for real pagination controls if the board grows past this.
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search quest titles and descriptions…"
                className="w-full rounded-sm border border-parchment-400/20 bg-charcoal-800 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-bronze/50 focus:outline-none"
              />
            </div>
            <div className="flex gap-3">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-sm border border-parchment-400/20 bg-charcoal-800 px-3 py-2.5 text-sm text-ink focus:border-bronze/50 focus:outline-none"
                aria-label="Sort quests"
              >
                <option value="newest">Newest</option>
                <option value="reward-high">Reward: High to low</option>
                <option value="reward-low">Reward: Low to high</option>
                <option value="deadline">Deadline: Soonest</option>
              </select>
              <button
                onClick={() => setFiltersOpen((v) => !v)}
                className={`relative flex items-center gap-2 rounded-sm border px-4 py-2.5 text-sm font-medium transition-colors ${
                  filtersOpen ? "border-bronze/50 text-bronze-light" : "border-parchment-400/20 text-ink-dim hover:text-ink"
                }`}
              >
                <SlidersHorizontal size={15} />
                Filters
                {difficulty !== "all" && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-bronze text-[10px] font-semibold text-charcoal-950">
                    1
                  </span>
                )}
              </button>
            </div>
          </div>

          {filtersOpen && (
            <div className="mt-4 rounded-md border border-parchment-400/15 bg-charcoal-800 p-4">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                Difficulty <span className="normal-case text-ink-faint/70">(estimated from reward size — not a backend field)</span>
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setDifficulty("all")}
                  className={`rounded-sm px-2.5 py-1 text-xs font-medium ring-1 transition-colors ${
                    difficulty === "all" ? "bg-bronze/20 text-bronze-light ring-bronze/40" : "text-ink-dim ring-parchment-400/15 hover:text-ink"
                  }`}
                >
                  All
                </button>
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`rounded-sm px-2.5 py-1 text-xs font-medium ring-1 transition-colors ${
                      difficulty === d ? "bg-bronze/20 text-bronze-light ring-bronze/40" : "text-ink-dim ring-parchment-400/15 hover:text-ink"
                    }`}
                  >
                    {DIFFICULTY_META[d].label}
                  </button>
                ))}
                {difficulty !== "all" && (
                  <button onClick={clearFilters} className="ml-2 flex items-center gap-1 text-xs font-medium text-ink-faint hover:text-crimson-light">
                    <X size={13} />
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <QuestCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No quests match your search"
            description="Try a different keyword or clear your filters to see everything currently open on the board."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((q, i) => (
              <QuestCard key={q.id} quest={q} index={i} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
