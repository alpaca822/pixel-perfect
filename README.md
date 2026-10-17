# NeuroPlan

**Plan around yourself, not against yourself.**

A browser-local academic planning MVP for high-school students, built with React 19, TypeScript, TanStack Start, Tailwind v4, shadcn/Radix controls, Lucide, and Recharts. No accounts, backend, paid APIs, or external AI are used at runtime.

## Get started

Run `bun install`, then `bun run dev`. Run tests with `bun run test`. The `/` dashboard is the starting screen: discover your profile, create assignments, generate a plan, open a session to see why it was placed, start focus, and save a check-in. Two fictional examples are available from the dashboard and Settings without replacing personal data.

## Code map

- `src/routes/`: Dashboard, Assessment, Profile, Tasks, Planner, Insights, Settings. Each has its own social metadata.
- `src/components/neuroplan/`: Shared shell, state provider, preferences, task/session dialogs, and focus timer.
- `src/lib/neuroplan/types.ts`: Zod schemas, TypeScript types, and defaults.
- `scoring.ts`: The exact sixteen questions, reverse scoring, eight support dimensions, and tentative explanations.
- `scheduler.ts`: Pure deterministic scheduling and shared move/conflict validation.
- `strategies.ts`: Editable task-breakdown templates and rule-based study strategy suggestions.
- `adaptation.ts`: Repeated-evidence rules with explicit decision history.
- `storage.ts`: Versioned, validated, isolated localStorage workspaces.
- `demo.ts`: Identical assignments and contrasting fictional profiles.
- `neuroplan.test.ts`: Algorithm, safety, adaptation, persistence, and isolation tests.
- `src/styles.css`: Semantic visual tokens and responsive design.

## Scoring

Reverse questions 3, 6, 12, 15, 16 using `6 - answer`. Average consecutive pairs, then normalize with `((average - 1) / 4) * 100`. Higher scores indicate greater self-reported support need. Score bands are product heuristics, not validated clinical cutoffs. Scores do not change when behavioral adjustments are accepted.

## Scheduling

The planner uses a deterministic greedy slot search over the next seven local calendar days. Deadline urgency is adjusted for importance and effort to create a task queue. Session duration uses explicit preferences, reduced for focus/complexity support or accepted shorter/chunking adjustments. Candidate slots are evaluated every five minutes, ranked by preferred focus time and day; deadline-support rules weight earlier days more heavily. Sessions within each task stay chronological.

Every slot must fit availability, avoid recurring or one-off commitments, finish before the deadline, stay under the daily limit, and leave at least five minutes between sessions. Completed, partial, skipped, and locked records remain during replans. Recorded actual work reduces remaining estimates; skipped work returns to the queue. Unplaceable work is surfaced with remaining minutes and practical options. This is a transparent heuristic, not an optimizer or scientific brain-type matching engine. Explicitly moved sessions are validated and locked.

## Adaptation

At least two relevant observations are needed: difficult starts (rating 4–5), distraction, overwhelm, deadline-adjacent missed sessions, or durations exceeding estimates by over 20%. Suggestions must be accepted or rejected. Accepted adjustments add a five-minute launch, cap blocks at fifteen minutes, prefer earlier milestones, or add a 20% estimate buffer. Acceptance regenerates feasible future sessions. Decisions can be reset in Insights or Settings. Original questionnaire responses remain unchanged.

## Persistence and privacy

Validated schema-v1 JSON is stored as `neuroplan.v1.personal`, `.morning`, or `.evening`. Invalid data safely falls back to an empty state. Export downloads JSON; erase deletes the current workspace after confirmation. Data is not synced or encrypted: people sharing this browser may access it, and clearing browser data removes it. The focus timer stores remaining time and timestamp in a separate workspace key, accounting for elapsed running time when reopened after refresh. A font request goes to Google Fonts, but planner data is never transmitted to it.

## Research boundaries

Inspired by an exploratory student-led questionnaire with approximately 130 responses, for a 2026 Congressional App Challenge prototype. The survey is not established as clinically or psychometrically validated. This application is not a medical assessment or diagnosis, and does not claim validated outcomes or permanent brain types. Insights use only saved check-ins, not invented statistics.

## Tests

`bunx vitest run src/lib/neuroplan/neuroplan.test.ts src/test/app-routing.test.tsx`

Tests cover exact/reverse scoring, invalid inputs, deterministic scheduling, breaks, daily limits, deadlines, commitments, impossible schedules, locked/completed retention, demo differences, move conflicts, repeated adaptation evidence, accept/reject effects, estimate buffers, skipped-work replanning, unchanged answers, persistence and isolation. End-to-end browser verification covers the real assessment → task → schedule → timer → two check-ins → accepted adaptation → refresh flow, plus phone overflow checks.

## MVP limitations

No cross-device synchronization or collaborative editing. Browser storage capacity and persistence depend on the browser. The schedule heuristic is not guaranteed globally optimal. Data export is supported; import is not included. Session completion tracks scheduled work; a task is marked done explicitly in My Tasks. Fictional demos begin without fabricated outcome history; run actual check-ins to demonstrate adaptation.
