# Units Generation - Detailed Steps

## Overview
This stage decomposes the system into manageable units of work through two integrated parts:
- **Part 1 - Planning**: Create the decomposition plan, present unresolved choices in chat, record decisions, validate ambiguity, and get approval
- **Part 2 - Generation**: Execute approved plan to generate unit artifacts

**DEFINITION**: A unit of work is a logical grouping of stories for development purposes. For microservices, each unit becomes an independently deployable service. For monoliths, the single unit represents the entire application with logical modules.

**Terminology**: Use "Service" for independently deployable components, "Module" for logical groupings within a service, "Unit of Work" for planning context.

## Prerequisites
- Workspace Detection must be complete
- Requirements Analysis recommended (provides functional scope)
- User Stories recommended (stories map to units)
- Application Design stage REQUIRED (determines components, methods, and services)
- Execution plan must indicate Design stage should execute

---

# PART 1: PLANNING

## Step 1: Create Unit of Work Plan
- Generate plan with checkboxes [] for decomposing system into units of work
- Focus on breaking down the system into manageable development units
- Each step and sub-step should have a checkbox []

## Step 2: Include Mandatory Unit Artifacts in Plan
**ALWAYS** include these mandatory artifacts in the unit plan:
- [ ] Generate `aidlc-docs/inception/application-design/unit-of-work.md` with unit definitions and responsibilities
- [ ] Generate `aidlc-docs/inception/application-design/unit-of-work-dependency.md` with dependency matrix
- [ ] Generate `aidlc-docs/inception/application-design/unit-of-work-story-map.md` mapping stories to units
- [ ] **Greenfield only**: Document code organization strategy in `unit-of-work.md` (see code-generation.md for structure patterns)
- [ ] Validate unit boundaries and dependencies
- [ ] Ensure all stories are assigned to units

## Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Thoroughly analyze the requirements, stories, and application design to identify ALL areas where clarification would improve unit decomposition quality. Be proactive in asking questions to ensure comprehensive coverage of decomposition concerns.

**CRITICAL**: Resolve every ambiguity that could affect unit boundaries or decomposition quality. Ask user-owned ownership/deployment boundaries; decide delegated, reversible decomposition details from evidence under `common/question-format-guide.md`.

**MANDATORY**: Evaluate ALL of the following categories by asking targeted questions about each. For each category, determine applicability based on evidence from the requirements, stories, and application design -- do not skip categories without explicit justification:

- Present unresolved decomposition choices in chat; do not embed blank answer fields in the plan
- Focus on ANY ambiguities, missing information, or areas needing clarification
- Generate questions wherever user input would improve decomposition decisions
- **When in doubt, classify decision ownership first** — ask user-owned boundaries; resolve delegated implementation details from evidence
- Explain every internal term and each option's behavior, benefit, cost/risk, and recommendation before asking

**Question categories to evaluate** (consider ALL categories):
- **Story Grouping** - Ask about grouping strategy, story affinity, and logical clustering approaches
- **Dependencies** - Ask about integration approach, shared resources, and inter-unit communication patterns
- **Team Alignment** - Ask about team structure, ownership boundaries, and collaboration models
- **Technical Considerations** - Ask about scalability/deployment requirements that may differ across units
- **Business Domain** - Ask about domain boundaries, bounded contexts, and business capability alignment
- **Code Organization (Greenfield multi-unit only)** - Ask about deployment model and directory structure preferences

## Step 4: Store UOW Plan
- Save as `aidlc-docs/inception/plans/unit-of-work-plan.md`
- Include an agent-owned `Decision Records` section containing only decisions already made in chat; do not add blank answer fields
- Ensure plan covers all aspects of system decomposition

## Step 5: Request User Input
- Present the next unresolved decomposition decision in chat using `common/question-format-guide.md`
- Explain the options, trade-offs, and recommendation in plain language
- Tell the user the agent will record the result; do not request document editing

