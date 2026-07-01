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

---

## Orientation check (before any ticket)

Ask: **"Spend a few minutes looking at this. If you were reviewing this as a PR before it merges,
what would you flag — even before I tell you anything specific?"**

- ✅ Strong: within a few minutes, notices at least two or three of — fetching all 5,000 rows
  upfront, search firing on every keystroke, `index` used as the list `key`, three different
  places independently calling the mock API with different error-handling styles, or the raw HTML
  injection on notes. Doesn't need to explain *how* to fix it yet — just needs to see that
  something's off despite the app "working."
- ❌ Weak: says the app "looks fine," needs the bugs pointed out one by one, or only forms an
  opinion once told there's something wrong. This is the single most important signal in the
  round — the whole point of the role is catching this *without* being told to look.

---

## Ticket 1 — "This will not survive real usage" *(the ticket that matters most)*
*(Maps to: scalability judgment, architecture)*

> The app fetches and holds all 5,000 tenants in memory on load, then "paginates" by slicing the
> array client-side. In the demo dataset this feels instant. Explain why this is a problem at
> RentOk's actual scale (RentOk manages far more than 5,000 tenant records across its customer
> base), and fix it — or if you can't fully wire a paginated backend in the mock API, show me you
> understand what the fix looks like and how you'd change the API contract.

- ✅ Strong: names the actual failure modes — large payload on every load, memory footprint,
  slow initial render, and that this specific shortcut is invisible in a demo/interview setting
  precisely because the dataset is small enough to hide it. Proposes server-side pagination
  (page/limit params) or cursor-based pagination, and updates `fetchAllTenants` (or replaces it)
  to accept a page param, rather than just changing the slice math.
- ❌ Weak: doesn't see the issue as a problem at all ("it's already fast, why change it?"), or
  "fixes" it by tweaking `PAGE_SIZE` without addressing that the entire dataset is still fetched
  and held in memory regardless of page size.
- **This is the ticket to spend the most interview time on if the candidate is otherwise strong.**
  This exact pattern — "it works because the test data is small" — is the most common way agent-
  generated code quietly fails in production, and it's the hardest judgment call in this whole
  round to make without being told.

## Ticket 2 — "Search is firing constantly and results come back out of order"
*(Maps to: state management, abort controllers / cancellation)*

> Type a search query quickly, letter by letter. Sometimes an earlier (slower) response overwrites
> a later (faster) one, so the results shown don't match what's actually in the box. Fix both the
> unnecessary request volume and the ordering bug.

- ✅ Strong: adds a debounce so it's not firing per-keystroke, and separately addresses the race
  condition — either by cancelling the previous in-flight request (`AbortController`) before
  starting a new one, or by tracking a request/generation ID and discarding stale responses that
  arrive out of order. Recognizes these are two distinct problems (volume vs. correctness), not
  one fix for both.
