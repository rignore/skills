# NFR Requirements

> **Autonomous mode (default, 2026-10-17)**: when the CONSTRUCTION autonomy contract is approved, this stage writes its content as a section of the unit's single `aidlc-docs/construction/{unit-name}/design.md`, records technical-detail choices in `rulings.md`, raises only A items (`common/decision-authority.md`), and presents **no** completion message or approval gate (`construction/autonomous-unit-loop.md`). Steps 7–9 below apply in supervised mode only.

## Prerequisites
- Functional Design must be complete for the unit
- Unit functional design artifacts must be available
- Execution plan must indicate NFR Requirements stage should execute

## Overview
Determine non-functional requirements for the unit and make tech stack choices.

## Steps to Execute

### Step 1: Analyze Functional Design
- Read functional design artifacts from `aidlc-docs/construction/{unit-name}/functional-design/`
- Understand business logic complexity and requirements

### Step 2: Create NFR Requirements Plan
- Generate plan with checkboxes [] for NFR assessment
- Focus on scalability, performance, availability, security
- Each step should have a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Thoroughly analyze the functional design to identify ALL areas where NFR clarification would improve system quality and architecture decisions. Be proactive in asking questions to ensure comprehensive NFR coverage.

**CRITICAL**: Resolve every ambiguity that could affect system quality. Ask user-owned quality gates or platform constraints; decide delegated, reversible implementation details from evidence under `common/question-format-guide.md`.

- Present unresolved NFR and technology choices in chat; do not embed blank answer fields in the plan
- Focus on ANY ambiguities, missing information, or areas needing clarification
- Generate questions wherever user input would improve NFR and tech stack decisions
- **When in doubt, classify decision ownership first** — ask user-owned quality policy; resolve delegated implementation details from evidence
- Explain every internal term and each option's behavior, benefit, cost/risk, and recommendation before asking

**Question categories to evaluate** (consider ALL categories):
- **Scalability Requirements** - Ask about expected load, growth patterns, scaling triggers, and capacity planning
- **Performance Requirements** - Ask about response times, throughput, latency, and performance benchmarks
- **Availability Requirements** - Ask about uptime expectations, disaster recovery, failover, and business continuity
- **Security Requirements** - Ask about data protection, compliance, authentication, authorization, and threat models
- **Tech Stack Selection** - Ask about technology preferences, constraints, existing systems, and integration requirements
- **Reliability Requirements** - Ask about error handling, fault tolerance, monitoring, and alerting needs
- **Maintainability Requirements** - Ask about code quality, documentation, testing, and operational requirements
- **Usability Requirements** - Ask about user experience, accessibility, and interface requirements

### Step 4: Store Plan
- Save as `aidlc-docs/construction/plans/{unit-name}-nfr-requirements-plan.md`
- Include an agent-owned `Decision Records` section containing only decisions already made in chat; do not add blank answer fields

### Step 5: Receive, Validate, and Record Session Decisions
- Present each unresolved choice in chat and wait for the user's response
- Validate the response, then write it into the plan's `Decision Records` section and update `audit.md`
- **MANDATORY**: Carefully review ALL responses for vague or ambiguous answers
- **CRITICAL**: Ask follow-up questions in chat for ANY unclear responses - do not proceed with ambiguity
- Look for responses like "depends", "maybe", "not sure", "mix of", "somewhere between", "standard", "typical"
- Record the resolved clarification in the same agent-owned decision ledger
- **Do not proceed until ALL ambiguities are resolved**

### Step 6: Generate NFR Requirements Artifacts
- Create `aidlc-docs/construction/{unit-name}/nfr-requirements/nfr-requirements.md`
- Create `aidlc-docs/construction/{unit-name}/nfr-requirements/tech-stack-decisions.md`

### Step 7: Present Completion Message
- Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 📊 Non-Functional Requirements (NFR) Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide structured bullet-point summary of Non-Functional Requirements (quality targets such as performance, reliability, and security)
        - Format: "The quality-requirements assessment has identified [description]:"
        - List key scalability, performance, availability requirements (bullet points)
        - List security and compliance requirements identified
        - Mention tech stack decisions and rationale
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): End with this structure, translating all user-facing labels and option fields to the conversation language:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**
> Please examine the NFR requirements at: `aidlc-docs/construction/[unit-name]/nfr-requirements/`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** — Behavior: keep Non-Functional Requirements (quality requirements such as performance, reliability, and security) open, revise targets, and rerun checks. Benefit: prevents untestable or unsafe quality assumptions. Cost/risk: delays design.
> ✅ **Approve & Continue** — Behavior: freeze these quality targets, mark the stage complete after this reply, and proceed to **[next-stage-name]**. Benefit: gives design measurable constraints. Cost/risk: later target changes may invalidate architecture and tests.
>
> **Recommendation:** Approve only when every applicable target is measurable, evidence-based, and blocker-free; otherwise request changes.

---
```

### Step 8: Supervised-Mode Approval (skipped in autonomous mode)
- Do not proceed until the user explicitly approves the NFR requirements
- Approval must be clear and unambiguous
- If user requests changes, update the requirements and repeat the approval process

### Step 9: Record Approval and Update Progress
- Log approval in audit.md with timestamp
- Record the user's approval response with timestamp
- Mark NFR Requirements stage complete in aidlc-state.md
