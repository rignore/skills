# Session Continuity Templates

## Resume Without a Routing Question (2026-10-17)

When a session resumes an existing AI-DLC project, do **not** ask the user where to continue. Read the state and continue:

- **CONSTRUCTION under an approved autonomy contract**: read `aidlc-docs/construction/unit-state.json` and git, then continue the first unit whose status is not `passed` or `blocked` (`construction/autonomous-unit-loop.md` §6). Re-run the checks of any unit last recorded as `running` or `verifying` instead of assuming it passed. If every unit of the current wave is terminal, go to the W3 wave gate.
- **INCEPTION, or supervised CONSTRUCTION**: read `aidlc-state.md` and continue at the saved step. If the saved step is an approval gate, present that gate itself (it is the next action); do not add a separate routing menu in front of it.
- Show a short status line (project, phase, stage, last completed, next action) for the user's awareness. The user can redirect at any time by saying so; treat that as a new instruction, not as an answer to a menu.

## Status Summary Template
When a user returns to continue work on an existing AI-DLC project, print this status summary (no options, no question):

```markdown
**Welcome back! I can see an existing AI-Driven Development Life Cycle (AI-DLC) project in progress.**

Based on the saved workflow-state record (`aidlc-state.md`), here's your current status:
- **Project**: [project-name]
- **Current Phase**: [Planning and application design (INCEPTION) / Detailed design and implementation (CONSTRUCTION) / Deployment and monitoring placeholder (OPERATIONS)]
- **Current Stage**: [Stage Name]
- **Last Completed**: [Last completed step]
- **Next Step**: [Next step to work on]
- **Unit state** (CONSTRUCTION autonomous mode): [passed / running / blocked counts from unit-state.json]

Continuing with: [next action].
```

Then continue immediately. Do not ask the user to choose a route, and do not ask the user to copy or edit this template.

## MANDATORY: Session Continuity Instructions
1. **Always read aidlc-state.md first** when detecting existing project
2. **Parse current status** from the workflow file to populate the prompt
3. **MANDATORY: Load Previous Stage Artifacts** - Before resuming any stage, automatically read all relevant artifacts from previous stages:
   - **Reverse Engineering**: Read architecture.md, code-structure.md, api-documentation.md
   - **Requirements Analysis**: Read requirements.md and the agent-owned decision ledger in requirement-verification-questions.md
   - **User Stories**: Read stories.md, personas.md, story-generation-plan.md
   - **Application Design**: Read application-design artifacts (components.md, component-methods.md, services.md)
   - **Design (Units)**: Read unit-of-work.md, unit-of-work-dependency.md, unit-of-work-story-map.md
   - **Per-Unit Design**: Read functional-design.md, nfr-requirements.md, nfr-design.md, infrastructure-design.md (supervised mode), or the unit's `design.md`, `goal.json`, `rulings.md`, and `research-notes.md` (autonomous mode)
   - **Code Stages**: Read all code files, plans, AND all previous artifacts
4. **Smart Context Loading by Stage**:
   - **Early Stages (Workspace Detection, Reverse Engineering)**: Load workspace analysis
   - **Requirements/Stories**: Load reverse engineering + requirements artifacts
   - **Design Stages**: Load requirements + stories + architecture + design artifacts
   - **Code Stages**: Load ALL artifacts + existing code files
5. **Adapt the status summary** to the architectural choice and current phase
6. **Show specific next steps** rather than generic descriptions
7. **Log the resumption** (status summary and the action continued) in audit.md with timestamp
8. **Context Summary**: After loading artifacts, provide brief summary of what was loaded for user awareness
9. **Asking questions**: Ask only user-owned decisions (`decision-authority.md`), in the active chat session using `question-format-guide.md`. Resumption itself is not a question. After the user decides, write the result into the relevant Markdown ledger yourself.

## Error Handling
If artifacts are missing or corrupted during session resumption, see [error-handling.md](error-handling.md) for guidance on recovery procedures.
