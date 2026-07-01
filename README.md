# RentOk — Frontend Round: Reviewing & Fixing Agent-Generated Code

## Why this round exists

This role is **not** building LLM-integrated product UIs. It's building SaaS web apps for RentOk
with heavy use of coding agents (Claude Code, Cursor, etc.) doing a large share of the actual
typing. The skill that matters is: **can this person tell the difference between "the agent
produced code that works" and "the agent produced code that's actually correct and scalable"** —
and do they have the instinct to keep digging instead of shipping the moment something runs
without erroring.

This round is framed exactly that way for the candidate: this scaffold was built quickly, the way
an agent would build it from a vague prompt like "add a tenant directory page with search and
delete." It runs. It looks fine in a five-second demo. It has a handful of the specific mistakes
that agent-generated frontend code tends to have when nobody pushes back on it.

## Setup

```
npm install
npm run dev
```

Opens a tenant directory with ~5,000 rows (deliberately large — see Ticket 1), search, inline
notes editing, and delete.

---

## How to run this round

**Format:** Live pairing, ~60–75 min. Reveal tickets one at a time, after framing the round
explicitly:

> "This page was scaffolded quickly — think of it as something a coding agent produced from a
> rough prompt. It works. Your job isn't to rebuild it, it's to review it the way you'd review a
> PR you didn't fully trust yet, and fix what you find. I'll give you tickets one at a time, but
> before that — just look around and tell me what you'd flag."

**Time budget:** 5–10 min unassisted orientation, ~45–55 min working through tickets, ~5–10 min
closing discussion.

**What you're actually measuring:** not "can they write React" — assume they can, that's the
resume-stage filter. This round measures **judgment under a working-but-wrong baseline**, and how
fast they orient in code they didn't write. Both map directly to the day-to-day of this job.
