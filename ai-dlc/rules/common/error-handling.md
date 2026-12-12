# Error Handling and Recovery Procedures

## General Error Handling Principles

### When Errors Occur
1. **Identify the error**: Clearly state what went wrong
2. **Assess impact**: Determine if the error is blocking or can be worked around
3. **Communicate**: Inform the user about the error and options
4. **Offer solutions**: Provide clear steps to resolve or work around the error
5. **Document**: Log the error and resolution in `audit.md`

### Decision Authority Applies to Every "Do Not Proceed" (2026-10-17)

Classify each error's cause with `decision-authority.md` before stopping:

- **A cause** (scope, product rule, exposed contract meaning or callers, security/secrets, cost/payment/terms, irreversible operation, side effect outside the workspace, plan breakdown): the "Do Not Proceed" clause holds. In INCEPTION, ask in chat. In autonomous CONSTRUCTION, set the affected unit `blocked`, write `blocked-report.md`, continue with other units, and raise the item at the next batched A question or the W3 gate.
- **B cause** (technical detail with evidence available): decide it, record a ruling in `aidlc-docs/construction/{unit-name}/rulings.md`, and continue. Do not stop.
- **D cause** (repeated failure, round or time budget exhausted, tool limit): do not ask. Follow `construction/autonomous-unit-loop.md` §4–§5 (research note, then blocked report when the budget is used up).

Clauses below marked **[A]** keep their stop; clauses marked **[B → ruling]** or **[D → blocked report]** follow the rule above in autonomous CONSTRUCTION.

Whenever recovery needs a user choice, use `question-format-guide.md` in the active session: explain each option's behavior, benefit, cost/risk, and recommendation; wait for an explicit response; then let the agent update files and state. A bare confirmation question or instruction to edit a recovery file is not sufficient.

### Error Severity Levels

**Critical**: Workflow cannot continue
- Missing required files or artifacts
- Invalid user input that cannot be processed
- System errors preventing file operations

**High**: Stage cannot complete as planned
- Incomplete answers to required questions
- Contradictory user responses
- Missing dependencies from prior stages

**Medium**: Stage can continue with workarounds
- Optional artifacts missing
- Non-critical validation failures
- Partial completion possible

**Low**: Minor issues that don't block progress
- Formatting inconsistencies
- Optional information missing
- Non-blocking warnings

## Stage-Specific Error Handling

### Workspace Detection Errors

**Error**: Cannot read workspace files
- **Cause**: Permission issues, missing directories
- **Solution**: Ask user to verify workspace path and permissions
- **Workaround**: Proceed with user-provided information only

**Error**: Existing `aidlc-state.md` is corrupted
- **Cause**: Manual editing, incomplete previous run
- **Solution**: Present source-backed recovery versus fresh-state options in chat, including preserved data, reapproval work, and rollback consequences
- **Recovery**: Create backup, start new state file

**Error**: Cannot determine required stages
- **Cause**: Insufficient information from user
- **Solution**: Present the smallest scope decision in the active session using `question-format-guide.md`, explain what each stage changes, and record the user's choice
- **Do Not Proceed [A]**: Never default to a comprehensive plan when stage selection materially changes scope, time, or approval gates

### Requirements Analysis Errors

**Error**: User provides contradictory requirements
- **Cause**: Unclear understanding, changing needs
- **Solution**: Create follow-up questions to resolve contradictions
- **Do Not Proceed [A]**: Until contradictions are resolved

**Error**: Requirements document cannot be converted
- **Cause**: Unsupported format, corrupted file
- **Solution**: Explain the supported source-path, pasted-content, and agent-transcription routes in chat; recommend the route that preserves the most authoritative detail
- **Workaround**: Receive the verbal description in chat and let the agent write the Markdown; do not ask the user to edit it

**Error**: Incomplete session decisions
- **Cause**: The user skipped a material choice or the response is ambiguous
- **Solution**: Explain the unresolved behavior and present the smallest source-grounded follow-up in chat using `question-format-guide.md`
- **Do Not Proceed [A]**: Until all required decisions are explicit, validated, and recorded by the agent

### User Stories Errors

**Error**: Cannot map requirements to stories
- **Cause**: Requirements too vague, missing functional details
- **Solution**: Reopen Requirements Analysis, present the missing product decision in chat, and record the result before remapping
- **Do Not Proceed [A]**: Do not create incomplete stories from an unresolved product requirement

**Error**: User provides ambiguous story planning answers
- **Cause**: Unclear options, complex decision
- **Solution**: Ask the smallest follow-up in chat with specific source-grounded consequences
- **Do Not Proceed [A]**: Until ambiguities are resolved

