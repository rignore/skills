# Subagent Code Review Rules

## Overview

These rules add an **isolated code review** to the Code Generation stage. After a unit's code is generated (`construction/code-generation.md` PART 2) and before the completion message is presented to the user, a separate reviewer subagent evaluates the generated code against the approved plan. The reviewer is deliberately isolated from the generation context so it judges "the plan vs. the result" without the bias of having authored the code.

This mirrors the generation-≠-evaluation separation used elsewhere in this toolchain: the entity that produces an artifact does not grade it.

**Enforcement**: At the Code Generation stage, the model MUST run the reviewer and resolve all blocking findings before presenting the stage completion message. In autonomous CONSTRUCTION (`construction/autonomous-unit-loop.md`), the review is step 5 of the unit loop and "0 Critical findings" is half of the unit's completion condition; there is no completion message.

**Revised 2026-10-17**: CR-05 (two automatic fix rounds, then escalate to the user) is abolished — see `common/decision-authority.md` §6. The reviewer input is the diff and the plan only, and the report covers correctness and requirement defects only.

### Blocking Review Finding Behavior

A **blocking review finding** is any finding the reviewer classifies as **Critical** (see CR-03). A blocking review finding means:
1. The finding MUST be listed under a "Code Review Findings" section with its severity, the affected file, and the plan reference it violates
2. The unit MUST NOT be marked complete (autonomous mode) or present the "Continue to Next Stage" option (supervised mode) until all Critical findings are resolved. Waiving a Critical finding is a user decision taken only at a gate
3. The model MUST route Critical findings into the next fix round of the unit loop (`construction/autonomous-unit-loop.md` §4–§5)
4. The finding MUST be logged in `aidlc-docs/audit.md` with severity, file, and plan reference

### Default Enforcement

Critical findings are **blocking** by default. Major findings are **non-blocking** — the implementing agent decides whether to fix or defer each one (a class B decision recorded in `rulings.md`) and they surface in the wave's design view; they do not stop the workflow.

### Verification Criteria Format

Verification items in this document are plain bullet points describing compliance checks. Each item should be evaluated as compliant or non-compliant during review.

---

## Rule CR-01: Reviewer Isolation

**Rule**: The reviewer MUST run as a separate subagent invocation that does NOT receive the generation session's conversation, reasoning, or trial-and-error history. The reviewer receives only a **review context pack** of two things:

**Provided to the reviewer**:
- **The diff** of the unit against its base commit (created/modified files; for new files, their contents). The diff includes the unit's code summary documents under `aidlc-docs/construction/{unit-name}/code/` (TDD red/green records when TDD is enabled).
- **The plan**: the unit's code generation plan (`aidlc-docs/construction/plans/{unit-name}-code-generation-plan.md`), which carries the assigned stories, acceptance criteria, expected interfaces and contracts (code-generation.md Step 3), and the unit's `goal.json`.

**NOT provided to the reviewer**:
- The generation conversation or the generating model's chain of thought
- The implementing agent's claim that the work is done or passes
- Full test logs (whether `doneWhen` passed is decided by the commands themselves, not by the reviewer)
- Any instruction to be lenient or to assume the code is correct

**Verification**:
- The reviewer is invoked as a distinct subagent, not the same context that generated the code
- The review context pack contains the diff and the plan
- The review context pack excludes the generation conversation/reasoning and the author's completion claim

---

## Rule CR-02: Review Scope — Correctness and Requirement Defects Only

**Rule**: The reviewer reports only two kinds of defect, judged against the plan:
- **Correctness defects**: the code does something wrong — a concrete input or state produces a wrong result, a crash, data loss, a security hole, or a race.
- **Requirement defects**: an assigned story or acceptance criterion is not implemented or not covered by any test; a contract in the plan is violated (method signature, endpoint, shared data shape); a file outside the unit's `allowedPaths` was changed without a ruling; a TDD red record is missing when TDD is enabled.

**Do not over-report.** Style, naming, formatting, structure preferences, "could be cleaner", speculative future needs, and alternative designs are **not findings** and MUST NOT be reported. A finding that cannot name a concrete failing input/state or a specific violated plan item is not a finding. Over-reporting creates fix rounds that change nothing the user cares about and burns the unit's budget.

The reviewer MUST NOT propose scope changes, redesigns, or new features. Whether tests pass is decided by the `doneWhen` commands, not by the reviewer.

**Verification**:
- Each finding references a specific plan item, contract, or acceptance criterion, or a concrete failing input/state
- The reviewer did not introduce new requirements, redesign proposals, or style findings
- The review covered correctness, story and acceptance-criterion coverage, contract compliance, and boundaries

---

## Rule CR-03: Severity Classification

**Rule**: Every finding MUST be classified into exactly one severity. The reviewer outputs findings with this schema: `severity · file · issue · plan_reference_or_failing_input`.