- ❌ Weak: adds debounce only and assumes that alone fixes the ordering bug (it reduces the odds
  but doesn't eliminate the race), or doesn't realize there are two separate issues here.

## Ticket 3 — "Nobody agreed on how API calls should be made"
*(Maps to: architecture, API layer / consistency)*

> Find the three places in this codebase that call the mock API directly (initial load, delete,
> save notes) — each does its own error handling, differently (one swallows the error to the
> console, one alerts the user, one doesn't handle it at all). Consolidate this into something
> consistent.

- ✅ Strong: extracts a shared API client/hook pattern, defines one consistent error-handling
  convention (even something simple — e.g., all API calls return a typed result, all UI-facing
  failures show the same kind of feedback), and can articulate *why* three divergent styles is a
  real problem beyond "it's messy" — inconsistent error UX, harder to change behavior globally
  later, harder for the next person (or the next agent prompt) to follow an established pattern.
- ❌ Weak: fixes one call site and leaves the other two, or unifies the code but not the actual
  error-handling behavior (still three different user-facing outcomes on failure).

## Ticket 4 — "Deleting or editing rows sometimes does something weird to the wrong row"
*(Maps to: React fundamentals, state correctness)*

> Delete a row in the middle of the list, then look closely at what happens to the rows below it.
> Something's subtly off. Find it and fix it.

- ✅ Strong: identifies `key={index}` in `TenantTable` as the root cause — React reuses component
  instances by key, so when a row is removed, every row after it shifts up an index and inherits
  the previous row's underlying component state/identity, causing rows to silently show wrong data
  in edge cases (e.g. if a row had local UI state). Fixes it by keying on `tenant.id`.
- ❌ Weak: notices something looks wrong but attributes it to the delete logic itself rather than
  the `key` prop, or fixes it by adding a full re-fetch after every delete (masks the symptom,
  doesn't fix the actual bug, and reintroduces the Ticket 1 problem on every delete).

## Ticket 5 — "The delete button lies to the user"
*(Maps to: error handling, optimistic UI correctness)*

> Delete a few rows repeatedly (the mock backend fails on delete about 1 in 4 times). Watch what
> happens when it fails — the row still disappears from the screen either way. Fix it so the UI
> reflects what actually happened on the backend.

- ✅ Strong: recognizes this is optimistic UI done wrong — the row is removed immediately assuming
  success, and on failure there's no rollback, so the user has no idea the delete didn't actually
  happen. Fixes it either by waiting for confirmation before removing the row, or by doing true
  optimistic UI with a rollback (re-insert the row + show an error) on failure.
- ❌ Weak: adds a `console.error` or toast on failure but still doesn't restore the row — treats it
  as a logging problem rather than a state-correctness problem.

## Ticket 6 — "There's a rendering vulnerability in the notes field"
*(Maps to: security)*

> The notes field supports some basic rich text by rendering raw HTML. Try typing
> `<img src=x onerror="alert(1)">` into a notes field and saving it. Fix the underlying issue, not
> just this one payload.

- ✅ Strong: identifies that any free-text field rendered as raw HTML is an XSS vector regardless
  of who's typing it (a tenant-facing notes field, a support ticket field, anything user-editable)
  — this isn't specific to LLMs or agents, it's a general rule about untrusted input. Fixes it by
  removing `dangerouslySetInnerHTML` in favor of plain text rendering, or properly sanitizing HTML
  before injecting it.
- ❌ Weak: blocks the specific `<img>`/`onerror` pattern with a string check, or doesn't generalize
  the fix to "any HTML-rendering of user input needs this," and would miss the next payload shape.

## Ticket 7 (stretch, if time remains) — "Leaked state updates on unmount"
*(Maps to: cleanup, abort controllers)*

> If you navigate away (or force a re-mount) while the initial tenant fetch is still in flight,
> React will warn about a state update on an unmounted component. Fix the cleanup.

- ✅ Strong: adds an `AbortController` (or an `isMounted`/cancellation flag) in the `useEffect`,
  cleans it up in the effect's return function, and connects this back to the same cancellation
  mechanism used to fix Ticket 2 — recognizes it's the same underlying pattern reused.

---

## Closing question — verbal only, no more coding

> "You'll be doing a lot of this — reviewing code that an agent wrote quickly to spec, deciding
> whether it's actually good enough to ship. What's your personal checklist or habit for catching
> this kind of thing *before* it merges, rather than after a bug report comes in?"

You're not grading a specific answer. Listening for whether they have an actual practiced habit
(e.g., "I always ask what happens at 100x the demo data," "I check every list render for the key
prop," "I re-read anything that touches user input for injection risk") versus a vague "I'd just be
careful" with nothing concrete behind it.

---

## Overall calibration

- **Strong hire signal:** flags 2+ issues unprompted in the orientation check, correctly diagnoses
  Ticket 1 as a real scale problem (not just "it's already fast enough"), connects Ticket 2 and
  Ticket 7 as the same underlying pattern if both come up.
- **Flag for further review:** resolves most tickets but only after being told exactly what's
  wrong each time — capable of fixing, but not yet catching, agent-generated issues independently.
- **Fail signal:** treats "it runs without an error" as sufficient justification on more than one
  ticket, especially Ticket 1 — that specific blind spot is the one this role can least afford.
# rentok-fe-round
