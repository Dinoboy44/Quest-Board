import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-parchment-400/10 bg-charcoal-950 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <div className="mb-3 flex items-center gap-2">
              <svg width="22" height="22" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="30" fill="#12100B" />
                <circle cx="32" cy="32" r="26" fill="none" stroke="#C89A3B" strokeWidth="1.5" />
                <path d="M32 16 L38 28 L32 24 L26 28 Z" fill="#C89A3B" />
                <path d="M32 48 L26 36 L32 40 L38 36 Z" fill="#C89A3B" />
                <circle cx="32" cy="32" r="4" fill="#C89A3B" />
              </svg>
              <span className="font-display text-base font-semibold text-ink">Quest Board</span>
            </div>
            <p className="text-sm leading-relaxed text-ink-faint">
              A marketplace for freelance work, run like a guild. Every project is a quest, and every quest builds
              your reputation.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">Guild</h4>
              <ul className="space-y-2 text-sm text-ink-dim">
                <li><Link to="/quests" className="hover:text-bronze-light">Quest Board</Link></li>
                <li><Link to="/leaderboard" className="hover:text-bronze-light">Leaderboard</Link></li>
                <li><Link to="/achievements" className="hover:text-bronze-light">Progression</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">Account</h4>
              <ul className="space-y-2 text-sm text-ink-dim">
                <li><Link to="/login" className="hover:text-bronze-light">Log in</Link></li>
                <li><Link to="/register" className="hover:text-bronze-light">Join the Guild</Link></li>
                <li><Link to="/quests/new" className="hover:text-bronze-light">Post a Quest</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">Guild Charter</h4>
              <ul className="space-y-2 text-sm text-ink-dim">
                <li><span className="cursor-default">Terms</span></li>
                <li><span className="cursor-default">Privacy</span></li>
                <li><span className="cursor-default">Trust &amp; Safety</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-parchment-400/10 pt-6 text-xs text-ink-faint">
          © {new Date().getFullYear()} Quest Board. A prototype guild for freelance adventurers.
        </div>
      </div>
    </footer>
  );
}
