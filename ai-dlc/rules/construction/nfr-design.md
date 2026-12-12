# NFR Design

> **Autonomous mode (default, 2026-10-17)**: when the CONSTRUCTION autonomy contract is approved, this stage writes its content as a section of the unit's single `aidlc-docs/construction/{unit-name}/design.md`, records technical-detail choices in `rulings.md`, raises only A items (`common/decision-authority.md`), and presents **no** completion message or approval gate (`construction/autonomous-unit-loop.md`). Steps 7–9 below apply in supervised mode only.

## Prerequisites
- NFR Requirements must be complete for the unit
- NFR requirements artifacts must be available
- Execution plan must indicate NFR Design stage should execute

## Overview
Incorporate NFR requirements into unit design using patterns and logical components.

## Steps to Execute

### Step 1: Analyze NFR Requirements
- Read NFR requirements from `aidlc-docs/construction/{unit-name}/nfr-requirements/`
- Understand scalability, performance, availability, security needs

### Step 2: Create NFR Design Plan
- Generate plan with checkboxes [] for NFR design
- Focus on design patterns and logical components
- Each step should have a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Thoroughly analyze the NFR requirements to identify ALL areas where clarification would improve NFR design quality. Be proactive in asking questions to ensure comprehensive non-functional design coverage.

**CRITICAL**: Resolve every ambiguity that could affect quality-design decisions. Ask user-owned quality or platform boundaries; decide delegated, reversible patterns from evidence under `common/question-format-guide.md`.

**MANDATORY**: Evaluate ALL of the following categories by asking targeted questions about each. For each category, determine applicability based on evidence from the NFR requirements -- do not skip categories without explicit justification:

- Present unresolved NFR-design choices in chat; do not embed blank answer fields in the plan
- Focus on ANY ambiguities, missing information, or areas needing clarification
- Generate questions wherever user input would improve pattern and component decisions
- **When in doubt, classify decision ownership first** — ask user-owned quality boundaries; resolve delegated patterns from evidence
- Explain every internal term and each option's behavior, benefit, cost/risk, and recommendation before asking

**Question categories to evaluate** (consider ALL categories):
- **Resilience Patterns** - Ask about fault tolerance approach, retry strategies, and failure recovery expectations
- **Scalability Patterns** - Ask about scaling mechanisms, load boundaries, and growth projections
- **Performance Patterns** - Ask about optimization strategy, latency targets, and throughput requirements
- **Security Patterns** - Ask about security implementation approach, threat model, and compliance constraints
- **Logical Components** - Ask about infrastructure components (queues, caches, circuit breakers, etc.) and their integration patterns

### Step 4: Store Plan
- Save as `aidlc-docs/construction/plans/{unit-name}-nfr-design-plan.md`
- Include an agent-owned `Decision Records` section containing only decisions already made in chat; do not add blank answer fields

### Step 5: Receive, Validate, and Record Session Decisions
- Present each unresolved choice in chat and wait for the user's response
- Validate the response, then write it into the plan's `Decision Records` section and update `audit.md`
- Review for vague or ambiguous responses
- Ask follow-up questions in chat if needed and record the resolved clarification in the same ledger

### Step 6: Generate NFR Design Artifacts
- Create `aidlc-docs/construction/{unit-name}/nfr-design/nfr-design-patterns.md`
- Create `aidlc-docs/construction/{unit-name}/nfr-design/logical-components.md`

### Step 7: Present Completion Message
- Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 🎨 Non-Functional Requirements (NFR) Design Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide structured bullet-point summary of the design for quality requirements such as performance, reliability, and security
        - Format: "The quality-requirements design has incorporated [description]:"
        - List key design patterns implemented (bullet points)
        - List logical components and infrastructure elements
        - Mention resilience, scalability, and performance patterns applied
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): End with this structure, translating all user-facing labels and option fields to the conversation language:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**
> Please examine the NFR design at: `aidlc-docs/construction/[unit-name]/nfr-design/`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** — Behavior: keep Non-Functional Requirements design (the design for performance, reliability, security, and other quality targets) open, revise patterns, and rerun checks. Benefit: corrects quality-attribute risks before implementation. Cost/risk: delays the next stage.
> ✅ **Approve & Continue** — Behavior: freeze the quality design, mark the stage complete after this reply, and proceed to **[next-stage-name]**. Benefit: gives implementation stable resilience and performance patterns. Cost/risk: later changes may require infrastructure and code rework.
>
> **Recommendation:** Approve only when the design traces to approved quality targets and all blocking checks pass; otherwise request changes.

---
```

### Step 8: Supervised-Mode Approval (skipped in autonomous mode)
- Do not proceed until the user explicitly approves the NFR design
- Approval must be clear and unambiguous
- If user requests changes, update the design and repeat the approval process

### Step 9: Record Approval and Update Progress
- Log approval in audit.md with timestamp
- Record the user's approval response with timestamp
- Mark NFR Design stage complete in aidlc-state.md