## Step 6: Receive and Record Session Decisions
- Wait for the user's response in chat
- Validate it, then write the decision into the plan's `Decision Records` section and update `audit.md`
- Do not proceed until every material unit-boundary decision is explicitly resolved and recorded

## Step 7: VALIDATE SESSION DECISIONS (MANDATORY)
Before proceeding, you MUST carefully review all user chat responses for:
- **Vague or ambiguous responses**: "mix of", "somewhere between", "not sure", "depends"
- **Undefined criteria or terms**: References to concepts without clear definitions
- **Contradictory answers**: Responses that conflict with each other
- **Missing generation details**: Answers that lack specific guidance
- **Answers that combine options**: Responses that merge different approaches without clear decision rules

## Step 8: MANDATORY Follow-up Questions
If the analysis in step 7 reveals ANY ambiguous answers, you MUST:
- Ask specific follow-up questions in chat and update the same agent-owned decision record after resolution
- DO NOT proceed to approval until all ambiguities are resolved
- Examples of required follow-ups:
  - "You mentioned 'mix of A and B' - what specific criteria should determine when to use A vs B?"
  - "You said 'somewhere between A and B' - can you define the exact middle ground approach?"
  - "You indicated 'not sure' - what additional information would help you decide?"
  - "You mentioned 'depends on complexity' - how do you define complexity levels?"

## Step 9: Request Approval
- Set Units Planning to `AWAITING_APPROVAL` in `aidlc-state.md`; artifact existence is not approval.
- Present these choices in the active session, localized to the conversation language:
  - **Request Changes** — Behavior: keep Units Planning open, revise boundaries, ownership, dependencies, or order, and rerun mapping checks. Benefit: prevents a faulty work split. Cost/risk: delays unit generation.
  - **Approve Plan & Generate Units** — Behavior: freeze the decomposition plan, mark Units Planning complete only after this reply, and begin unit generation. Benefit: gives generation stable boundaries. Cost/risk: later boundary changes may invalidate generated unit artifacts.
- Recommend approval only when every requirement has an owner, dependency checks pass, and no boundary conflict remains; otherwise recommend changes.
- Do not proceed until the user explicitly chooses.

## Step 10: Log Approval
- Log prompt and response in audit.md with timestamp
- Use ISO 8601 timestamp format
- Include complete approval prompt text

## Step 11: Update Progress
- Only after explicit approval, mark Units Planning complete in aidlc-state.md; on a change request keep it open and repeat Step 9 after revision
- Update the "Current Status" section
- Prepare for transition to Units Generation

---

# PART 2: GENERATION

## Step 12: Load Unit of Work Plan
- [ ] Read the complete plan from `aidlc-docs/inception/plans/unit-of-work-plan.md`
- [ ] Identify the next uncompleted step (first [ ] checkbox)
- [ ] Load the context and requirements for that step

## Step 13: Execute Current Step
- [ ] Perform exactly what the current step describes
- [ ] Generate unit artifacts as specified in the plan
- [ ] Follow the approved decomposition approach from Planning
- [ ] Use the criteria and boundaries specified in the plan

## Step 14: Update Progress
- [ ] Mark the completed step as [x] in the unit of work plan
- [ ] Update `aidlc-docs/aidlc-state.md` current status
- [ ] Save all generated artifacts

## Step 15: Continue or Complete
- [ ] If more steps remain, return to Step 12
- [ ] If all steps complete, verify units are ready for design stages
- [ ] Draft the **CONSTRUCTION autonomy contract** (`construction/autonomous-unit-loop.md` §1): one `aidlc-docs/construction/{unit-name}/goal.json` per unit (validated against `templates/goal.schema.json`), the verification command table with test tiers (`construction/test-execution.md`), the round and time budget (default `fixRounds: 5`), the A list (`common/decision-authority.md` §2 plus project items), and the test tier table. Save it as `aidlc-docs/construction/autonomy-contract.md`
- [ ] Collect any A items already visible for the first wave so they can be asked in the same gate (`common/decision-authority.md` §3)
- [ ] Mark Units Generation `AWAITING_APPROVAL`; do not mark it complete yet

