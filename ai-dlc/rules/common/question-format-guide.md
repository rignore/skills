# Decision Dialogue Guide

## MANDATORY: Decisions Happen in the Session

Ask every unresolved user-owned decision in the active session conversation. Which decisions are user-owned is defined by `decision-authority.md` (class A, plus the INCEPTION stage gates and the W3 wave gate). Technical details (class B) are decided by the agent and recorded in `rulings.md`; they are not asked.

**Never require the user to edit a Markdown file, fill an `[Answer]:` tag, or open a question document to respond.** Markdown files are agent-owned records written after the user decides.

Use a structured user-input tool when one is available in the current mode. Otherwise present the same choice structure directly in chat.

## Interaction Contract

1. Inspect the loaded PRD, specifications, contracts, code, and existing artifacts before asking. Do not re-ask a decision already supported by an authoritative source or an earlier explicit user response.
2. Ask the user only when decision authority belongs to them: the A list in `decision-authority.md` §2 (scope, externally exposed data contracts, security and secrets, cost and external payment and terms, irreversible operations, side effects outside the workspace, plan breakdown), product behavior and policy, irreversible or high-level architecture, the INCEPTION stage gates, and the W3 wave gate. Do not turn discoverable facts, reversible implementation details, pass confirmations, or limit/budget events into user choices. When the user has delegated a technical detail, decide it from evidence and record the rationale in `rulings.md` (CONSTRUCTION) or the phase ledger (INCEPTION).
3. Ask one high-leverage policy or architecture decision at a time. Up to three tightly related, low-risk decisions may be grouped when that does not obscure trade-offs.
4. Present meaningful, mutually exclusive options and a free-form `Other` path.
5. Put the recommended option first and mark it `Recommended`. Give evidence for the recommendation.
6. Wait for the user's response in chat. Do not infer approval or select on the user's behalf.
7. Validate the response for ambiguity and contradiction.
8. Once the decision is clear, write it into the phase's agent-owned Markdown decision ledger, update the affected artifact and `aidlc-state.md`, and append the raw interaction to `audit.md`.
9. Only then continue past the decision gate.

## Plain-Language Requirement

The user must be able to decide without already knowing the project's internal codes.

- Derive every identifier's expansion and responsibility from an authoritative project source. Never invent a full name, purpose, input, output, or boundary from the identifier alone.
- If authoritative sources disagree, explain each source-backed meaning and make that conflict the decision context. If no loaded source defines the identifier, state that the meaning is unavailable and request the missing source or context before constructing options.
- Introduce a concept in plain language first, then show its identifier in parentheses when useful: `개인 거래 패턴 분석(M4)`.
- Never use only a model number, requirement ID, class name, schema name, or acronym as an option label or explanation.
- Explain what the component does, when it runs, what information it reads, and what user-visible or operational behavior changes.
- For each option, state the behavior, main benefit, cost or risk, and when it is appropriate.
- Expand the term again in every option when the options may be read independently.
- Localize the option labels and field labels as well as the prose to the user's conversation language.
- Keep source-level names in the written record for traceability, while keeping the chat explanation understandable to a non-engineer.

## Chat Choice Format

Use this structure, localized to the user's conversation language:

```markdown
결정할 내용: [plain-language decision title]

[Why this decision is needed now and what downstream behavior it controls. Define internal identifiers here.]

A) [쉬운 말로 쓴 선택지 이름] (권고)
- 실제 동작: [behavior]
- 장점: [main benefit]
- 비용·위험: [main trade-off]

B) [쉬운 말로 쓴 선택지 이름]
- 실제 동작: [behavior]
- 장점: [main benefit]
- 비용·위험: [main trade-off]

X) 기타
- 원하는 동작이나 경계를 설명해 주세요.

권고: A — [evidence-based reason].
```

Only include meaningful options. Typical range is two to four options plus `Other`; do not invent filler choices.

## Agent-Owned Decision Ledgers

Keep established artifact names for compatibility, but treat them as records rather than forms:

- Requirements: `aidlc-docs/inception/requirements/requirement-verification-questions.md`
- User Stories: the `Decision Records` section of `aidlc-docs/inception/plans/story-generation-plan.md`
- Application Design: the `Decision Records` section of `aidlc-docs/inception/plans/application-design-plan.md`
- Units Generation: the `Decision Records` section of `aidlc-docs/inception/plans/unit-of-work-plan.md`
- Per-unit design: the `Decision Records` section of the corresponding plan in `aidlc-docs/construction/plans/`

