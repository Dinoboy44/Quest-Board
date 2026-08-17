import { useEffect, useState } from "react";
import { getCachedUser } from "../lib/api";
import type { User } from "../data/types";

/**
 * Resolves a numeric user id (poster_id / claimer_id / reviewer_id / etc.)
 * to a full User record. The API only returns raw ids on quests/claims/
 * reviews — there's no embedded username, so anywhere the UI wants to show
 * a name has to make this extra call. Results are cached in lib/api.ts so
 * the same id resolved on multiple cards only hits the network once.
 */
export function useUser(id: number | null | undefined) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!id);

  useEffect(() => {
    if (!id) {
      setUser(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getCachedUser(id)
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { user, loading };
}