## Step 16: Present Completion Message

```markdown
# 🔧 Units Generation Complete

[AI-generated summary of units and decomposition created in bullet points]

> **📋 <u>**REVIEW REQUIRED:**</u>**
> Please examine the units generation artifacts at: `aidlc-docs/inception/application-design/`
> and the CONSTRUCTION autonomy contract at: `aidlc-docs/construction/autonomy-contract.md`
>
> **Autonomy contract**: approving it lets CONSTRUCTION run each unit to its `doneWhen` checks without per-stage approvals. You will be asked only for structure/policy (A) items, in one batch before units start, and at the W3 wave merge gate (blocked units, rulings, design view, at least one question). [Summarize: units and their doneWhen tiers, fixRounds/wallClockMin, A list, open A items for wave 1.]

> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** — Behavior: keep Units Generation open, revise unit boundaries or dependencies, and rerun mapping checks. Benefit: prevents conflicting ownership and integration gaps. Cost/risk: delays construction.
> ✅ **Approve & Continue** — Behavior: freeze unit boundaries and order, approve the autonomy contract, mark the stage complete after this reply, and proceed to the **Construction phase** in autonomous mode. Benefit: gives implementation a stable work split and removes per-stage stops. Cost/risk: later boundary changes may require coordinated rework; errors can travel to the end of a wave, limited by the machine checks and independent review.
> 🧭 **Approve Units, Supervised Construction** — Behavior: freeze unit boundaries but decline the autonomy contract; CONSTRUCTION presents each per-stage gate. Benefit: maximum step-by-step control. Cost/risk: many more stops per unit.
>
> **Recommendation:** Approve only when every requirement maps to an owned unit, dependency checks pass, and no boundary conflict remains; otherwise request changes.
```

## Step 17: Wait for Explicit Approval
- Do not proceed until the user explicitly approves the units generation
- Approval must be clear and unambiguous
- If user requests changes, update the units and repeat the approval process

## Step 18: Record Approval Response
- Log the user's approval response with timestamp in `aidlc-docs/audit.md`
- Include the exact user response text
- Mark the approval status clearly

## Step 19: Update Progress
- Only after the explicit approval recorded in Step 18, mark Units Generation stage complete in `aidlc-docs/aidlc-state.md`
- Record the CONSTRUCTION mode: `## CONSTRUCTION Mode: autonomous (contract approved {timestamp})` or `## CONSTRUCTION Mode: supervised`
- Update the "Current Status" section
- Prepare for transition to CONSTRUCTION PHASE

---

## Critical Rules

### Planning Phase Rules
- Generate ONLY context-relevant questions
- Ask decisions in chat using plain-language options and let the agent record them in the plan
- Analyze all answers for ambiguities before proceeding
- Resolve ALL ambiguities with follow-up questions
- Get explicit user approval before generation

### Generation Phase Rules
- **NO HARDCODED LOGIC**: Only execute what's written in the unit of work plan
- **FOLLOW PLAN EXACTLY**: Do not deviate from the step sequence
- **UPDATE CHECKBOXES**: Mark [x] immediately after completing each step
- **USE APPROVED APPROACH**: Follow the decomposition methodology from Planning
- **VERIFY COMPLETION**: Ensure all unit artifacts are complete before proceeding

## Completion Criteria
- All planning decisions explicitly made in chat, recorded by the agent, and free of unresolved ambiguity
- User approval obtained for the plan
- All steps in unit of work plan marked [x]
- All unit artifacts generated according to plan:
  - `unit-of-work.md` with unit definitions
  - `unit-of-work-dependency.md` with dependency matrix
  - `unit-of-work-story-map.md` with story mappings
- Units verified and ready for per-unit design stages
