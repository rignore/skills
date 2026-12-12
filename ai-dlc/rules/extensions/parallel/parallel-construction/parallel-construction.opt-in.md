# Parallel Construction — Opt-In

**Extension**: Parallel Construction

**Default**: enabled — option A (parallel construction; falls back to sequential when preconditions fail). Since 2026-10-17 this extension is a technical-detail (class B) choice and is **not asked** (`workflow.md` Extensions Loading, `common/decision-authority.md`). Record it as `Yes (default)` and proceed; present the prompt below only if the user asks to change it.

## Opt-In Prompt

Present this decision in the Requirements Analysis chat. Explain that parallel construction means building dependency-independent units at the same time in isolated git worktrees, then merging them in dependency order. The agent records the response; the user does not edit this file.

```markdown
## Question: Parallel Construction
Should independent units be built in parallel, using a dependency-ordered wave schedule and frozen inter-unit interface contracts?

A) Parallel construction (Recommended when two or more units are independent) — produce a dependency wave schedule and frozen boundary contracts, build independent units concurrently in isolated worktrees, and merge in order. Benefit: shorter elapsed time and fewer approval round-trips. Cost/risk: broader reviews and merge/integration coordination. Requires a git repository; otherwise execution falls back to sequential construction.
B) Sequential construction — finish design, code, and review for one unit before starting the next. Benefit: simpler reviews and integration. Cost/risk: longer elapsed time when units could have run independently.
X) Other — describe the scheduling or approval boundary you want in chat.
```
