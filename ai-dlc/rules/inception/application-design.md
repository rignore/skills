# Application Design - Detailed Steps

## Purpose
**High-level component identification and service layer design**

Application Design focuses on:
- Identifying main functional components and their responsibilities
- Defining component interfaces (not detailed business logic)
- Designing service layer for orchestration
- Establishing component dependencies and communication patterns

**Note**: Detailed business logic design happens later in Functional Design (per-unit, CONSTRUCTION phase)

## Prerequisites
- Workspace Detection must be complete
- Requirements Analysis recommended (provides functional context)
- User Stories recommended (user stories guide design decisions)
- Execution plan must indicate Application Design stage should execute

## Step-by-Step Execution

### 1. Analyze Context
- Read `aidlc-docs/inception/requirements/requirements.md` and `aidlc-docs/inception/user-stories/stories.md`
- Identify key business capabilities and functional areas
- Determine design scope and complexity

### 2. Create Application Design Plan
- Generate plan with checkboxes [] for application design
- Focus on components, responsibilities, methods, business rules, and services
- Each step and sub-step should have a checkbox []

### 3. Include Mandatory Design Artifacts in Plan
- **ALWAYS** include these mandatory artifacts in the design plan:
  - [ ] Generate components.md with component definitions and high-level responsibilities
  - [ ] Generate component-methods.md with method signatures (business rules detailed later in Functional Design)
  - [ ] Generate services.md with service definitions and orchestration patterns
  - [ ] Generate component-dependency.md with dependency relationships and communication patterns
  - [ ] Validate design completeness and consistency

### 4. Generate Context-Appropriate Questions
**DIRECTIVE**: Analyze the requirements and stories to generate questions relevant to THIS specific application design. Use the categories below as guidance. Evaluate each category and, when in doubt about applicability, ask the question rather than skipping it — overconfidence leads to poor outcomes (see overconfidence-prevention.md).

- Present unresolved design choices in chat; do not embed blank answer fields in the plan
- Focus on ANY ambiguities, missing information, or areas needing clarification
- Generate questions wherever user input would improve design decisions
- **When in doubt, classify decision ownership first** — ask user-owned architecture decisions; resolve delegated implementation details from evidence and record material rationale
- Explain every internal term and each option's behavior, benefit, cost/risk, and recommendation before asking

**Question categories to evaluate** (consider ALL categories):
- **Component Identification** - Ask about component boundaries, organization, and grouping strategies
- **Component Methods** - Ask about method signatures, input/output expectations, and interface contracts (detailed business rules come later)
- **Service Layer Design** - Ask about service orchestration, boundaries, and coordination patterns
- **Component Dependencies** - Ask about communication patterns, dependency management, and coupling concerns
- **Design Patterns** - Ask about architectural style preferences, pattern choices, and design constraints

### 5. Store Application Design Plan
- Save as `aidlc-docs/inception/plans/application-design-plan.md`
- Include an agent-owned `Decision Records` section containing only decisions already made in chat; do not add blank answer fields
- Ensure plan covers all design aspects

### 6. Request User Input
- Present the next unresolved design decision in chat using `common/question-format-guide.md`
- Explain the options, trade-offs, and recommendation in plain language
- Tell the user the agent will record the result; do not request document editing

### 7. Receive and Record Session Decisions
- Wait for the user's response in chat
- Validate it, then write the decision into the plan's `Decision Records` section and update `audit.md`
- Do not proceed until every material application-design decision is explicitly resolved and recorded

### 8. VALIDATE SESSION DECISIONS (MANDATORY)
Before proceeding, you MUST carefully review all user chat responses for:
- **Vague or ambiguous responses**: "mix of", "somewhere between", "not sure", "depends"
- **Undefined criteria or terms**: References to concepts without clear definitions
- **Contradictory answers**: Responses that conflict with each other
- **Missing design details**: Answers that lack specific guidance
- **Answers that combine options**: Responses that merge different approaches without clear decision rules

### 9. MANDATORY Follow-up Questions
If the analysis in step 8 reveals ANY ambiguous answers, you MUST:
- Ask specific follow-up questions in chat and update the same agent-owned decision record after resolution
- DO NOT proceed to approval until all ambiguities are resolved
- Examples of required follow-ups:
  - "You mentioned 'mix of A and B' - what specific criteria should determine when to use A vs B?"
  - "You said 'somewhere between A and B' - can you define the exact middle ground approach?"
  - "You indicated 'not sure' - what additional information would help you decide?"
  - "You mentioned 'depends on complexity' - how do you define complexity levels?"

### 10. Generate Application Design Artifacts
- Execute the approved plan to generate design artifacts
- Create `aidlc-docs/inception/application-design/components.md` with:
  - Component name and purpose
  - Component responsibilities
  - Component interfaces
