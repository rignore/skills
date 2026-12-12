# Autonomous Unit Loop (CONSTRUCTION Autonomy Contract)

Introduced 2026-10-17 (`docs/plans/autonomy-redesign-2026-10-17.md` §2-2, §2-3). This is the **default** CONSTRUCTION mode. It applies when the CONSTRUCTION autonomy contract was approved at the Units Generation gate. Without that approval, `workflow.md` falls back to the supervised per-stage flow.

Decision ownership inside this loop follows `common/decision-authority.md` (A / B / C / D). Test scope follows `construction/test-execution.md`.

## 1. The Autonomy Contract (approved once, at Units Generation)

The Units Generation completion gate presents, together with the unit decomposition, a contract with five parts. The agent writes it to `aidlc-docs/construction/autonomy-contract.md`:

1. **Unit goal files** — one `aidlc-docs/construction/{unit-name}/goal.json` per unit (schema: `templates/goal.schema.json`).
2. **Verification command table** — every command that any `doneWhen` uses, with its test tier. Approving the table approves running these commands repeatedly without asking again.
3. **Round and time budget** — `fixRounds` (default 5) and `wallClockMin` per unit.
4. **The A list** — `common/decision-authority.md` §2, plus any project-specific A items.
5. **Test tier table** — `construction/test-execution.md` §1, with the project's actual commands.

After this approval CONSTRUCTION does not ask the user anything except: (a) the batched A questions before units start (`decision-authority.md` §3), and (b) the W3 wave gate (§7). Record the approval in `audit.md` and in `aidlc-state.md` as `## CONSTRUCTION Mode: autonomous (contract approved {timestamp})`.

## 2. Goal File

```json
{ "unit": "u5", "acceptance": ["AC-12","AC-13"],
  "doneWhen": [{"cmd":"npm run test:gateway -- --filter u5","exit":0,"tier":"package"},
               {"cmd":"node scripts/check-contract.mjs u5","exit":0,"tier":"package"}],
  "allowedPaths": ["packages/gateway/src/u5/**","packages/gateway/test/u5/**"],
  "forbidden": ["deleting or skipping tests", "A-class contract change"],
  "budget": {"fixRounds": 5, "wallClockMin": 90}, "escalate": ["see decision-authority.md A list"] }
```

- `doneWhen` commands are machine checks. Each names its tier (`construction/test-execution.md`); a `doneWhen` never requires the full regression suite unless the unit changes a shared or core module.
- `allowedPaths` is fixed at unit start. An edit outside it is B (record a ruling, proceed) unless it touches a frozen contract's meaning, a shared or core module owned elsewhere, or another A item — then the unit is `blocked`. "Limited one-time" path approvals are no longer requested.

## 3. Loop Steps (per unit)

1. **Design** — write one `aidlc-docs/construction/{unit-name}/design.md` that merges the applicable Functional Design, NFR Requirements, NFR Design, and Infrastructure Design content (each stage's rule file still defines *what* to cover; skip sections the stage's Execute-IF conditions do not trigger). No gate. B choices go to `rulings.md`.
2. **Code plan** — write `aidlc-docs/construction/plans/{unit-name}-code-generation-plan.md` with checkboxes (`code-generation.md` Part 1, TDD ordering if enabled). No gate.
3. **Implement** — execute the plan inside `allowedPaths`; update checkboxes as steps finish.
4. **Check** — run every `doneWhen` command once. Run the tests the way `test-execution.md` prescribes (targeted during fix rounds, package tier for completion).
5. **Independent review** — a fresh reviewer subagent receives only the diff and the plan (`subagent-code-review.md` CR-01) and reports correctness and requirement defects. Its report goes to `aidlc-docs/construction/{unit-name}/code/review-report.md`.
6. **Decide** — if every `doneWhen` exited with its expected code **and** the review has zero Critical findings, the unit is `passed`. Otherwise this is a failed round: go to §4, then back to step 3.

**Completion is decided only by step 6.** The implementing agent's statement that the unit is done is not evidence and is ignored. A `passed` status is valid only for the exact commit the checks and the review ran on; a later code change in the unit invalidates it.

## 4. After a Failed Round: Research Before the Next Fix

A failed round (any `doneWhen` failure, or any Critical review finding) does not go straight to another fix. First append one entry to `aidlc-docs/construction/{unit-name}/research-notes.md` (template `templates/research-notes.md`) with these five items:

