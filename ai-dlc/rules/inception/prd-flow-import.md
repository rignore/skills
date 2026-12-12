# PRD-Flow Import (Adapter)

## Purpose

This organization runs a separate pipeline (`prd-builder-discovery` → `prd-to-tickets` → `wireframe-description`, collectively "prd-flow") that already produces, per project directory: a `context.json` (SoT config), a PRD in Notion (business problem/why/what, functional + non-functional requirements, personas), a `tickets/tickets.md` (git-based Epic/Story/Task breakdown with acceptance criteria), and a `wireframe/descs/data.json` (component-level operational policy: calc formulas, thresholds, validation rules, exception handling).

When a working directory is a prd-flow project, Requirements Analysis and User Stories must be **imported** from these sources, not re-elicited from scratch. This file replaces the normal execution of `inception/requirements-analysis.md` and `inception/user-stories.md` for such a project. It does not replace any other stage — Workspace Detection, Workflow Planning, Application Design, Units Generation, and CONSTRUCTION all run per `workflow.md` unmodified.

**Trigger**: SKILL.md STEP 0, option 4 (prd-flow detected). See "Detection" below for the exact check.

## Detection

Run this check at STEP 0, before loading `workflow.md`:

1. Check `./context.json` (case: current working directory IS `prd-flow/{feature_slug}/`).
2. If not found, glob `./prd-flow/*/context.json` (case: current working directory is the project root).
3. **Zero matches** → not a prd-flow project. Fall through to STEP 0 options 1-3 silently, no message shown.
4. **Multiple matches** → ask exactly one routing decision in the active chat via `common/question-format-guide.md`, listing each candidate's project identifier (`feature_slug`) and creation time (`created_at`) as explained options, plus "X) None of these — use normal PRD input instead". Do not proceed until the user answers in chat and the agent records the decision.
5. **Exactly one match** → validate minimal schema: the file must parse as JSON and contain a non-empty string `feature_slug` field AND a non-empty string `context` field. These two are the only fields confirmed present across all observed real `context.json` files; the file is otherwise a free-form, project-specific schema.
   - **Valid** → this is a prd-flow project. Proceed to Prerequisites, then PART 1.
   - **Invalid** (parse error, or either field missing/empty) → not a prd-flow project. Fall through to STEP 0 options 1-3 silently.

### Known Limitation (state honestly, do not paper over)

There is no dedicated marker field (e.g. `type: "prd-flow"`, `schema_version`) in the real `context.json` files observed. The `feature_slug` + `context` check is a heuristic, not a guaranteed signature — a `context.json` from an unrelated tool with those two field names would false-positive. If in doubt, the routing question in Detection step 4's "Other" branch is the escape hatch; do not add a stronger detection mechanism unilaterally, since no stronger signal exists in the schema today.

## Prerequisites

- None beyond passing Detection above. This adapter's PART 1 runs entirely within STEP 0, before `workflow.md` is even loaded — it does not wait on Workspace Detection.
- PART 2 (Requirements Analysis import) and PART 3 (User Stories import) each additionally require: Workspace Detection complete (same prerequisite as the stages they replace), because they only execute when `workflow.md`'s orchestrator reaches those stage slots.

---

# PART 1: Source Ingestion & Gap Analysis

Runs at STEP 0, immediately after Detection succeeds.

## Step 1: Initialize Import State Stub

Before doing any other work, write an initial breadcrumb so an interrupted import is resumable and never silently mistaken for "not started":

Create/update `aidlc-docs/aidlc-state.md` with:
```markdown
# AI-DLC State Tracking

## Project Information
- **Project Type**: [Greenfield/Brownfield — leave as TBD, Workspace Detection sets this later]
- **Start Date**: [ISO timestamp]
- **Import Source**: prd-flow (feature_slug: [value])
- **Current Stage**: INCEPTION - Requirements Analysis (prd-flow import in progress)

## Import Source: prd-flow
- **Status**: IN PROGRESS
- **Detected At**: [ISO timestamp]
- **Source Directory**: [absolute path to prd-flow/{feature_slug}/]
- **feature_slug**: [value]
- **context**: [general/other value found]
```

This is additive: it does not repurpose the existing `Project Type` enum (still `Greenfield`/`Brownfield`, decided later by Workspace Detection as normal) — it adds a parallel `Import Source` field. Reusing `Project Type` for this would break `common/error-handling.md`'s consistency checks, which key off that field expecting exactly two values.

## Step 2: Locate and Validate context.json

Already done in Detection. Load the full file into working context. Record every field present (not just the two validated ones) — later steps consume `domain_knowledge_skills`, `design_system_skill`, `ux_writing_skill`, and whichever PRD-location field is present (see Step 3).

## Step 3: Resolve and Fetch PRD

`context.json` has no fixed field name for the PRD's Notion location (naming varies per project — confirmed by direct inspection of 10 real files). Try these fields in order, use the first non-empty one found:

1. `prd_local_path` (a relative path to a locally-committed, content-identical mirror of the PRD — e.g. `notion-pages/full-prd.md`, seen in `personalized-federated-learning`). If present, **read this file directly instead of calling `notion-fetch`** — the content is already materialized on disk, so a live fetch is a redundant side-effecting call, not a more-authoritative source. If `context.json` also carries one of fields 2-6 below alongside it, keep that id/URL purely for citation in the manifest (Step 8) — do not fetch it.
2. `prd_notion_page_id`
3. `prd_notion_version_page_id` / `prd_version_page_id`
4. `prd_notion_url`
5. `notion_links.prd`
6. `notion_pages.full_prd_id` (legacy schema, seen in `legacy project`)

- **`prd_local_path` found** → read the local file. Treat as PRD content available for PART 2/3, same as a successful fetch.
- **One of fields 2-6 found (no `prd_local_path`)** → fetch via `mcp__claude_ai_Notion__notion-fetch` with the resolved id/URL.
  - **Fetch succeeds** → PRD content available for PART 2/3.
  - **Fetch fails** (404, auth error — a real observed failure mode) → log the failure in `aidlc-docs/audit.md` (Context: "PRD fetch failed, degrading to PRD-less import"), treat as PRD unavailable, continue.
