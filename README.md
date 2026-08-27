# Quest Board

A freelance marketplace, run like an adventurer's guild. Instead of "jobs," clients post "quests" — real scopes of work with a reward, a deadline, and an application process. Adventurers apply, get accepted, deliver, and build a reputation from real reviews.

> Find your next quest. Complete it. Build your reputation.

**Live demo:** https://quest-board-xi.vercel.app/

<img width="1579" height="833" alt="Screenshot 2026-08-17 205349" src="https://github.com/user-attachments/assets/c1ec6e43-345e-4d27-a34f-9869b45c4a11" />

---

## What this is

A full-stack demo built in two halves:

- **Frontend** — React + TypeScript + Vite, a dark "adventurer guild" visual identity, and a full quest lifecycle: browse, apply, get accepted, complete, review.
- **Backend** — FastAPI + SQLAlchemy + PostgreSQL, JWT auth, and an apply → accept → complete workflow enforced server-side (not just in the UI).

The interesting part isn't the CRUD — it's that the frontend was deliberately built around what the backend *actually* supports rather than an idealized feature list. There's no XP, level, or leaderboard column anywhere in the database. Where the UI shows progression, it's computed live from real completed-quest data and clearly labeled as cosmetic rather than faked as persisted state. Where the backend has a real bug or a missing endpoint, the UI surfaces that honestly (an explanatory empty state, a specific error message) instead of hiding it behind a workaround. See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full breakdown of what's real, what's derived, and what's still a known gap.

---

## Features

- **Quest board** — search, sort, and browse open contracts
- **Apply → Accept workflow** — adventurers apply to a quest; the poster reviews applicants and accepts one, which locks the quest to that claimer
- **Completion & reviews** — poster marks a quest complete, then both participants can leave a rating; reputation is the real server-computed average across all reviews a user has received
- **Dashboard** — current objective, your open postings, quest history stats
- **Profile** — public, works for any user (`/profile/:id`), shows real reviews and completed quests
- **Achievements & progression** — a cosmetic layer (level, XP, badges) computed client-side from real quest/review data, explicitly labeled as not backend-persisted
- **Leaderboard** — ranked by reputation, via a small custom backend endpoint
- Full loading/empty/error states throughout, JWT auth, protected routes, responsive down to mobile

---

## Tech stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, lucide-react
**Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT (python-jose), bcrypt via passlib, slowapi (rate limiting)

---