**Error**: Story generation plan has uncompleted steps
- **Cause**: Execution interrupted, steps skipped
- **Solution**: Resume from first uncompleted step
- **Recovery**: Review completed steps, continue from checkpoint

### Application Design Errors

**Error**: Architectural decision is unclear or contradictory
- **Cause**: Ambiguous answers, conflicting requirements
- **Solution**: Add follow-up questions to clarify decision
- **Do Not Proceed [A]**: Until decision is clear and documented

**Error**: Cannot determine number of services/units
- **Cause**: Insufficient information about boundaries
- **Solution**: Present a source-grounded architecture decision in the active session, explaining deployment, ownership, scaling, migration, and rollback consequences
- **Do Not Proceed [A]**: Never default to a monolith or distributed architecture when the service boundary is unresolved

### Design Errors

**Error**: Unit dependencies are circular
- **Cause**: Poor boundary definition, tight coupling
- **Solution**: Identify circular dependencies, suggest refactoring
- **Recovery**: Revise unit boundaries to break cycles

**Error**: Unit design plan has missing steps
- **Cause**: Plan generation incomplete, template error
- **Solution**: Regenerate plan with all required steps
- **Recovery**: Add missing steps to existing plan

**Error**: Cannot generate design artifacts
- **Cause**: Missing unit information, unclear requirements
- **Solution**: If the gap is a product, scope, or architecture decision **[A]**, reopen the owning Requirements, Application Design, or Units Generation gate and resolve it in chat (autonomous CONSTRUCTION: block the unit with a report). If the gap is a technical detail derivable from the spec, code, or contracts **[B → ruling]**, decide it and record a ruling
- **Do Not Proceed**: Do not generate a partial design whose material A gaps are unresolved

### Non-Functional Requirements (NFR) Implementation Errors

**Error**: Technology stack choices are incompatible
- **Cause**: Conflicting requirements, platform limitations
- **Solution [B → ruling]**: Choose the source-supported compatible alternative and record a ruling with the alternatives considered. If the only compatible choice adds cost, a new vendor or license, or changes the security posture **[A]**, present the alternatives in chat (autonomous CONSTRUCTION: block the unit with a report)
- **Do Not Proceed**: Until a compatible choice is made and recorded

**Error**: Organizational constraints cannot be met
- **Cause**: Network restrictions, security policies
- **Solution**: Document the constraint, exhaust safe in-scope alternatives, then present any remaining authority or scope decision in chat with operational consequences
- **Escalation [A]**: May require human intervention for setup. In autonomous CONSTRUCTION, block the affected unit with a report and continue other units

**Error**: NFR implementation step requires human action
- **Cause**: AI cannot perform certain tasks (network config, credentials)
- **Solution**: Clearly mark it as a human-owned action, explain what state changes and what evidence proves completion, and provide safe instructions
- **Wait [A]**: For explicit completion evidence or a separately explained scope decision; do not infer confirmation. In autonomous CONSTRUCTION, the waiting is per unit: block that unit with a report naming the human action and continue other units

### Code Generation Planning Errors

**Error**: Code generation plan is incomplete
- **Cause**: Missing design artifacts, unclear requirements
- **Solution**: Return to the owning design stage. **[A]** gaps are resolved in chat (autonomous CONSTRUCTION: block the unit). **[B → ruling]** gaps are completed from the design, spec, and contracts and recorded as rulings; in supervised mode complete the design stage's approval gate
- **Do Not Proceed**: Do not generate a code plan with unresolved material A gaps

**Error**: Unit dependencies not satisfied
- **Cause**: Dependent units not yet generated
- **Solution**: Reorder generation sequence to respect dependencies
- **Decision Gate**: If a stub changes an interface's meaning or callers, or an ownership boundary **[A]**, explain those consequences in chat and obtain an explicit decision before using it (autonomous CONSTRUCTION: block the unit). A stub that only adds optional fields or fixes exact error shapes is **[B → ruling]** per `decision-authority.md` §5

### Code Generation Errors (Part 2: Code Generation)

**Error**: Cannot generate code for a step
- **Cause**: Insufficient design information, unclear requirements
- **Solution**: If the missing information is an A item, stop the unit and resolve it in chat (autonomous CONSTRUCTION: block the unit with a report). If it is a technical detail **[B → ruling]**, decide it from the design and record a ruling
- **Do Not Proceed**: Do not skip a required implementation step and continue as though the unit were complete

**Error**: Generated code has syntax errors
- **Cause**: Template issues, language-specific problems
- **Solution**: Fix syntax errors, regenerate if needed
- **Validation**: Verify code compiles before proceeding