1. **Failure evidence** — failing test names or check names and a short summary of the output.
2. **Root-cause hypotheses** — at least two, each with how it was checked (code reading, logs, reproduction).
3. **Adopted hypothesis** — which one and the evidence.
4. **Changes fixed for this round** — 1 to 3 concrete changes, written before editing code. Only these changes are made in the round.
5. **Difference from the previous round** — what is different from the approach that failed last time.

Rules:

- **Repeating the approach of the immediately preceding failed round is forbidden.** If item 5 cannot name a real difference, the round does not start; do more research or stop with a blocked report.
- If the research shows the cause is an A item (a contract's meaning, scope, a shared module owned elsewhere, a secret, an external side effect), do not spend the remaining rounds: set the unit `blocked` immediately and write `blocked-report.md`.
- The research step does not count as a fix round, but its time counts toward `wallClockMin`.
- Do not relax a `doneWhen` command, delete or skip a test, or rename the unit to reset the round count.

## 5. Budget Exhaustion: Blocked Report, No Question

When `fixRounds` is used up or `wallClockMin` is exceeded:

1. Write `aidlc-docs/construction/{unit-name}/blocked-report.md` (template `templates/blocked-report.md`): the blocking cause, what was tried (linking the research-notes entries), two alternatives, and a recommendation.
2. Set the unit `blocked` in `unit-state.json`.
3. Continue with the next unit that does not depend on it. Do not ask the user.

The user sees all blocked units of the wave at once at the W3 gate.

## 6. State File: `unit-state.json`

`aidlc-docs/construction/unit-state.json` is the machine state of CONSTRUCTION. It, together with git, is what a resumed session reads; the conversation is not state.

```json
{ "wave": 2,
  "units": {
    "u5": { "status": "running", "round": 2, "startedAt": "2026-10-17T01:00:00Z",
            "headSha": "abc1234", "lastCheck": {"at": "...", "allPassed": false},
            "blockedReason": null }
  } }
```

- Status values: `pending → running → verifying → passed`; `needs_fix` after a failed round; `blocked` after §4 (A cause) or §5.
- Write the file atomically (write a temporary file, then rename). Never infer `passed` for a unit whose last recorded status was `running` or `verifying`; re-run its checks.
- On resume, read this file and continue the first non-terminal unit without asking (`common/session-continuity.md`).
- `aidlc-state.md` keeps the human-readable stage status and points to this file.

**Removed stop conditions**: token counts or token budgets are never a stop condition. The "same blocker for three consecutive turns → blocked" rule is not used; §4 and §5 replace it.

## 7. The W3 Wave Gate (the only CONSTRUCTION gate)

A wave is a row group of `unit-of-work-waves.md` (parallel-construction PC-01). Without that file, all units together form one wave.

When every unit of the wave is `passed` or `blocked`:

1. Run the full regression tier once (`test-execution.md`).
2. Write `aidlc-docs/construction/{wave}/design-view.md` from `templates/design-view.md` and render it with `node <skill-dir>/templates/render-design-view.mjs aidlc-docs/construction/{wave}/design-view.md`, which writes `design-view.html` next to it.
3. Present the W3 gate. At this gate the user does three things:
   - decides each blocked unit (choose one of the alternatives in its `blocked-report.md`, or another boundary);
   - reads the wave's `rulings.md` entries (via design-view);
   - reads `design-view.html` and leaves **at least one question**. The agent records the questions in `aidlc-docs/construction/{wave}/pm-questions.md` (template `templates/pm-questions.md`) and answers them in the same file when the next wave starts.
4. **Pass condition**: the user has left at least one question and explicitly approved the merge. Then the orchestrator merges (parallel-construction PC-05) and the next wave starts.

Record the gate prompt and the raw response in `audit.md`.

## 8. Tool Mapping

The rules above are the same for every tool. Only the driver differs.

| Tool | How the loop is driven | Where state lives |
|---|---|---|
| Claude Code | `/goal` with a condition such as "every `doneWhen` in `aidlc-docs/construction/{unit}/goal.json` exits 0 and `code/review-report.md` has 0 Critical findings, or stop after N turns"; or a Stop hook that runs the same check script and blocks the stop while it fails | `unit-state.json`, git |
| Codex | ExecPlan style: a `Plans.md` with one milestone per unit, the stop-and-fix rule, and the instruction "do not ask for the next step"; resume with `codex exec resume` | `unit-state.json`, git |

The `N turns` in a `/goal` condition is a safety stop for the driver, not a budget; the unit budget is `fixRounds` and `wallClockMin`.
