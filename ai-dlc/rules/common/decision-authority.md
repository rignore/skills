# Decision Authority Contract

Introduced 2026-10-17 (autonomy redesign, `docs/plans/autonomy-redesign-2026-10-17.md` §2-1). This file decides **who** owns a decision. `question-format-guide.md` decides **how** a user-owned decision is asked. When the two seem to disagree, this file decides whether a question is asked at all.

## 1. Four Decision Classes

| Class | Name (한국어) | Who decides | What happens |
|---|---|---|---|
| **A** | Structure and policy (구조·정책) | The user | Asked in chat. In CONSTRUCTION, collected in one batch before units start (§3); if one appears mid-unit, that unit becomes `blocked` |
| **B** | Technical detail (기술 세부) | The agent | Decided from evidence and recorded in `rulings.md` (§4). The user reads the ledger afterwards; no question |
| **C** | Pass confirmation (통과 확인) | A machine check | Removed from CONSTRUCTION. Replaced by `doneWhen` commands and an independent review (`construction/autonomous-unit-loop.md`) |
| **D** | Limit or error (한도·오류) | Nobody is asked | The agent stops that unit, writes `blocked-report.md`, and continues with other units. The user sees the blocked bundle at the W3 wave gate |

INCEPTION stage gates keep their existing approval behavior (they freeze scope and architecture, which are A). This contract changes CONSTRUCTION.

## 2. The A List

Only the following are A. Anything not on this list is B, C, or D.

1. **Scope change** — adding, removing, or redefining a requirement, story, acceptance criterion, or unit boundary; any `[미결]` (unresolved) item in a prd-flow specification; any business rule the agent would otherwise have to guess.
2. **Externally exposed data contract** — a change to the *meaning* of an interface or to *who calls it* (see §5 for the PC-02 redefinition). Public API, event, or persisted schema whose consumers live outside the workspace.
3. **Security and secrets** — credentials, keys, tokens, access-control policy, handling of personal data, the Security Baseline opt-in.
4. **Cost, external payment, and terms** — paid services, real payment calls, accepting licenses or terms of service, new vendors.
5. **Irreversible operations** — deleting data or files outside the unit's own scratch output, `git push --force`, history rewrites, database migrations on shared data.
6. **Side effects outside the workspace** — `git push`, publish, deploy, merge to `main`, sending messages, calling production systems.
7. **Plan breakdown** — the approved plan no longer holds and every remaining path would be a guess (for example, an INCEPTION artifact contradicts the code that must implement it).

If a decision is on the list, the agent does **not** recommend-and-proceed. It presents the decision with a recommendation per `question-format-guide.md` and waits.

## 3. Batched A Questions Before Units Start

- Before any unit of a wave starts, the orchestrator scans every unit's `goal.json`, design inputs, and the contracts for A items, and asks all of them **in one batch** (one chat turn, each item in the `question-format-guide.md` shape). Where possible, attach this batch to the preceding gate (Units Generation for the first wave, the previous wave's W3 gate otherwise) so it does not add a stop.
- Units with no open A item may start immediately; only units that depend on an unanswered A item wait.
- If no A item exists, no question is asked.
- An A item discovered **during** a unit: stop that unit, set it `blocked` in `unit-state.json`, write `blocked-report.md` naming the A item, and continue with the other units of the wave. Do not ask mid-wave unless every remaining unit of the wave is blocked.

## 4. B Decisions: `rulings.md`

Every material B decision is recorded at `aidlc-docs/construction/{unit-name}/rulings.md` in the shape below, in the same turn it is made. "Material" means another engineer could reasonably have chosen differently and the choice affects behavior, interfaces, tests, or structure.

```markdown
## R-{unit}-{NN}: [plain-language title]
- **When**: [ISO 8601 timestamp]
- **What**: [the decision and its concrete effect]
- **Why**: [evidence: spec section, code, test, measurement]
- **Alternatives**: [options not taken, one line each, with the reason]
- **Touches**: [files, contract entries, or design-view chapter/diagram element affected]
- **Spec link**: [spec section if it fixes a `[개발 위임]` (delegated) item, else "—"]
```

- Rulings are append-only. A reversed ruling gets a new entry that references the old one.
- Rulings feed the "에이전트가 정한 것" (what the agent decided) section of `design-view.md`.
- A flaky-test re-run, an out-of-`allowedPaths` change that is B, and a contract-document update under §5 are each recorded as a ruling.

## 5. PC-02 Redefinition (Frozen Contracts)

The parallel-construction rule PC-02 froze inter-unit contracts and required re-approval for any change. Field-level edits were escalated as if they were scope changes. From now on:

| Change to a cross-unit contract | Class | Handling |
|---|---|---|
| The interface's **meaning** changes (what a call does, what a field means, a state's semantics) | A | Unit `blocked`, asked at the next batch |
| The interface's **callers** change (a new consumer, a removed consumer, a provider moves to another unit) | A | Unit `blocked`, asked at the next batch |
| Adding an optional field, making a field nullable, fixing the exact error-code or error-shape, tightening a type that every caller already satisfies | B | The agent updates `unit-interface-contracts.md`, records a ruling in every affected unit's `rulings.md`, and continues |

When unsure whether a change alters meaning, treat it as A.

## 6. CR-05 Is Abolished

The subagent-code-review rule CR-05 (two automatic fix rounds, then escalate to the user) is abolished. Fix rounds, the research step after a failed round, and budget exhaustion are governed by `construction/autonomous-unit-loop.md` (default `fixRounds: 5`, then `blocked-report.md`, no question). "Limited one-more-round" approvals are no longer requested.

## 7. Relationship to Other Rules

- `question-format-guide.md` applies to A decisions and to INCEPTION gates.
- `error-handling.md` "Do Not Proceed" clauses apply only where the cause is an A item; B causes are decided and recorded; D causes produce a blocked report.
- `construction/autonomous-unit-loop.md` applies this contract inside CONSTRUCTION.
- prd-flow specification tags: `[기획 확정]` (planner-confirmed) cannot be changed — changing one is A; `[개발 위임]` (delegated to development) is B and is recorded in rulings; `[미결]` (unresolved) is A.