The compatibility filename `requirement-verification-questions.md` does not make it user-editable. The agent writes and updates it.

Record each decided item in this shape:

```markdown
## Decision [Number]: [Plain-language title]
- **Status**: DECIDED
- **Decided At**: [ISO 8601 timestamp]
- **Decision Owner**: User
- **Context**: [why the choice was required]
- **Options Considered**:
  - A: [plain-language option and trade-off]
  - B: [plain-language option and trade-off]
  - X: Other
- **Decision**: [selected option and full behavioral meaning]
- **Rationale**: [user-stated reason, or "option selected without additional rationale"]
- **Consequences**: [requirements, design, testing, or operational effects]
- **Technical Trace**: [model IDs, requirement IDs, schema/class names, source links]
- **Audit Reference**: [timestamp or audit.md section]
```

Also update the phase artifact with the resolved behavior. The ledger records why and who decided; the phase artifact records the resulting requirement or design.

Do not create blank answer fields. A pending decision belongs in `aidlc-state.md` as an unresolved topic until the user answers in chat.

## Response Validation

Accept any of these when unambiguous:

- option letter or label;
- a natural-language statement that clearly maps to one option;
- a custom `Other` decision with a concrete behavioral boundary.

Ask a follow-up in chat when the response:

- combines options without a rule for when each applies;
- uses vague conditions such as "depending on complexity" without defining the boundary;
- conflicts with an earlier decision or authoritative requirement;
- delegates a product or policy choice to the agent without enough evidence to make it a technical implementation detail.

When following up, state the detected ambiguity, show its downstream consequence, and ask the smallest question that resolves it. Never send the user back to a file.

## Approval Gates

Stage approval is also a session decision. It applies to the INCEPTION stage gates (the Units Generation gate also carries the CONSTRUCTION autonomy contract) and to the W3 wave gate. Under an approved autonomy contract, CONSTRUCTION has no per-stage approval gates (`construction/autonomous-unit-loop.md`); the gates below apply to CONSTRUCTION stages only in supervised mode.

1. Summarize the artifact and link it for optional review.
2. Present `Request Changes` and `Approve & Continue` in chat, plus any phase-sanctioned additional action. For each option, state what the agent will do, the main benefit, and the cost/risk. Explain that approval freezes the current artifact as a downstream input, while a change request keeps the stage open.
3. Give an evidence-conditional recommendation: recommend approval only when required checks pass, no blocking finding remains, and the artifact matches the user's intent; otherwise recommend changes and name the blocker.
4. Wait for an explicit chat response.
5. Record the response in `audit.md`, update `aidlc-state.md`, and record it in the phase ledger when it freezes scope, architecture, interfaces, or execution order.
6. Do not mark the stage complete or advance on silence, an empty response, an inferred preference, or merely presenting the approval menu. Persist `AWAITING_APPROVAL` when continuity state must be saved before the reply.

If a phase file calls its completion block an "exact format," preserve the block's structure and sanctioned choices, not literal English labels. The plain-language explanations, localized labels, per-option consequences, and recommendation in this guide remain mandatory and override a bare or untranslated menu.

## Legacy Project Migration

When resuming a project that contains `*-questions.md` or `[Answer]:` tags:

1. Read the file as legacy input.
2. Convert already completed answers into the agent-owned decision-record shape without asking again, preserving the original option text and source path.
3. Present every still-empty or ambiguous item in chat using the format above.
4. After the user responds, write the decision yourself and update dependent artifacts.
5. Never instruct the user to edit the legacy file. It may remain as historical evidence or be converted when the current task authorizes that document change.

## Extension Opt-In Decisions

Only the Security Baseline opt-in is asked (class A). Test-Driven Development, Property-Based Testing, Subagent Code Review, and Parallel Construction are default-on (class B): record `Yes (default)` and proceed unless the user explicitly opts one out (`workflow.md` Extensions Loading).

Treat the security `*.opt-in.md` prompt as a decision source, not a form template. Present its options in chat with plain-language impact and recommendation. After the user decides:

- update `aidlc-state.md` under `## Extension Configuration`;
- write the choice to the Requirements decision ledger;
- load the full extension rules only when enabled;
- log the raw response in `audit.md`.

## Completion Check

Before leaving a decision gate, verify all of the following:

- the choice was made explicitly in chat;
- no material ambiguity or contradiction remains;
- the decision ledger, affected artifact, `aidlc-state.md`, and `audit.md` agree;
- no runtime instruction tells the user to fill an `[Answer]:` field;
- every internal identifier used in the decision was explained in plain language.