| Severity | Meaning | Blocking |
|---|---|---|
| **Critical** | A correctness defect with a concrete failing input/state; an assigned story or acceptance criterion not implemented or with no test; a contract in the plan violated; files modified outside `allowedPaths` without a ruling; when TDD is enabled, a red confirmation missing | Yes — blocks unit completion |
| **Major** | A planned edge case or error path not handled, where the failing input is concrete but the impact is limited | No — the implementing agent fixes or defers it and records a ruling |

Style, naming, and formatting are not reported (CR-02); the former Minor severity is retired.

The reviewer MUST default to the higher severity when a finding is ambiguous between two levels (lean toward blocking rather than waving through).

**Verification**:
- Every finding has exactly one severity from {Critical, Major}
- Contract violations, boundary breaches, and tests entirely absent for an assigned story are classified Critical
- Ambiguous findings are classified at the higher severity, not the lower

---

## Rule CR-04: Critical Findings Block Completion

**Rule**: If the review produces any Critical finding, the unit is not complete. The model MUST route the Critical findings into the next fix round of the unit loop (`construction/autonomous-unit-loop.md` §4: research note first, then 1–3 fixed changes). Major findings do not block; the implementing agent records how each was handled in `rulings.md`, and they surface in the wave's design view.

**Verification**:
- No unit was marked complete (and no completion message was presented in supervised mode) while a Critical finding was open
- Every Major finding has a ruling (fixed or deferred, with the reason)
- The blocking behavior matches the "Blocking Review Finding Behavior" in the Overview

---

## Rule CR-05: (Abolished 2026-10-17) Fix Rounds Follow the Unit Loop

The former bounded auto-fix loop (two fix rounds, then escalate to the user) is abolished (`common/decision-authority.md` §6). Critical findings are fixed in the rounds of `construction/autonomous-unit-loop.md`:

- Before each fix round, a research note with the five required items is written (§4), and the approach of the immediately preceding failed round may not be repeated.
- Each fix round may change only what the research note fixed (1–3 changes), within `allowedPaths`, without A-class contract changes, without deleting or skipping tests, and (with TDD) preserving red-before-green for new tests. The fix may be done by the implementing agent or a fresh fix subagent given the findings and these constraints.
- After each fix round, the `doneWhen` checks run and the reviewer (CR-01) re-runs on the updated diff.
- If the cause is an A item, the unit is blocked immediately. When `fixRounds` (default 5) or `wallClockMin` is used up, the unit is blocked with `blocked-report.md` — no question is asked; the user decides at the W3 wave gate.

**Verification**:
- Every fix round after a failed review has a research-notes entry, and no round repeated the previous failed approach
- The reviewer re-ran after each fix round
- No fix round changed an A-class contract, deleted or skipped tests, or left `allowedPaths` without a ruling
- Budget exhaustion produced a blocked report, not a user question or an infinite loop

---

## Rule CR-06: Review Report Artifact and Audit

**Rule**: The full review output (all findings across all rounds, with severities and resolutions) MUST be saved to `aidlc-docs/construction/{unit-name}/code/review-report.md`. The orchestrator (the main workflow session) — NOT the reviewer or fix subagents — writes the audit summary to `aidlc-docs/audit.md`: the finding counts by severity, the number of fix rounds, and the final disposition (all resolved / blocked).

Subagents (reviewer and fix) MUST NOT write to `aidlc-docs/audit.md` or `aidlc-docs/aidlc-state.md`. Shared state is written only by the orchestrator.

**Verification**:
- A review-report.md exists for the unit capturing all findings and resolutions
- The audit.md entry was written by the orchestrator, summarizing counts, rounds, and disposition
- No subagent wrote to audit.md or aidlc-state.md

---

## Enforcement Integration

These rules apply to the following AI-DLC stage:

| Stage | Applicable Rules | Enforcement |
|---|---|---|
| Code Generation (Generation) | CR-01 through CR-04, CR-06 (CR-05 abolished) | The reviewer runs after each implementation round; Critical findings block unit completion until resolved or the unit is blocked |

At the Code Generation stage:
- Run the reviewer subagent (CR-01) after PART 2 generation completes, before the completion message
- Classify findings by severity (CR-03) and block on Critical (CR-04)
- Resolve Critical findings via the fix rounds of `construction/autonomous-unit-loop.md` (research first, blocked report on budget exhaustion)
- Save the review report and write the audit summary from the orchestrator (CR-06)
- Surface Major findings and their rulings in the wave's design view (supervised mode: in the completion message)

---

## Interaction with Other Extensions

- **TDD**: When enabled, a missing red confirmation record (TDD-02) for a logic layer is a Critical finding (CR-03), and failing/missing tests are Critical.
- **Parallel Construction**: When enabled, the reviewer runs per unit inside that unit's worktree after implementation and before merge. The merge (and any conflict resolution) is performed by the orchestrator only after the unit's review is clean. Fix rounds run within the unit's worktree.
- **Security Baseline / PBT**: Their blocking findings are evaluated at their own stages per their Enforcement Integration; the reviewer additionally treats an un-remediated blocking finding from an enabled extension as a Critical review finding if it appears in generated code.
