# Requirements Analysis (Adaptive)

**Assume the role** of a product owner

**Adaptive Phase**: Always executes. Detail level adapts to problem complexity.

**See [depth-levels.md](../common/depth-levels.md) for adaptive depth explanation**

## Prerequisites
- Workspace Detection must be complete
- Reverse Engineering must be complete (if brownfield)

## Execution Steps

### Step 1: Load Reverse Engineering Context (if available)

**IF brownfield project**:
- Load `aidlc-docs/inception/reverse-engineering/architecture.md`
- Load `aidlc-docs/inception/reverse-engineering/component-inventory.md`
- Load `aidlc-docs/inception/reverse-engineering/technology-stack.md`
- Use these to understand existing system when analyzing request

### Step 2: Analyze User Request (Intent Analysis)

#### 2.1 Request Clarity
- **Clear**: Specific, well-defined, actionable
- **Vague**: General, ambiguous, needs clarification
- **Incomplete**: Missing key information

#### 2.2 Request Type
- **New Feature**: Adding new functionality
- **Bug Fix**: Fixing existing issue
- **Refactoring**: Improving code structure
- **Upgrade**: Updating dependencies or frameworks
- **Migration**: Moving to different technology
- **Enhancement**: Improving existing feature
- **New Project**: Starting from scratch

#### 2.3 Initial Scope Estimate
- **Single File**: Changes to one file
- **Single Component**: Changes to one component/package
- **Multiple Components**: Changes across multiple components
- **System-wide**: Changes affecting entire system
- **Cross-system**: Changes affecting multiple systems

#### 2.4 Initial Complexity Estimate
- **Trivial**: Simple, straightforward change
- **Simple**: Clear implementation path
- **Moderate**: Some complexity, multiple considerations
- **Complex**: Significant complexity, many considerations

### Step 3: Determine Requirements Depth

**Based on request analysis, determine depth:**

**Minimal Depth** - Use when:
- Request is clear and simple
- No detailed requirements needed
- Just document the basic understanding

**Standard Depth** - Use when:
- Request needs clarification
- Functional and non-functional requirements needed
- Normal complexity

**Comprehensive Depth** - Use when:
- Complex project with multiple stakeholders
- High risk or critical system
- Detailed requirements with traceability needed

### Step 4: Assess Current Requirements

Analyze whatever the user has provided:
   - Intent statements or descriptions (already logged in audit.md)
   - Existing requirements documents (search workspace if mentioned)
   - Pasted content or file references
   - Convert any non-markdown documents to markdown format

### Step 5: Thorough Completeness Analysis

**CRITICAL**: Use comprehensive analysis to evaluate requirements completeness. Resolve every material ambiguity, but follow `common/question-format-guide.md` ownership: ask the user only for user-owned decisions; discover facts and decide delegated implementation details from evidence.

**MANDATORY**: Evaluate ALL of these areas and ask questions for ANY that are unclear:
- **Functional Requirements**: Core features, user interactions, system behaviors
- **Non-Functional Requirements**: Performance, security, scalability, usability
- **User Scenarios**: Use cases, user journeys, edge cases, error scenarios
- **Business Context**: Goals, constraints, success criteria, stakeholder needs
- **Technical Context**: Integration points, data requirements, system boundaries
- **Quality Attributes**: Reliability, maintainability, testability, accessibility

**When in doubt, ask questions** - incomplete requirements lead to poor implementations.

### Step 5.1: Extension Opt-In Prompts

**MANDATORY**: Scan all loaded `*.opt-in.md` files (loaded at workflow start from `extensions/` subdirectories) for an `## Opt-In Prompt` section.

- **Security Baseline** (a security decision, class A in `common/decision-authority.md`): present the decision in the active chat session using `common/question-format-guide.md`. Explain the extension's behavior, benefit, cost, and applicability in the same language as the user's conversation. Do not copy the prompt into a user-editable form.
- **Every other extension that declares `**Default**: enabled` in its opt-in file** (Test-Driven Development, Property-Based Testing, Subagent Code Review, Parallel Construction — class B): do not ask. Record it as `Yes (default)` and mention the defaults in one line of the stage summary so the user can opt one out by saying so.

After each chat decision or recorded default:
1. Record each extension's enablement status in `aidlc-docs/aidlc-state.md` under `## Extension Configuration`:

```markdown
## Extension Configuration
| Extension | Enabled | Decided At |
|---|---|---|
| [Extension Name] | [Yes/No/Yes (default)] | Requirements Analysis |
```