- **Not found in context.json** → treat as PRD unavailable, continue. Do not block the import on this alone.

**Degradation rule**: PRD unavailable does not stop the import. `tickets.md` + `context.json` alone can seed Requirements Analysis (see Mapping Table A, "if PRD absent" column). Sections that only the PRD carries (Business Context narrative, persona descriptions, KPI framing) become candidate gaps, evaluated in Step 6 like any other area.

## Step 4: Load tickets.md (if present)

Check `{prd-flow project dir}/tickets/tickets.md`. If absent, record `tickets_available: false` in the manifest (Step 8) and skip all tickets.md-sourced mappings — Requirements Analysis import (PART 2) still runs from PRD + context.json alone; User Stories import (PART 3) cannot run without it and falls back entirely to standard `user-stories.md` execution (see PART 3, Step 15). This is not an error state — a prd-flow project that hasn't reached `prd-to-tickets` yet is a legitimate real scenario.

If present, parse:
- YAML frontmatter: `prd_url`, `prd_version`, `epic.*`, `children[]` (each with `notion_page_id`, `type`, `title`, `story_points`, `labels`)
- Body: Epic section (`## 1. 요약`, `## 2. 배경 및 목적`, `## 3. 주요 요구사항`), and one `## Story: {title}` or `## Task: {title}` section per `children[]` entry, in the same order as the frontmatter list (this order equivalence is a documented invariant of tickets.md — rely on it, do not re-sort).
- **Epic-file layout**: if `{prd-flow project dir}/tickets/epics/` exists, `tickets.md` holds only the frontmatter and the bodies live in `tickets/epics/{epic_key}.md`. Read the frontmatter from `tickets.md`, then concatenate the Epic files in `epics[]` order and parse the result as the body above. All tickets.md-sourced mappings below apply to that concatenated body. If an `epics[]` key has no matching file, record it in the manifest as missing instead of guessing (`prd-to-tickets` SKILL.md, 「파일 구조·경로」).

## Step 5: Load descs/data.json (if present)

Check `{prd-flow project dir}/wireframe/descs/data.json`. If absent, record `data_json_available: false` in the manifest and skip business-logic-source.md generation (PART 2, Step 9) entirely — note in the manifest that Functional Design will need to elicit operational policy via its own normal question flow for this project, since no descs source exists to import.

If present, parse `screenPolicies[]`, `logicPolicies[]`, and, if present, `priorityPolicies[]` + `prioritySummary` + `backgroundPolicies[]` (`BG-n`). Handle the two known schema variants:
- camelCase (`screenPolicies`/`logicPolicies`, `componentId` present) — the common case.
- snake_case (`screen_policies`/`logic_policies`, no `componentId`, `logicPolicies[].refId` points to a screen-policy `num` instead) — seen in `sample-overdue`. Normalize both into the same internal shape before use.

## Step 6: Build Coverage Matrix (Question Suppression Rule)

**This is the mechanism that satisfies the hard requirement: never re-ask what PRD/tickets.md/context.json already answered.**

Evaluate every area below. An area is **COVERED** if its condition is met by at least one listed source; otherwise it is a **GAP**.

