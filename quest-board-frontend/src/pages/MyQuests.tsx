import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Compass, ScrollText } from "lucide-react";
import { Layout } from "../components/Layout";
import { QuestCard } from "../components/QuestCard";
import { QuestCardSkeleton } from "../components/Skeleton";
import { EmptyState } from "../components/EmptyState";
import { Button } from "../components/Button";
import { ApiError, fetchMyClaims, fetchQuestById } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { Claim, Quest } from "../data/types";

type TabKey = "posted" | "claimed" | "applications";

const TABS: { key: TabKey; label: string }[] = [
  { key: "posted", label: "Posted by me" },
  { key: "claimed", label: "Working on" },
  { key: "applications", label: "Applications" },
];

export default function MyQuests() {
  const { myQuests, user } = useAuth();
  const [tab, setTab] = useState<TabKey>("posted");

  const [applications, setApplications] = useState<{ claim: Claim; quest: Quest }[] | null>(null);
  const [applicationsError, setApplicationsError] = useState<string | null>(null);
  const [applicationsLoading, setApplicationsLoading] = useState(false);

  useEffect(() => {
    if (tab !== "applications" || applications !== null || applicationsLoading) return;
    setApplicationsLoading(true);
    fetchMyClaims()
      .then(async (claims) => {
        const withQuests = await Promise.all(
          claims.map(async (claim) => {
            try {
              const quest = await fetchQuestById(claim.quest_id);
              return { claim, quest };
            } catch {
              return null;
            }
          })
        );
        setApplications(withQuests.filter((x): x is { claim: Claim; quest: Quest } => x !== null));
      })
      .catch((err) => {
        setApplicationsError(
          err instanceof ApiError && err.status === 500
            ? "The backend's GET /claims/mine endpoint is currently broken (a known bug — see ARCHITECTURE.md) and returns a 500 on every call. This tab can't work until that's fixed server-side."
            : err instanceof ApiError
              ? err.message
              : "Couldn't load your applications."
        );
      })
      .finally(() => setApplicationsLoading(false));
  }, [tab, applications, applicationsLoading]);

  if (!myQuests || !user) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <QuestCardSkeleton />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="border-b border-parchment-400/10 bg-charcoal-900/40">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <span className="text-xs font-medium uppercase tracking-wider text-bronze-light">Quest activity</span>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">My quests</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-dim">
            Quests you've posted, quests you're claimed on, and quests you've applied to.
          </p>
          <p className="mt-1 max-w-xl text-xs text-ink-faint">
            "Posted by me" and "Working on" are derived by fetching a page of quests and filtering by your user id
            client-side — the backend doesn't expose a poster/claimer filter yet, so quests outside the fetched
            page won't appear here. See ARCHITECTURE.md.
          </p>

          <div className="mt-6 flex gap-1 overflow-x-auto scrollbar-none">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative shrink-0 rounded-sm px-4 py-2 text-sm font-medium transition-colors ${
                  tab === t.key ? "text-bronze-light" : "text-ink-faint hover:text-ink-dim"
                }`}
              >
                {t.label}
                {tab === t.key && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-bronze-light" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {tab === "posted" &&
          (myQuests.posted.length === 0 ? (
            <EmptyState
              icon={ScrollText}
              title="You haven't posted a quest"
              description="Post a contract to start recruiting adventurers."
              action={
                <Link to="/quests/new">
                  <Button variant="secondary">Post a quest</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {myQuests.posted.map((q, i) => (
                <QuestCard key={q.id} quest={q} index={i} />
              ))}
            </div>
          ))}

        {tab === "claimed" &&
          (myQuests.claimed.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No claimed quests"
              description="Once a poster accepts your application, the quest will show up here."
              action={
                <Link to="/quests">
                  <Button variant="secondary">Browse the board</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {myQuests.claimed.map((q, i) => (
                <QuestCard key={q.id} quest={q} index={i} />
              ))}
            </div>
          ))}

        {tab === "applications" && (
          <>
            {applicationsLoading && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <QuestCardSkeleton key={i} />
                ))}
              </div>
            )}
            {applicationsError && (
              <EmptyState
                icon={AlertTriangle}
                title="Applications can't be loaded"
                description={applicationsError}
              />
            )}
            {applications && applications.length === 0 && (
              <EmptyState
                icon={ScrollText}
                title="No applications yet"
                description="Quests you've applied to will appear here once the backend endpoint is fixed."
              />
            )}
            {applications && applications.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {applications.map(({ claim, quest }) => (
                  <div key={claim.id} className="relative">
                    <span className="absolute -top-2 right-3 z-10 rounded-sm border border-bronze/40 bg-charcoal-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-bronze-light">
                      {claim.status}
                    </span>
                    <QuestCard quest={quest} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
