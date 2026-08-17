import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Compass, LayoutGrid, LogOut, Menu, PlusCircle, ScrollText, Trophy, User, X } from "lucide-react";
import { Avatar } from "./Avatar";
import { XPBar } from "./XPBar";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  { to: "/quests", label: "Quest Board", icon: Compass },
  { to: "/my-quests", label: "My Quests", icon: ScrollText },
  { to: "/quests/new", label: "Post Quest", icon: PlusCircle },
  { to: "/achievements", label: "Achievements", icon: Trophy },
  { to: "/leaderboard", label: "Leaderboard", icon: LayoutGrid },
];

export function Nav() {
  const { isAuthenticated, isLoading, user, progression, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
          scrolled ? "border-parchment-400/15 bg-charcoal-950/90 backdrop-blur-md" : "border-transparent bg-charcoal-950/60 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <svg width="28" height="28" viewBox="0 0 64 64" className="shrink-0">
              <circle cx="32" cy="32" r="30" fill="#12100B" />
              <circle cx="32" cy="32" r="26" fill="none" stroke="#C89A3B" strokeWidth="1.5" />
              <path d="M32 16 L38 28 L32 24 L26 28 Z" fill="#C89A3B" />
              <path d="M32 48 L26 36 L32 40 L38 36 Z" fill="#C89A3B" />
              <circle cx="32" cy="32" r="4" fill="#C89A3B" />
            </svg>
            <span className="font-display text-lg font-semibold tracking-tight text-ink">Quest Board</span>
          </Link>

          {isAuthenticated && (
            <nav className="hidden items-center gap-1 lg:flex">
              {LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-sm px-3 py-2 text-sm font-medium transition-colors ${
                      isActive ? "text-bronze-light" : "text-ink-dim hover:text-ink"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <button
                  className="hidden rounded-sm p-2 text-ink-dim transition-colors hover:text-ink sm:inline-flex"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                </button>
                <Link to="/dashboard" className="hidden items-center gap-2.5 border-l border-parchment-400/15 pl-3 sm:flex">
                  {progression && (
                    <div className="hidden w-28 md:block">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-ink-faint">
                          {progression.title}
                        </span>
                      </div>
                      <XPBar current={progression.xp} target={progression.xpForNextLevel} height={5} />
                    </div>
                  )}
                  <Avatar name={user.username} size={36} level={progression?.level} />
                </Link>
                <button
                  className="rounded-sm p-2 text-ink-dim transition-colors hover:text-ink lg:hidden"
                  onClick={() => setOpen(true)}
                  aria-label="Open menu"
                >
                  <Menu size={22} />
                </button>
              </>
            ) : isLoading ? (
              <div className="h-9 w-9" aria-hidden="true" />
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-3 py-2 text-sm font-medium text-ink-dim hover:text-ink">
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-sm bg-bronze px-4 py-2 text-sm font-semibold uppercase tracking-wide text-charcoal-950 transition hover:bg-bronze-light"
                >
                  Join the Guild
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-charcoal-950/70 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 38 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[80%] max-w-xs flex-col bg-charcoal-900 p-6 shadow-lift lg:hidden"
            >
              <div className="mb-8 flex items-center justify-between">
                {user && (
                  <div className="flex items-center gap-3">
                    <Avatar name={user.username} size={44} level={progression?.level} />
                    <div>
                      <p className="text-sm font-semibold text-ink">{user.username}</p>
                      <p className="text-xs text-ink-faint">{progression?.title ?? "Adventurer"}</p>
                    </div>
                  </div>
                )}
                <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-ink-dim hover:text-ink">
                  <X size={22} />
                </button>
              </div>
              <nav className="flex flex-1 flex-col gap-1">
                {LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-sm px-3 py-3 text-sm font-medium transition-colors ${
                          isActive ? "bg-charcoal-700 text-bronze-light" : "text-ink-dim hover:bg-charcoal-800 hover:text-ink"
                        }`
                      }
                    >
                      <Icon size={18} />
                      {link.label}
                    </NavLink>
                  );
                })}
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-sm px-3 py-3 text-sm font-medium transition-colors ${
                      isActive ? "bg-charcoal-700 text-bronze-light" : "text-ink-dim hover:bg-charcoal-800 hover:text-ink"
                    }`
                  }
                >
                  <User size={18} />
                  Profile
                </NavLink>
                <button
                  onClick={logout}
                  className="mt-2 flex items-center gap-3 rounded-sm px-3 py-3 text-left text-sm font-medium text-ink-faint transition-colors hover:bg-charcoal-800 hover:text-crimson-light"
                >
                  <LogOut size={18} />
                  Log out
                </button>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile bottom bar */}
      {isAuthenticated && (
        <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-parchment-400/15 bg-charcoal-950/95 py-2 backdrop-blur-md lg:hidden">
          {LINKS.slice(0, 4).map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 rounded-sm px-3 py-1.5 text-[10px] font-medium ${
                    isActive ? "text-bronze-light" : "text-ink-faint"
                  }`
                }
              >
                <Icon size={19} />
                {link.label.split(" ")[0]}
              </NavLink>
            );
          })}
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-sm px-3 py-1.5 text-[10px] font-medium ${
                isActive ? "text-bronze-light" : "text-ink-faint"
              }`
            }
          >
            <User size={19} />
            Profile
          </NavLink>
        </nav>
      )}
    </>
  );
}