- Create `aidlc-docs/inception/application-design/component-methods.md` with:
  - Method signatures for each component
  - High-level purpose of each method
  - Input/output types
  - Note: Detailed business rules will be defined in Functional Design (per-unit, CONSTRUCTION phase)
- Create `aidlc-docs/inception/application-design/services.md` with:
  - Service definitions
  - Service responsibilities
  - Service interactions and orchestration
- Create `aidlc-docs/inception/application-design/component-dependency.md` with:
  - Dependency matrix showing relationships
  - Communication patterns between components
  - Data flow diagrams
- Create `aidlc-docs/inception/application-design/application-design.md` that consolidates the multiple design docs created above in a single doc.

### 10-A. Architecture Overview Diagram — show it to the user before the gate (MANDATORY, added 2026-12-08)

The user approves the architecture at this gate, and prose component lists do not let a product manager see the whole structure. As soon as the overall structure can be drawn, draw it and put it in front of the user. Do not wait for the wave-end `design-view.md`.

- **When**: the earliest point at which components, their dependencies, and (for agent products) the decision structure are settled enough to draw. This is no later than the end of step 10. If an imported spec already fixes the structure before Application Design (for example a prd-flow agent spec), show a draft earlier and mark it as a draft. If Application Design is skipped, produce the diagram at the Workflow Planning gate instead.
- **What**: create `aidlc-docs/inception/application-design/architecture-overview.md` with Mermaid diagrams. Each diagram is preceded by a two- or three-sentence explanation in the user's language, in full sentences, with business names rather than identifiers.
  1. **Overall structure**: components, external systems, data stores, and who calls whom.
  2. **Decision structure** (required when the product contains an agent or rule-based decisions): what triggers a run, which decisions are made in which order, which decisions the model makes and which are fixed by code or policy, where a human approval sits, and what happens on each branch including refusal, no answer, and failure.
  3. **Main flow**: one sequence diagram for the happy path of the core task, plus state transitions when the product has a state machine.
  - Tag each element as `[기획 확정]` (from the spec) or `[에이전트 결정]` (chosen in this stage) so the user sees what is new.
- **Render**: Mermaid does not render in a terminal or chat. Validate the syntax (`common/content-validation.md`), then run `node <skill-dir>/templates/render-design-view.mjs aidlc-docs/inception/application-design/architecture-overview.md` to produce `architecture-overview.html` in the same folder. Confirm the HTML renders every diagram without a syntax error before showing it.
- **Show**: put the rendered result in front of the user with whatever the environment offers (file card, side panel, or the file path), and summarize in the chat what each diagram shows. The completion message in step 12 must name this file first under REVIEW REQUIRED. Do not ask for approval before the diagram has been shown.
- **Keep current**: when a later stage changes the structure (Units Generation, a structure/policy (A) decision, a wave), update this file and re-render. Each wave's `design-view.md` reuses these diagrams at unit level.

### 11. Log Approval
- Log approval prompt with timestamp in `aidlc-docs/audit.md`
- Include complete approval prompt text
- Use ISO 8601 timestamp format

### 12. Present Completion Message

```markdown
# 🏗️ Application Design Complete

[AI-generated summary of application design artifacts created in bullet points]

> **📋 <u>**REVIEW REQUIRED:**</u>**
> Start with the rendered architecture overview (`aidlc-docs/inception/application-design/architecture-overview.html`, step 10-A), then examine the application design artifacts at: `aidlc-docs/inception/application-design/`

> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** — Behavior: keep Application Design open, revise components or interfaces, and revalidate dependencies. Benefit: prevents downstream units from inheriting a faulty architecture. Cost/risk: delays decomposition or construction.
> [IF Units Generation is skipped:]
> 📝 **Add Units Generation** — Behavior: add an explicit unit-decomposition stage before construction. Benefit: makes ownership and dependency boundaries auditable. Cost/risk: adds planning and approval work.
> ✅ **Approve & Continue** — Behavior: freeze the application design as the downstream architecture, mark the stage complete after this reply, and proceed to **[Units Generation/CONSTRUCTION PHASE]**. Benefit: enables implementation against stable boundaries. Cost/risk: later design changes may reopen unit and construction artifacts.
>
> **Recommendation:** Approve only when design checks pass and interfaces match approved requirements; otherwise request changes. Add Units Generation when multiple ownership or dependency boundaries need explicit control.
```

### 13. Wait for Explicit Approval
- Do not proceed until the user explicitly approves the application design
- Approval must be clear and unambiguous
- If user requests changes, update the design and repeat the approval process

### 14. Record Approval Response
- Log the user's approval response with timestamp in `aidlc-docs/audit.md`
- Include the exact user response text
- Mark the approval status clearly

### 15. Update Progress
- Mark Application Design stage complete in `aidlc-docs/aidlc-state.md`
- Update the "Current Status" section
- Prepare for transition to next stage
