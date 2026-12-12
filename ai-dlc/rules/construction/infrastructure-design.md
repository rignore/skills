# Infrastructure Design

> **Autonomous mode (default, 2026-10-17)**: when the CONSTRUCTION autonomy contract is approved, this stage writes its content as a section of the unit's single `aidlc-docs/construction/{unit-name}/design.md`, records technical-detail choices in `rulings.md`, raises only A items (`common/decision-authority.md`), and presents **no** completion message or approval gate (`construction/autonomous-unit-loop.md`). Steps 7–9 below apply in supervised mode only.

## Prerequisites
- Functional Design must be complete for the unit
- NFR Design recommended (provides logical components to map)
- Execution plan must indicate Infrastructure Design stage should execute

## Overview
Map logical software components to actual infrastructure choices for deployment environments.

## Steps to Execute

### Step 1: Analyze Design Artifacts
- Read functional design from `aidlc-docs/construction/{unit-name}/functional-design/`
- Read NFR design from `aidlc-docs/construction/{unit-name}/nfr-design/` (if exists)
- Identify logical components needing infrastructure

### Step 2: Create Infrastructure Design Plan
- Generate plan with checkboxes [] for infrastructure design
- Focus on mapping to actual services (AWS, Azure, GCP, on-premise)
- Each step should have a checkbox []

### Step 3: Generate Context-Appropriate Questions
**DIRECTIVE**: Thoroughly analyze the functional and NFR design to identify ALL areas where clarification would improve infrastructure decisions. Be proactive in asking questions to ensure comprehensive infrastructure coverage.

**CRITICAL**: Resolve every ambiguity that could affect infrastructure quality. Ask user-owned provider, security, cost, or deployment boundaries; decide delegated, reversible configuration details from evidence under `common/question-format-guide.md`.

**MANDATORY**: Evaluate ALL of the following categories by asking targeted questions about each. For each category, determine applicability based on evidence from the functional and NFR design artifacts -- do not skip categories without explicit justification:

- Present unresolved infrastructure choices in chat; do not embed blank answer fields in the plan
- Focus on ANY ambiguities, missing information, or areas needing clarification
- Generate questions wherever user input would improve infrastructure decisions
- **When in doubt, classify decision ownership first** — ask user-owned platform boundaries; resolve delegated configuration details from evidence
- Explain every internal term and each option's behavior, benefit, cost/risk, and recommendation before asking

**Question categories to evaluate** (consider ALL categories):
- **Deployment Environment** - Ask about cloud provider preferences, environment setup, and deployment targets
- **Compute Infrastructure** - Ask about compute service choices, sizing, and scaling requirements
- **Storage Infrastructure** - Ask about database selection, storage patterns, and data lifecycle needs
- **Messaging Infrastructure** - Ask about messaging/queuing services, event-driven patterns, and async processing
- **Networking Infrastructure** - Ask about load balancing, API gateway approach, and network topology
- **Monitoring Infrastructure** - Ask about observability tooling, alerting strategy, and logging requirements
- **Shared Infrastructure** - Ask about infrastructure sharing strategy, multi-tenancy, and resource isolation

### Step 4: Store Plan
- Save as `aidlc-docs/construction/plans/{unit-name}-infrastructure-design-plan.md`
- Include an agent-owned `Decision Records` section containing only decisions already made in chat; do not add blank answer fields

### Step 5: Receive, Validate, and Record Session Decisions
- Present each unresolved choice in chat and wait for the user's response
- Validate the response, then write it into the plan's `Decision Records` section and update `audit.md`
- Review for vague or ambiguous responses
- Ask follow-up questions in chat if needed and record the resolved clarification in the same ledger

### Step 6: Generate Infrastructure Design Artifacts
- Create `aidlc-docs/construction/{unit-name}/infrastructure-design/infrastructure-design.md`
- Create `aidlc-docs/construction/{unit-name}/infrastructure-design/deployment-architecture.md`
- If shared infrastructure: Create `aidlc-docs/construction/shared-infrastructure.md`

### Step 7: Present Completion Message
- Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 🏢 Infrastructure Design Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide structured bullet-point summary of infrastructure design
        - Format: "Infrastructure design has mapped [description]:"
        - List key infrastructure services and components (bullet points)
        - List deployment architecture decisions and rationale
        - Mention cloud provider choices and service mappings
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): End with this structure, translating all user-facing labels and option fields to the conversation language:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**
> Please examine the infrastructure design at: `aidlc-docs/construction/[unit-name]/infrastructure-design/`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** — Behavior: keep Infrastructure Design open, revise deployment resources or operational boundaries, and rerun checks. Benefit: fixes security, reliability, or cost risks before code generation. Cost/risk: delays implementation.
> ✅ **Approve & Continue** — Behavior: freeze the infrastructure design, mark the stage complete after this reply, and proceed to **Code Generation**. Benefit: gives code a stable runtime target. Cost/risk: later platform changes may require code, configuration, and migration rework.
>
> **Recommendation:** Approve only when applicable security, reliability, cost, and deployment checks pass; otherwise request changes.

---
```

### Step 8: Supervised-Mode Approval (skipped in autonomous mode)
- Do not proceed until the user explicitly approves the infrastructure design
- Approval must be clear and unambiguous
- If user requests changes, update the design and repeat the approval process

### Step 9: Record Approval and Update Progress
- Log approval in audit.md with timestamp
- Record the user's approval response with timestamp
- Mark Infrastructure Design stage complete in aidlc-state.md