**Error**: Test generation fails
- **Cause**: Complex logic, missing test framework setup
- **Solution [B → ruling]**: Diagnose the missing test contract or framework, choose the tool from project evidence, record a ruling, and keep the unit open. Repeated failure **[D → blocked report]** follows the round and budget rules
- **Do Not Proceed**: Do not mark the unit done, delete or skip required tests, or defer them to Operations. Waiving a required test is an A decision taken only at a user gate

### Operations Errors

**Error**: Cannot determine build tool
- **Cause**: Unusual project structure, multiple build systems
- **Solution [B → ruling]**: Choose among the discovered build-tool candidates from project evidence (existing scripts, lockfiles, CI) and record a ruling with the actual commands. Ask in chat only if no candidate is supported by evidence and the choice adds cost or a new vendor **[A]**
- **Do Not Proceed**: Do not substitute generic instructions for an unresolved build contract

**Error**: Deployment target is unclear
- **Cause**: Multiple environments, complex infrastructure
- **Solution**: Present the source-supported deployment targets in chat with security, operational, migration, and cost consequences
- **Do Not Proceed [A]**: Do not choose a common platform or write deployment instructions until the target is explicitly resolved

## Recovery Procedures

### Partial Stage Completion

**Scenario**: Stage was interrupted mid-execution

**Recovery Steps**:
1. Load the stage plan file
2. Identify last completed step (last [x] checkbox)
3. Resume from next uncompleted step
4. Verify all prior steps are actually complete
5. Continue execution normally

### Corrupted State File

**Scenario**: `aidlc-state.md` is corrupted or inconsistent

**Recovery Steps**:
1. Create backup: `aidlc-state.md.backup`
2. Reconstruct candidate progress from artifacts plus explicit approval records in `audit.md`
3. Mark a stage complete only when the exact artifact version has approval evidence; mark artifact-only stages `AWAITING_APPROVAL`
4. If the current stage is still ambiguous, present the candidate states and consequences in chat using `question-format-guide.md`; the agent writes the selected recovery state
5. Resume from the first unresolved decision or approval gate

### Missing Artifacts

**Scenario**: Required artifacts from prior stage are missing

**Recovery Steps**:
1. Identify which artifacts are missing
2. Determine if they can be regenerated
3. If yes: Return to that stage, regenerate artifacts
4. If no: Request the missing information in chat and let the agent recreate the artifact
5. Document the gap in `audit.md`

### User Wants to Restart Stage

**Scenario**: User is unhappy with stage results and wants to redo

**Recovery Steps**:
1. Present revise-in-place versus restart-from-archive in chat, explaining rework, downstream invalidation, and recovery; do not use a bare confirmation
2. After an explicit restart choice, archive existing artifacts as `{artifact}.backup` before any reset
3. Reset stage status in `aidlc-state.md`
4. Clear stage checkboxes in plan files
5. Re-execute stage from beginning

### User Wants to Skip Stage

**Scenario**: User wants to skip a stage that was planned

**Recovery Steps**:
1. Present skip versus retain in chat with dependency, quality, time, and downstream revalidation consequences and an evidence-based recommendation
2. Document skip reason in `audit.md`
3. Mark stage as "SKIPPED" in `aidlc-state.md`
4. Proceed to next stage
5. Note: May cause issues in later stages if dependencies missing

## Escalation Guidelines

### When to Ask for User Help

**Immediately**:
- Contradictory or ambiguous user input
- Missing required information
- Technical constraints AI cannot resolve
- Decisions requiring business judgment

**After Attempting Resolution** (INCEPTION and supervised mode):
- Repeated errors in same step
- Complex technical issues
- Unusual project structures
- Integration with external systems

In autonomous CONSTRUCTION, repeated errors and complex technical issues are **[D → blocked report]**: write a research note after each failed round and a `blocked-report.md` when the budget is used up, without asking. Integration with an external system is asked only when it is an A item (side effect outside the workspace, cost, secrets).

### When to Suggest Starting Over

**Consider Fresh Start If**:
- Multiple stages have errors
- State file is severely corrupted
- User requirements have changed significantly
- Architectural decision needs to be reversed
- User cannot provide missing information
- Artifacts are inconsistent across phases

**Before Starting Over**:
1. Identify what must be preserved and what would be invalidated
2. Present fresh-start versus recovery options in chat with data preservation, reapproval, time, and rollback consequences; wait for an explicit choice
3. Only after an explicit fresh-start choice, archive all existing work before resetting state
4. Document lessons learned
5. Create a new execution plan and approval gate

## Session Resumption Errors

### Missing Artifacts During Resumption