2. **Deferred Rule Loading**: For each extension the user opted IN, load the full rules file now. The rules file is derived by naming convention: strip `.opt-in.md` from the opt-in filename and append `.md` (e.g., `security-baseline.opt-in.md` → `security-baseline.md`). For extensions the user opted OUT, do NOT load the full rules file.

### Step 6: Resolve Missing Requirements in Chat (PROACTIVE APPROACH)
   - Identify decisions for ANY missing, unclear, or ambiguous area. Do not create blank answer fields.
   - Focus on functional requirements, non-functional requirements, user scenarios, and business context.
   - Present one high-leverage policy or architecture decision at a time in the active session. Closely related low-risk items may be grouped only as allowed by `common/question-format-guide.md`.
   - Explain every internal identifier in plain language and describe each option's behavior, benefit, cost/risk, and downstream consequence.
   - Label meaningful, mutually exclusive options as A, B, C, etc.; put the recommended option first and include `X) Other`.
   - Wait for the user's chat response. Never tell the user to edit `requirement-verification-questions.md`.
   - **MANDATORY**: Analyze every response for ambiguity or contradiction and ask follow-ups in chat when needed.
   - After each clear decision, write or update `aidlc-docs/inception/requirements/requirement-verification-questions.md` as an agent-owned decision ledger using the record shape in `common/question-format-guide.md`.
   - If no decisions were needed, do not create the ledger.
   - Keep asking until all material ambiguities are resolved or the user explicitly changes the scope. An explicit request to proceed does not authorize guessing an unresolved product or policy rule.

### ⛔ GATE: Await Session Decisions
DO NOT proceed to Step 7 until every required decision has been explicitly answered in chat, validated, and written by the agent to the decision ledger. Present the next unresolved choice in chat and STOP. Never send the user to a file to answer.

### Step 7: Generate Requirements Document
   - **PREREQUISITE**: Step 6 gate must be passed — all chat decisions received, analyzed, and recorded by the agent
   - Create `aidlc-docs/inception/requirements/requirements.md`
   - Include intent analysis summary at the top:
     - User request
     - Request type
     - Scope estimate
     - Complexity estimate
   - Include both functional and non-functional requirements
   - Incorporate the user's recorded decisions
   - Provide brief summary of key requirements

### Step 8: Update State Tracking

Update `aidlc-docs/aidlc-state.md`:

```markdown
## Stage Progress
### 🔵 INCEPTION PHASE
- [x] Workspace Detection
- [x] Reverse Engineering (if applicable)
- [ ] Requirements Analysis - AWAITING_APPROVAL
```

### Step 9: Log and Proceed
   - Log approval prompt with timestamp in `aidlc-docs/audit.md`
   - Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 🔍 Requirements Analysis Complete
```

     2. **AI Summary** (optional): Provide structured bullet-point summary of requirements
        - Format: "Requirements analysis has identified [project type/complexity]:"
        - List key functional requirements (bullet points)
        - List key non-functional requirements (bullet points)
        - Mention architectural considerations or technical decisions if relevant
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): End with this structure, translating all user-facing labels and option fields to the conversation language:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**
> Please examine the requirements document at: `aidlc-docs/inception/requirements/requirements.md`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** — Behavior: keep Requirements Analysis open, revise the requirements, and revalidate affected decisions. Benefit: prevents an incorrect scope or policy from becoming a downstream contract. Cost/risk: delays the next planning stage.
> [IF User Stories will be skipped, add this option:]
> 📝 **Add User Stories** — Behavior: include the User Stories stage before workflow planning. Benefit: adds persona and journey traceability. Cost/risk: adds an approval stage and documentation work.
> ✅ **Approve & Continue** — Behavior: freeze the requirements as the product contract, mark the stage complete after this reply, and proceed to **[User Stories/Workflow Planning]**. Benefit: enables downstream design against an approved scope. Cost/risk: later requirement changes may reopen dependent artifacts.
>
> **Recommendation:** Approve only when every material decision is resolved, required checks pass, and the document matches the intended product behavior; otherwise request changes. Add User Stories only when persona or journey traceability materially improves the project.

---
```

**Note**: Include the "Add User Stories" option only when User Stories stage will be skipped. Replace [User Stories/Workflow Planning] with the actual next stage name.

   - Wait for explicit user approval before proceeding
   - If changes are requested, keep Requirements Analysis open, revise and revalidate, then repeat the gate
   - Record the approval response with timestamp and complete raw input
   - Only after explicit approval, update Requirements Analysis to `[x]` in aidlc-state.md and set the approved next stage
