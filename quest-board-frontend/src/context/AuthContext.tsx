import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchMe, fetchMyQuests, getToken, loginUser, logoutUser, registerUser } from "../lib/api";
import type { Quest, User } from "../data/types";
import { computeProgression, type Progression } from "../lib/progression";

interface MyQuests {
  posted: Quest[];
  claimed: Quest[];
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  myQuests: MyQuests | null;
  progression: Progression | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshMyQuests: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [myQuests, setMyQuests] = useState<MyQuests | null>(null);
  // True until we've checked for an existing token on first load, so routes
  // don't briefly flash a "logged out" state on refresh.
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    const me = await fetchMe();
    setUser(me);
    return me;
  };

  const refreshMyQuests = async (userId?: number) => {
    const id = userId ?? user?.id;
    if (!id) return;
    const result = await fetchMyQuests(id);
    setMyQuests(result);
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    refreshUser()
      .then((me) => refreshMyQuests(me.id))
      .catch(() => {
        // Token expired/invalid — drop it silently and fall back to logged out.
        logoutUser();
        setUser(null);
      })
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (username: string, password: string) => {
    await loginUser(username, password);
    const me = await refreshUser();
    await refreshMyQuests(me.id);
  };

  const register = async (username: string, password: string) => {
    await registerUser(username, password);
    // /auth/createuser doesn't log the user in — sign in immediately after
    // so registration feels like one step from the UI's perspective.
    await loginUser(username, password);
    const me = await refreshUser();
    await refreshMyQuests(me.id);
  };

  const logout = () => {
    logoutUser();
    setUser(null);
    setMyQuests(null);
  };

  const completedAsClaimer = myQuests?.claimed.filter((q) => q.status === "Completed").length ?? 0;
  const totalRewardEarned = myQuests?.claimed
    .filter((q) => q.status === "Completed")
    .reduce((sum, q) => sum + q.reward, 0) ?? 0;
  const progression = myQuests ? computeProgression(completedAsClaimer, totalRewardEarned) : null;

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        isLoading,
        user,
        myQuests,
        progression,
        login,
        register,
        logout,
        refreshUser: async () => {
          await refreshUser();
        },
        refreshMyQuests: () => refreshMyQuests(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