**Error**: Required artifacts from previous stages are missing
- **Cause**: Files deleted, moved, or never created
- **Solution**:
  1. Identify which stage created the missing artifacts
  2. Check if stage was marked complete in aidlc-state.md
  3. If marked complete but artifacts are missing: regenerate that stage, mark it `AWAITING_APPROVAL`, and require approval of the regenerated version (INCEPTION and supervised mode). In autonomous CONSTRUCTION, regenerate the unit artifacts and re-run the unit's `doneWhen` checks and review instead; `unit-state.json` and the check results are the evidence
  4. If not marked complete: Resume from that stage
- **Recovery**: Return to the stage that creates missing artifacts and re-execute

**Error**: Artifact file exists but is empty or corrupted
- **Cause**: Interrupted write, manual editing, file system issues
- **Solution**:
  1. Create backup of corrupted file
  2. Attempt to regenerate from stage that creates it
  3. If cannot regenerate: request the missing information in chat and let the agent recreate the file
- **Recovery**: Re-execute the stage that creates the artifact

### Inconsistent State During Resumption

**Error**: aidlc-state.md shows stage complete but artifacts don't exist
- **Cause**: State file updated but artifact generation failed
- **Solution**:
  1. Mark stage as incomplete in aidlc-state.md
  2. Re-execute the stage to generate artifacts
  3. Verify artifacts exist before marking complete
- **Recovery**: Reset stage status and re-execute

**Error**: Artifacts exist but aidlc-state.md shows stage incomplete
- **Cause**: Artifact generation succeeded but state update failed
- **Solution**:
  1. Verify artifacts are complete and valid
  2. Verify that `audit.md` contains the explicit approval for this exact artifact version
  3. If approval evidence exists, update aidlc-state.md to mark the stage complete
  4. If approval evidence is absent, set or retain `AWAITING_APPROVAL`, present the explained approval gate in chat, and stop
- **Recovery**: Artifact existence alone never proves approval or authorizes the next stage. In autonomous CONSTRUCTION the evidence is the approved autonomy contract plus passing `doneWhen` results and a review with 0 Critical for the exact commit, not a per-stage approval

**Error**: Multiple stages marked as "current" in aidlc-state.md
- **Cause**: State file corruption, manual editing
- **Solution**:
  1. Review artifacts to determine actual progress
  2. If approval evidence cannot disambiguate progress, present the candidate stages and resume consequences in chat
  3. Correct aidlc-state.md to show single current stage
- **Recovery**: Rebuild state file based on existing artifacts

### Context Loading Errors

**Error**: Cannot load required context from previous stages
- **Cause**: Missing files, corrupted content, wrong file paths
- **Solution**:
  1. List which artifacts are needed for current stage
  2. Check which ones are missing or corrupted
  3. Regenerate missing artifacts or request the missing information in chat so the agent can recreate them
- **Recovery**: Complete prerequisite stages before resuming current stage

**Error**: Loaded artifacts contain contradictory information
- **Cause**: Manual editing, multiple people working, incomplete updates
- **Solution**:
  1. Identify contradictions and their authoritative sources
  2. Present only the unresolved source-of-truth decision in chat with downstream consequences and a recommendation
  3. Update artifacts to resolve contradictions
- **Recovery**: Reconcile contradictions before proceeding

### Resumption Best Practices

1. **Always validate state**: Check aidlc-state.md matches actual artifacts
2. **Load incrementally**: Load artifacts stage-by-stage, validate each
3. **Fail fast**: Stop immediately if critical artifacts are missing
4. **Communicate clearly**: Tell user exactly what's missing and why it's needed
5. **Offer options**: Regenerate, provide manually, or start fresh
6. **Document recovery**: Log all recovery actions in audit.md

## Logging Requirements

### Error Logging Format

```markdown
## Error - [Stage Name]
**Timestamp**: [ISO timestamp]
**Error Type**: [Critical/High/Medium/Low]
**Description**: [What went wrong]
**Cause**: [Why it happened]
**Resolution**: [How it was resolved]
**Impact**: [Effect on workflow]

---
```

### Recovery Logging Format

```markdown
## Recovery - [Stage Name]
**Timestamp**: [ISO timestamp]
**Issue**: [What needed recovery]
**Recovery Steps**: [What was done]
**Outcome**: [Result of recovery]
**Artifacts Affected**: [List of files]

---
```

## Prevention Best Practices

1. **Validate Early**: Check inputs and dependencies before starting work
2. **Checkpoint Often**: Update checkboxes immediately after completing steps
3. **Communicate Clearly**: Explain what you're doing and why
4. **Ask Questions**: Don't assume - clarify ambiguities immediately
5. **Document Everything**: Log all decisions and changes in `audit.md`