| Area | COVERED if... | Source(s) checked |
|---|---|---|
| Functional Requirements | ≥1 Story in tickets.md has a non-empty `## 요구사항 (Requirements)` section, OR the PRD has a functional-requirements section with content | tickets.md, PRD |
| Non-Functional Requirements | ≥1 Task exists in tickets.md, OR the PRD has a non-functional-requirements section with content | tickets.md, PRD |
| User Scenarios | ≥1 Story has a non-empty `## 유저 스토리 (User Story)` block (As a/I want to/So that) | tickets.md |
| Business Context | PRD has a business-problem/why section with content, OR the tickets.md Epic has a non-empty `## 2. 배경 및 목적` | PRD, tickets.md |
| Technical Context | `context.json.domain_knowledge_skills` is a non-empty array, OR the PRD mentions integration/system-boundary content, OR descs/data.json has `backgroundPolicies` (`BG-n`) entries | context.json, PRD, descs/data.json |
| Quality Attributes | PRD non-functional section mentions reliability/performance/security/testability, OR any tickets.md Task's `## 인수 조건` references them | PRD, tickets.md |
| User Personas | PRD has a personas section with ≥1 persona, OR every Story's "As a" role is present (can stand in as a minimal persona list) | PRD, tickets.md |
| Story Granularity / Format / Breakdown Approach | tickets.md exists with ≥1 Story (granularity and Story/Task split is already decided by `prd-to-tickets`'s own rules — do not re-litigate) | tickets.md |
| Acceptance Criteria | ≥1 Story has a non-empty `## 인수 조건 (Acceptance Criteria)` with ≥1 `- [ ]` line | tickets.md |
| User Journeys | ≥2 Stories share the **exact same "As a" clause string** (whitespace-normalized) — a journey can be derived by concatenating their As-a/I-want-to/So-that triples. Use exact-string identity as the test, not looser role-identity: two Stories whose "As a" clauses are different phrasings of what might be the same role (e.g. "학습을 실행한 에디터" vs. "모델 운영을 담당하는 에디터") are **not** treated as an automatic journey pair — note them separately as a "possible journey, unconfirmed phrasing match" instead of silently merging or silently discarding them. | tickets.md |
| Technical Constraints | `context.json.design_system_skill`/`ux_writing_skill` present, OR PRD/tickets.md state explicit constraints | context.json, PRD, tickets.md |

**Rule**: For every area marked COVERED, generate **zero** questions about it — do not create a clarifying-question entry, do not ask the user to confirm it, do not re-derive it independently. Use the source content directly in PART 2/3.

**Separately** (not a gap, do not conflate): any inline unresolved-policy marker already present in a source — any tickets.md AC line starting with `⚠` (not just the literal string `⚠ 정책 미정`; any text after the `⚠` marker counts, e.g. `⚠ 공수 확정(OQ-1·OQ-2) 후 이 작업을 서브태스크로 분할할지 재검토한다`), a descs/data.json `*`-prefixed provisional-value note (e.g. `"*10개는 프로토타입 시연용 임의값이다"`), or a PRD `[추가 확인 필요: ...]` bracketed marker — is a **pre-existing open decision**, not a genuine coverage gap and not an answer. Copy its original wording and anchor for traceability, search authoritative sources and existing decision/audit records for an explicit resolution, and never silently carry it forward as though it were settled. If it is still unresolved and materially affects product, policy, scope, architecture, or quality, resolve it in the active session under Step 7. If it is an implementation detail explicitly delegated to the agent, record the evidence-based agent decision and consequences instead of asking the user. Never invent a value or boundary.

## Step 7: Resolve Genuine Gaps and Source Open Decisions in Chat

For every area marked **GAP** in Step 6, present exactly one decision in the active chat following `common/question-format-guide.md`. Explain the missing behavior and each option's consequences in plain language. Do not batch multiple areas into one question. Do not exceed one decision per GAP area — if an area needs more than one to resolve, that is a sign the area should have been marked COVERED-partially and only the missing slice questioned, not the whole area re-litigated.

For each pre-existing open decision found in Step 6, first reuse an explicit resolution already present in an authoritative source or decision/audit record. If none exists, present the original marker and source-backed context as a session decision; the marker itself does not count as the user's answer. Do not re-ask the surrounding COVERED area or paraphrase the marker into a different policy. If the available sources do not define safe options, state the missing evidence or decision owner and request that context instead of inventing an answer.

After each clear response, the agent writes the decided item to `aidlc-docs/inception/requirements/prd-flow-import-gap-questions.md` as an agent-owned compatibility decision ledger. The same ledger records reused prior decisions and delegated agent decisions with their authority and evidence. Do not create blank answer fields and never ask the user to edit the file. If Step 6 found zero GAP areas and zero pre-existing open decisions, do not create this file at all — skip directly to Step 8.

### Step 7.1 GATE: Await Session Decisions

Applies if Step 7 found a GAP or an unresolved material source decision. Present the next unresolved decision in chat and STOP. Do not proceed to Step 8 until every required user response has been received in chat, checked for contradiction/ambiguity, and written by the agent to the decision ledger, and every delegated agent decision has an explicit authority and evidence trail.

## Step 8: Write Import Manifest

Create `aidlc-docs/inception/requirements/prd-flow-import-manifest.md`:

```markdown
# prd-flow Import Manifest

## Resolved Sources
- **context.json**: [path] — context: [general/...], feature_slug: [value]
- **PRD**: [Notion page id/URL, or "NOT AVAILABLE — see degradation note"]
- **tickets.md**: [path, or "NOT AVAILABLE"]
- **descs/data.json**: [path, or "NOT AVAILABLE"]

## Coverage Matrix
| Area | Status | Source used |
|---|---|---|
| Functional Requirements | COVERED / GAP | ... |
[... one row per area from Step 6 ...]

## Import Decisions Resolved
[count] genuine gaps + [count] pre-existing open decisions — see agent-owned prd-flow-import-gap-questions.md / "none"

## Pre-Existing Open Decisions
[list of ⚠-prefixed AC markers / provisional-value anchors / PRD `[추가 확인 필요: ...]` markers found, with source, anchor ID, DECIDED/BLOCKED status, decision owner, and ledger reference]
```

This manifest is the audit trail for PART 4's completeness gate and for any human later asking "why wasn't I asked about X" — the answer is always traceable to a row in this table.

---

# PART 2: Requirements Analysis Import

Executes when `workflow.md`'s orchestrator reaches the Requirements Analysis stage slot. **Replaces `inception/requirements-analysis.md` entirely for this project** — do not also run that file.

## Field-Level Mapping (Table A)

| requirements.md target section | Source | Exact field / rule |
|---|---|---|
| Title / project identity | context.json | `feature_slug` |
| User request (intent summary) | PRD business-problem/why section | verbatim/condensed. **If PRD unavailable**: tickets.md Epic `## 2. 배경 및 목적` |
| Request Type | *Derived, not a literal source field.* Default `New Feature`. Override to `Enhancement` if a prior `aidlc-docs/aidlc-state.md` already exists for this `feature_slug` in this workspace. Override to `Refactoring`/`Migration` if the PRD's business-problem section's first two paragraphs contain the literal tokens "개선", "고도화", "리팩터", or "마이그레이션" as framing. |
| Scope Estimate | *Derived from tickets.md.* Count `children[]` entries (Story+Task, excluding Epic): 1 → `Single Component`; 2-4 → `Multiple Components`; 5+ → `System-wide`. **If tickets.md absent**: `Unknown — flagged as gap` (Step 6 area: Functional Requirements would already have caught this). |
| Complexity Estimate | *Derived from tickets.md.* Sum `story_points` across all `children[]`: ≤13 → `Simple`; 14-30 → `Moderate`; >30 → `Complex`. **If tickets.md absent or no `story_points` values**: `Unknown — flagged as gap`. |
| Functional Requirements | tickets.md: each Story's `## 요구사항 (Requirements)` subsections (`### A/B/C`), one FR group per Story, titled by Story title. Cross-referenced with PRD functional-requirements section content if present (PRD wording frames "why", tickets.md content supplies the itemized detail — do not duplicate, merge). | one FR group per Story |
| Non-Functional Requirements | tickets.md: each Task's `## 배경 및 필요성` + `## 목표` + `### 세부 항목`, one NFR group per Task. Cross-referenced with PRD non-functional section if present. | one NFR group per Task |
| Quality Attributes | *Not a separate top-level section — fold into the Non-Functional Requirements group it belongs to.* Source: PRD non-functional section language on reliability/performance/security/testability, and any tickets.md Task `## 인수 조건` line that references one of those attributes. Attach as a labeled note inside the relevant NFR group (e.g. "Quality Attribute: Reliability — ..."), not a new file section — the Step 6 coverage-matrix row for this area is satisfied by these NFR-group notes, it does not require its own subsection. | folded into adjacent NFR group |
| Technical Context | context.json `domain_knowledge_skills`, `design_system_skill`, `ux_writing_skill` — listed as known dependencies/integration points. If descs/data.json has `backgroundPolicies[]` (`BG-n`) entries, fold each one into whichever existing subsection its content actually belongs to (Business Context if it explains a business/operational premise, Technical Context if it describes a system/integration boundary, Traceability Appendix if it only restates something the PRD already states elsewhere). **Do not create a standalone "Background Policies" section** — `BG-n` is a descs/data.json authoring convenience, not a requirements.md content category. If a `BG-n`'s content is fully redundant with an existing PRD section, cite the anchor next to that PRD content instead of duplicating the text. | direct copy + BG-n folded per above |
| Open Questions / Source Decisions (new subsection) | Three source channels, each copied verbatim with its anchor and linked to its session or prior decision record: (1) tickets.md `⚠`-prefixed AC lines — any AC line beginning with `⚠`, not only the literal `⚠ 정책 미정` string; (2) descs/data.json `*`-prefixed provisional notes; (3) PRD `[추가 확인 필요: ...]` bracketed markers. The original marker is preserved, but an unresolved material decision must be asked in chat under PART 1 Step 7 rather than merely carried forward. | verbatim source + status/owner/decision reference |
| Traceability Appendix (new subsection) | every `D-n`/`K-n`/`OQ-n`/`FN-n`/`L-n`/`P-n` anchor found anywhere in tickets.md or descs/data.json, one line each with citing location. **`L-n`/`P-n` entries go here unconditionally** — even if no tickets.md AC cites that anchor by code — pointing to `business-logic-source.md#L-n`/`#P-n`; this is what makes every entry in `business-logic-source.md` reachable from `requirements.md` regardless of whether Step 10's inline-pointer trigger fired for it (see PART 5). | registry, not prose |
| Brief summary | synthesized from the above, not a separate source | — |

`requirements.md` gains two subsections (Open Questions, Traceability Appendix) beyond the stock template in `requirements-analysis.md` — this is additive, not a violation of that file's Step 7 shape, since this file replaces that stage's execution entirely for prd-flow projects.

## Step 9: Generate business-logic-source.md

**Skip this step entirely if `data_json_available: false` in the manifest** (PART 1 Step 5) — go directly to Step 10.

Create `aidlc-docs/inception/requirements/business-logic-source.md`: a verbatim, anchor-indexed transcription of every descs/data.json `logicPolicies[]` (`L-n`) entry, every `priorityPolicies[]` (`P-n`) entry if present, and every `screenPolicies[]` body that contains calc/threshold/validation/exception-handling content.

**Inclusion test for `screenPolicies[]` entries** (the `L-n`/`P-n` entries are always included, no test needed): include an entry if it has **any** square-bracket header at all (e.g. `[...기준]`, `[...판정]`, `[...동작]`, `[비활성 조건]`, `[선택 가능 조건]`, `[표시 조건]`, or any other `[...]`-wrapped label — the bracket itself is the signal, the specific wording inside it is not diagnostic), **or** a numeric threshold, **or** a `*`-prefixed provisional-value note. The three examples in earlier drafts of this rule (`[...기준]`/`[...판정]`/`[...동작]`) are illustrative, not an exhaustive whitelist — do not require an exact match against them. When an entry is ambiguous, include it: Step 24's completeness gate treats a missing policy field as FAIL, which is more expensive to recover from than an extra entry in business-logic-source.md.

For each entry, preserve:
- Its `num` (the anchor id — `L-2`, `P-1`, etc.)
- Its full `body` text **verbatim** — never paraphrase a formula or threshold
- Its `componentId`/`refId` and `screen`/`refScreen` (which UI element it attaches to)
- Any `*`-prefixed provisional-value caveat, kept attached to its number — **losing this caveat while keeping the number is a distinct failure mode** (a placeholder value silently becomes "final"), checked explicitly in PART 4.
- The tickets.md AC bullet(s) that cite the same anchor (cross-reference, so a reader can go from ticket → policy detail and back)

```markdown
# Business Logic Source (imported from prd-flow descs/data.json)

## L-1: [title]
**Attached to**: [componentId] ([screen])
**Cited by**: [tickets.md AC reference, if any]

[body, verbatim]

---
[... one block per L-n / P-n / flagged screenPolicies entry ...]
```

## Step 10: Generate requirements.md

Apply Mapping Table A above. Write `aidlc-docs/inception/requirements/requirements.md`. Every bullet that traces to a descs/data.json `L-n`/`P-n` gets an inline pointer: `(operational detail: business-logic-source.md#L-n)`.

**Citation-match rule (do not literal-string-match only `{L-n}`)**: tickets.md cites anchors in more than one surface form — the curly-brace form `{L-n}` appears in descs/data.json body text, but tickets.md itself has been observed citing the same anchors as parenthetical prose instead: `(앵커 L-2)`, `(앵커 L-4, D-2)`, or a bare `(L-4)` in a References line. Treat any of these forms — `{L-n}`, `(앵커 L-n)`, `(L-n)`, or `L-n` appearing inside a References/참고 자료 line — as a citation for pointer-insertion purposes. A literal search for only the substring `{L-n}` will under-match against real tickets.md files and silently drop pointers that should exist.

Every `L-n`/`P-n` anchor also gets an entry in the Traceability Appendix regardless of whether it was cited in tickets.md (Table A, Traceability Appendix row) — so an anchor that tickets.md never cites at all (in any surface form) is still discoverable via the appendix, not only via inline pointers. This two-tier approach (inline pointer where cited, appendix entry unconditionally) is the mechanism that makes the operational-policy content discoverable from the files Application Design is guaranteed to read — see PART 5.

## Step 11: Update aidlc-state.md — Requirements Analysis

```markdown
## Stage Progress
### 🔵 INCEPTION PHASE
- [x] Workspace Detection
- [ ] Requirements Analysis - [IMPORTED: prd-flow] - AWAITING_APPROVAL

## Import Source: prd-flow
- **Status**: AWAITING_REQUIREMENTS_APPROVAL
- **Source Files**:
  - context.json: [path]
  - PRD: [Notion page id/URL, or "NOT AVAILABLE"]
  - tickets.md: [path, or "NOT AVAILABLE"]
  - descs/data.json: [path, or "NOT AVAILABLE"]
- **Business Logic Source Artifact**: aidlc-docs/inception/requirements/business-logic-source.md [or "N/A — no descs/data.json"]
- **Gap Questions Asked (Requirements Analysis)**: [count]
```

The `- [IMPORTED: prd-flow]` bracket annotation follows the same convention already used for `- [EXECUTE/SKIP]` — a bracketed qualifier next to a stage checkbox, not a new status vocabulary invented ad hoc.

## Step 12: Audit Log Entry — Requirements Analysis

Append to `aidlc-docs/audit.md` (never overwrite):

```markdown
## [prd-flow Import - Requirements Analysis]
**Timestamp**: [ISO 8601]
**User Input**: N/A (imported; [count] gap-question answers logged separately if any were asked)
**AI Response**: Imported requirements.md from prd-flow project "[feature_slug]". Sources: PRD ([Notion page id or "unavailable"]), tickets.md ([N] Story + [M] Task children, or "unavailable"), context.json (context: [value]). Coverage: [X]/11 areas COVERED from source, [Y] areas required gap questions. business-logic-source.md: [generated with N entries / skipped, no descs/data.json].
**Context**: STEP 0 detected context.json at [path]; rules/inception/prd-flow-import.md PART 2 executed in place of rules/inception/requirements-analysis.md.

---
```

## Step 13: Present Import Summary + Approval Gate

Use the **existing sanctioned 2-option pattern** from `requirements-analysis.md` Step 9 verbatim in structure — do not introduce a third option. "Discard and redo from scratch" is handled through the existing "Request Changes" branch (treat it as a change request; if the user's change request is "ignore the import, ask me normally", then and only then fall through to running the stock `requirements-analysis.md` for this stage).

```markdown
# 📥 Requirements Analysis Imported

Imported from prd-flow project identifier (`feature_slug`) "[feature_slug]":
• [N] functional requirement groups from tickets.md Stories
• [M] non-functional requirement groups from tickets.md Tasks
• [count] pre-existing open decisions resolved or explicitly blocked with owner and evidence
• [count] genuine gaps resolved via [count] session decisions

> **📋 REVIEW REQUIRED:**
> Please examine the imported requirements at: `aidlc-docs/inception/requirements/requirements.md`
> (operational policy detail: `aidlc-docs/inception/requirements/business-logic-source.md`)

> **🚀 WHAT'S NEXT?**
>
> 🔧 **Request Changes** — Behavior: keep Requirements Analysis open, revise the imported requirements, or explicitly discard the import and run standard elicitation. Benefit: fixes source mapping or scope before it becomes a contract. Cost/risk: delays User Stories and may replace generated artifacts.
> ✅ **Approve & Continue** — Behavior: freeze the imported requirements, mark the stage complete after this reply, and proceed to **User Stories**. Benefit: preserves traceable source reuse. Cost/risk: later source corrections may reopen downstream artifacts.
>
> **Recommendation:** Approve only when every import check passes, all material source decisions are resolved, and the result matches product intent; otherwise request changes and name the source or mapping issue.
```

## Step 14: Wait for Explicit Approval

Same rule as every other stage in this skill: do not proceed until the user explicitly approves. Record the response with timestamp in `audit.md` (same entry format as Step 12).

- If changes are requested, keep Requirements Analysis open, revise and revalidate the import, and repeat Step 13.
- Only after explicit approval, mark Requirements Analysis `[x] - [IMPORTED: prd-flow]`, set Import Source status to `REQUIREMENTS_APPROVED`, and allow User Stories to begin.

---

# PART 3: User Stories Import

Executes when `workflow.md`'s orchestrator reaches the User Stories stage slot. **Replaces `inception/user-stories.md` entirely for this project** — do not also run that file's assessment-to-skip logic; a prd-flow project with tickets.md already has its Stories decided, so User Stories always executes (never skipped) when tickets.md is available.

## Step 15: Degrade Check

**If `tickets_available: false`** (PART 1 Step 4): there is no ticket-level content to import. Do not attempt a partial import. Fall through entirely to standard `inception/user-stories.md` execution for this stage (its own assessment logic decides execute/skip normally). Log this fallback in `audit.md` with Context: "tickets.md unavailable, User Stories stage running standard elicitation, not import." Skip the remaining steps in this PART.

**If `tickets_available: true`**: continue to Step 16.

## Field-Level Mapping (Table B)

The story-quality criteria are Independent, Negotiable, Valuable, Estimable, Small, and Testable (INVEST). The identifier is used in the table only after this expansion.

| stories.md / personas.md target | Source | Exact field / rule |
|---|---|---|
| Story title | tickets.md `## Story: {title}` header | direct copy |
| As a / I want to / So that | tickets.md `## 유저 스토리 (User Story)` bullets | verbatim copy — already in the exact 3-bullet format ai-dlc expects |
| Acceptance Criteria | tickets.md `## 인수 조건 (Acceptance Criteria)` checklist, grouped `### AC n. {group}` | verbatim copy, preserve `- [ ]` and group headers exactly |
| INVEST: Estimable | tickets.md `story_points` (frontmatter) | carried as metadata note: "Story Points: [N] (Fibonacci)" |
| INVEST: Independent | *not recomputed* — tickets.md's own Story/Task split rule already enforces this at authoring time | note: "validated at ticket-authoring time (prd-to-tickets Story/Task independence rule)" |
| INVEST: Negotiable | tickets.md `⚠`-prefixed AC markers (any text after the `⚠`, e.g. `⚠ 정책 미정`, `⚠ 공수 확정(OQ-1·OQ-2) 후 ... 재검토한다`) | original marker and anchor preserved with the current DECIDED/BLOCKED status and decision-ledger reference |
| INVEST: Valuable | *not recomputed* — satisfied automatically by the literal As-a/So-that copy | — |
| INVEST: Small | tickets.md SP ≥13 flag | carried as a note: "flagged in source for further breakdown", not re-litigated |
| INVEST: Testable | the AC checklist itself | — |
| Supporting detail | tickets.md `## 요구사항 (Requirements)` subsections (`### A/B/C`) | included as story context/notes |
| References | tickets.md `## 참고 자료` | carried as a "References" field — this is also the pointer used to cross-check business-logic-source.md component coverage in PART 4 |
| Anchor traceability | `D-n`/`OQ-n`/`K-n`/`L-n` codes inline in AC/requirement bullets | preserved verbatim, never stripped — this is the join key back to requirements.md and forward to business-logic-source.md |
| Persona name/description | PRD personas section | direct copy. **If PRD unavailable**: derive a minimal persona per distinct "As a" role found across Stories |
| Persona → story mapping | each Story's "As a" clause, cross-referenced to the PRD persona list | see Step 18 |

**tickets.md Tasks do NOT map into stories.md.** Tasks are explicitly non-user-facing (`prd-to-tickets` SKILL.md: "수혜자: 개발팀, 시스템, 인프라" — beneficiary is the dev team/system/infrastructure, not an end user) and structurally lack an As-a/So-that block. Forcing them into INVEST format would fabricate a persona that doesn't exist in the source. Tasks are already covered — in requirements.md's Non-Functional Requirements section (PART 2, Table A). Do not duplicate them here.

## Step 16: Generate stories.md

Apply Table B (Story rows only). Write `aidlc-docs/inception/user-stories/stories.md`, one story per tickets.md Story, in the same order as tickets.md's `children[]` frontmatter list.

## Step 17: Generate personas.md

Apply Table B (persona rows). Write `aidlc-docs/inception/user-stories/personas.md`.

## Step 18: Cross-Check Persona Coverage

For every Story's "As a" role, confirm it matches a persona in personas.md (it will, since Step 17 either copied the PRD list or derived personas directly from these same roles). Then confirm the reverse: every PRD-listed persona (if PRD available) appears as the "As a" role in at least one Story, **including as a parenthetical secondary actor inside another Story's "As a" clause** (e.g. `"모델 운영을 담당하는 에디터 (조회는 매니저도)"` counts as a match for persona "매니저", not only an exact-string "As a 매니저").

**A PRD persona with zero matching Stories is a genuine gap** — it wasn't caught by the Step 6 coverage matrix (which only checks presence of *a* persona list, not full-list utilization), so present it as an additional session decision if it occurs, following the same `common/question-format-guide.md` protocol as PART 1 Step 7. The agent records the result; the user never edits the gap ledger.

**Escape hatch — do not raise a gap question when the PRD's own persona description already explains the absence.** If the PRD's persona section itself states that a persona is read-only / view-only / has no dedicated action (wording such as "조회 전용", "read-only", "view-only"), and that persona's only implied action (viewing) is already covered by an existing Story's "As a"/AC content, mark this **PASS with a written rationale** instead of raising a question — citing the PRD's own wording as the reason no dedicated Story is needed. Only fall back to raising a gap question when the PRD gives no such explanation for the persona's absence from the Story list. This mirrors PART 1 Step 6's core principle (never re-ask what a source already answered) — a mechanically-applied "zero matches → always ask" rule would violate that principle for personas the PRD explicitly scopes as non-actors.

## Step 19: Update aidlc-state.md — User Stories

```markdown
## Stage Progress
### 🔵 INCEPTION PHASE
- [x] Requirements Analysis - [IMPORTED: prd-flow]
- [ ] User Stories - [IMPORTED: prd-flow] - AWAITING_APPROVAL

## Import Source: prd-flow
- **Status**: AWAITING_USER_STORIES_APPROVAL
- **Gap Questions Asked (User Stories)**: [count]
- **Stories Imported**: [N] (from [N] tickets.md Story entries)
- **Tasks Routed to requirements.md NFR**: [M] (from [M] tickets.md Task entries)
```

## Step 20: Audit Log Entry — User Stories

```markdown
## [prd-flow Import - User Stories]
**Timestamp**: [ISO 8601]
**User Input**: N/A (imported; [count] gap-question answers logged separately if any were asked)
**AI Response**: Imported stories.md from [N] tickets.md Story entries and personas.md from [PRD personas / derived from "As a" roles]. Persona coverage cross-check: [PASS / N gaps raised].
**Context**: rules/inception/prd-flow-import.md PART 3 executed in place of rules/inception/user-stories.md.

---
```

## Step 21: Present Import Summary + Approval Gate

Same 2-option-only constraint as PART 2 Step 13.

```markdown
# 📥 User Stories Imported

Imported from prd-flow project identifier (`feature_slug`) "[feature_slug]":
• [N] user stories from tickets.md Stories (Independent, Negotiable, Valuable, Estimable, Small, and Testable (INVEST) fields carried per mapping table)
• [P] personas
• Persona coverage cross-check: [PASS / N gaps]

> **📋 REVIEW REQUIRED:**
> Please examine the imported stories and personas at: `aidlc-docs/inception/user-stories/stories.md` and `aidlc-docs/inception/user-stories/personas.md`

> **🚀 WHAT'S NEXT?**
>
> 🔧 **Request Changes** — Behavior: keep User Stories open, revise imported stories/personas, or explicitly discard the import and run standard elicitation. Benefit: fixes user or acceptance coverage before planning. Cost/risk: delays Workflow Planning and may replace generated artifacts.
> ✅ **Approve & Continue** — Behavior: freeze imported stories and personas, mark the stage complete after this reply, and proceed to **Workflow Planning**. Benefit: preserves ticket-to-story traceability. Cost/risk: later story corrections may require plan and unit remapping.
>
> **Recommendation:** Approve only when persona, story, acceptance, and import checks pass with no blocker; otherwise request changes and name the missing coverage.
```

## Step 22: Wait for Explicit Approval

Same rule as Step 14. Record with timestamp in `audit.md`.

- If changes are requested, keep User Stories open, revise and revalidate the import, and repeat Step 21.
- Only after explicit approval, mark User Stories `[x] - [IMPORTED: prd-flow]`, set Import Source status to `COMPLETE`, and allow Workflow Planning to begin.

---

# PART 4: Import Completeness Gate (Evaluator Procedure)

**Run this after PART 3 Step 22 approval, before Workflow Planning begins.** This is written to be executable by an independent role (a reviewer, or a separate evaluator pass) that did not perform the import — every check is a mechanical presence/diff check against real files, not a judgment call.

## Step 23: Story/AC Coverage Check (requirement a)

1. Parse tickets.md frontmatter `children[]`, filter `type: Story`.
2. For each, extract: title, and every `- [ ]` line under every `### AC n.` group.
3. In the generated `stories.md`, locate the matching story block — match by title first; if the title was altered, match by the As-a/I-want-to/So-that triple instead.
4. Diff the AC lists 1:1: count must match, and each line's text must appear verbatim (whitespace-normalized) in `stories.md`.
5. Record PASS/FAIL per Story with the specific missing/reworded line if FAIL.

**Example of a checkable FAIL**: tickets.md has `"연결 상태가 정상 연결이 아닌 디바이스는 선택 불가 상태로 표시되고, 마우스를 올리면 사유가 안내되어야 한다."` under AC 2 for "연합학습 실행 및 학습 대상 디바이스 선택" — if `stories.md` is missing this line, or has only `"연결 안 된 디바이스는 선택 안 됨"` (a reworded, weaker version that drops the hover-reason requirement), that is a FAIL for that Story, not a PASS.

## Step 24: Policy Field Coverage Check (requirement b)

**Skip if `data_json_available: false`** — result is N/A, not FAIL.

1. Enumerate every `num` id across descs/data.json's `screenPolicies[]`, `logicPolicies[]`, `priorityPolicies[]`, `backgroundPolicies[]`.
2. For each `num`, full-text search across `requirements.md`, `stories.md`, and `business-logic-source.md`.
3. **COVERED** if the `num` appears in at least one file AND its full body content (not just the bare id) is reproduced in `business-logic-source.md`.
4. **FAIL** if the `num` appears in none of the three files.
5. **CAVEAT-DROPPED** (a distinct failure category, more severe than a plain gap): the `num` and its body are present, but a `*`-prefixed provisional-value note from the original entry is missing in the reproduction — this lets a placeholder threshold silently read as final downstream.

**Example**: descs/data.json `L-5` reads `"유효 학습 표본이 최소 10개 이상인 디바이스만 학습 가능으로 판정한다... *10개는 프로토타입 시연용 임의값이다. 실제 최소 기준은 예측 품질을 고려해 AI 개발이 확정한다(OQ-6)."` — if `business-logic-source.md#L-5` reproduces the "10개" rule but drops the `*10개는 프로토타입 시연용 임의값이다` sentence, that is CAVEAT-DROPPED, not PASS, because a later reader would treat 10 as a confirmed threshold instead of a placeholder pending OQ-6.

## Step 25: Present Gate Report

Write `aidlc-docs/inception/requirements/prd-flow-import-completeness-report.md`:

```markdown
# prd-flow Import Completeness Report

## Story/AC Coverage (Step 23)
| Story | AC Count (source) | AC Count (stories.md) | Result |
|---|---|---|---|
[... one row per Story ...]

## Policy Field Coverage (Step 24)
| num | Title | Result | Note |
|---|---|---|---|
[... one row per descs/data.json entry, or "N/A — no descs/data.json" ...]

## Gate Result
**[PASS / FAIL]**
```

**Gate result is PASS only if every Story row is PASS and every policy-field row is COVERED (no FAIL, no CAVEAT-DROPPED).** A FAIL blocks proceeding to Workflow Planning until either (a) the missing/dropped content is added and the gate is re-run, or (b) the user explicitly acknowledges the gap in an `audit.md` entry accepting the risk — this mirrors the CLAUDE.md-level rule that skipping verification requires an explicit, logged acknowledgment, not a silent pass-through.

---

# PART 5: Downstream Propagation Contract

**Problem**: descs/data.json's operational-policy content (formulas, thresholds, validation, exception handling) must reach CONSTRUCTION's Functional Design stage. But `construction/functional-design.md` Step 1 reads exactly two files — `aidlc-docs/inception/application-design/unit-of-work.md` and `unit-of-work-story-map.md` — neither of which exists yet at INCEPTION-import time, and neither of which this adapter is permitted to write directly (they belong to later, unmodified stages: Application Design and Units Generation).

**Mechanism** (works without editing `application-design.md`, `units-generation.md`, or `functional-design.md`):

1. `application-design.md` Step 1 already mandates reading `requirements.md` and `stories.md` in full ("Read `aidlc-docs/inception/requirements/requirements.md` and `aidlc-docs/inception/user-stories/stories.md`"). Because PART 2 Step 10 and PART 3 Step 16 embed the `(operational detail: business-logic-source.md#L-n)` pointer inline at every requirement/AC bullet that traces to a descs/data.json entry it was cited against (using the broadened citation-match rule in Step 10 — inline pointers are not limited to the literal `{L-n}` string), **every downstream stage that reads requirements.md/stories.md per its own existing, unmodified prerequisites is guaranteed to also see these pointers** — no new read target needs to be added to those files.
2. **Every `L-n`/`P-n` anchor is additionally guaranteed a Traceability Appendix entry in `requirements.md`, unconditionally, regardless of whether tickets.md cites it at all** (Table A, Traceability Appendix row, PART 2). This closes the gap the inline-pointer mechanism alone cannot: an anchor that tickets.md never cites in any surface form still gets a `business-logic-source.md#L-n` breadcrumb, because the appendix is generated by enumerating descs/data.json directly, not by scanning tickets.md for citations. Between points 1 and 2, every anchor in `business-logic-source.md` is discoverable from `requirements.md` by at least one route — inline pointer where cited, appendix entry always.
3. **Enforcement of "treat business-logic-source.md as required reading" lives in `SKILL.md` STEP 1, not in this file alone.** `workflow.md`/`application-design.md`/`units-generation.md`/`functional-design.md` are unmodified and do not know this adapter exists, so a rule stated only here has no reader at CONSTRUCTION time unless something re-surfaces it. `SKILL.md` is the one file that stays active as binding instruction for the whole session, across every stage — so STEP 1 of `SKILL.md` carries an explicit, checkable directive: at the start of Application Design, Units Generation, and Functional Design, check `aidlc-docs/aidlc-state.md` for `## Import Source: prd-flow`, and if present, re-load this file's PART 5 and treat `business-logic-source.md` as required reading for that stage. This replaces the earlier analogy-only argument ("the same way `*.opt-in.md` extension rules bind beyond their own stage") with a concrete trigger check owned by the file that is actually still being followed at that point in execution.
4. Practically: when Units Generation produces `unit-of-work-story-map.md`, each mapped story row carries forward the `L-n`/`P-n` anchors already present in that story's stories.md AC text (they are literally copy-pasted along with the story content that feeds unit assignment) — no extra step is required because the anchors are inline text, not a separate structured field that could be dropped during summarization. Point 3's re-load directive is what ensures Units Generation is actually looking for them.
5. **Verification point**: PART 4 Step 24 checks that every descs/data.json field is present in requirements.md/stories.md/business-logic-source.md — the three files guaranteed to be read by Application Design (points 1-2 above), and, per point 3, also guaranteed to be re-consulted at Units Generation and Functional Design. That is the correct and honest place to gate this, since `unit-of-work.md` doesn't exist yet when this adapter runs. If a stricter guarantee is needed later (verifying the content actually survives into `unit-of-work.md` itself), that would require a similar coverage check re-run after Units Generation completes — out of scope for this file, but the same Step 24 procedure is directly reusable for that purpose against `unit-of-work.md`/`unit-of-work-story-map.md` instead of requirements.md/stories.md.

---

# CRITICAL RULES

## Detection Rules
- **HEURISTIC, NOT A GUARANTEE**: `feature_slug` + `context` presence is the only observed signal — do not claim stronger certainty than that in any generated message.
- **SILENT FALLTHROUGH ON NON-MATCH**: zero or invalid `context.json` → fall through to STEP 0 options 1-3 with no message. Do not tell the user "no prd-flow project found" unprompted.

## Question Suppression Rules
- **NEVER re-ask a COVERED area** (PART 1 Step 6 table). This is mechanically checkable — an evaluator can independently run the same table against the same three sources and confirm no question was asked for a COVERED row.
- **NEVER treat a pre-existing open marker as a resolution or turn it into a duplicate coverage-gap question.** This covers all three channels named in PART 2 Table A's Open Questions / Source Decisions row: any tickets.md AC line starting with `⚠`, any descs/data.json `*`-prefixed provisional note, and any PRD `[추가 확인 필요: ...]` bracketed marker. Preserve each marker verbatim with its anchor. Reuse a prior explicit decision when one exists; otherwise resolve every material product/policy/scope/architecture/quality item in the active session under PART 1 Step 7 and record its status, owner, consequences, and ledger reference.
- **ONE question per genuine GAP area, no more.**

## Mapping Fidelity Rules
- **AC checklist lines are copied verbatim, never reworded**, into stories.md — PART 4 Step 23 depends on this.
- **descs/data.json body text (formulas/thresholds) is copied verbatim, including `*`-prefixed provisional caveats**, into business-logic-source.md — PART 4 Step 24 depends on this.
- **Tasks never enter stories.md.** They route to requirements.md's Non-Functional Requirements only.
- **Anchor IDs (`D-n`/`K-n`/`OQ-n`/`FN-n`/`L-n`/`P-n`) are never stripped** from any copied text — they are the join key across requirements.md, stories.md, and business-logic-source.md.
- **Every `L-n`/`P-n` gets a Traceability Appendix entry in requirements.md unconditionally** (PART 2 Table A) — this must not be narrowed to "only cited anchors", since PART 5's discoverability guarantee depends on the appendix covering anchors tickets.md never cites at all.

## Approval Gate Rules
- **Exactly 2 completion options** (Request Changes / Approve & Continue) for both PART 2 Step 13 and PART 3 Step 21 — no ad hoc third option. `workflow.md` forbids emergent 3-option completion menus; "discard the import" is handled inside the "Request Changes" branch, not as a separate button.
- **No skipping either approval gate** — import does not remove the human-in-the-loop review requirement, it removes the re-elicitation requirement.

## State & Audit Rules
- **`Project Type` (Greenfield/Brownfield) is never repurposed** for import status — `Import Source` is a separate, additive field.
- **Every audit.md entry is appended, never overwrites** — same rule as the rest of the skill.
- **The import state stub (PART 1 Step 1) is written before any other work**, so an interrupted import is always resumable.

## Completeness Gate Rules
- **PART 4 must run before Workflow Planning begins** for any prd-flow-imported project.
- **A FAIL blocks progress unless explicitly acknowledged and logged** in audit.md — silent proceed-past-FAIL is not permitted.

---

# COMPLETION CRITERIA

- Detection run and its result (match / no match / multiple matches resolved) is unambiguous.
- PART 1: coverage matrix built for all 11 areas; manifest written; all genuine GAP decisions and all material pre-existing source-open decisions resolved in chat or linked to an explicit prior/delegated decision and recorded by the agent; zero duplicate questions asked for any COVERED area.
- PART 2: `requirements.md` and (if descs/data.json available) `business-logic-source.md` generated per Table A; `aidlc-state.md` shows `Requirements Analysis - [IMPORTED: prd-flow]`; audit.md entry present; user has explicitly approved.
- PART 3: `stories.md` and `personas.md` generated per Table B (Story rows only — no Tasks); persona coverage cross-checked; `aidlc-state.md` shows `User Stories - [IMPORTED: prd-flow]`; audit.md entry present; user has explicitly approved. (Or: PART 3 skipped entirely and standard `user-stories.md` ran instead, if tickets.md was unavailable — logged as such.)
- PART 4: completeness report written; gate result is PASS, or FAIL with an explicit logged acknowledgment.
- PART 5: every descs/data.json `L-n`/`P-n` anchor is discoverable from requirements.md — either via an inline `(operational detail: business-logic-source.md#L-n)` pointer (where tickets.md cites it, in any surface form) or via its unconditional Traceability Appendix entry (always) — verified by PART 4 Step 24, not asserted. `SKILL.md` STEP 1 carries the re-load directive that keeps this binding through Application Design, Units Generation, and Functional Design.
