# Subagent Code Review — Opt-In

**Extension**: Subagent Code Review

**Default**: enabled — option A (enable isolated review). Since 2026-10-17 this extension is a technical-detail (class B) choice and is **not asked** (`workflow.md` Extensions Loading, `common/decision-authority.md`). Record it as `Yes (default)` and proceed; present the prompt below only if the user asks to change it.

## Opt-In Prompt

Present this decision in the Requirements Analysis chat. Explain that an isolated code reviewer is a separate agent that did not participate in generation and checks the result against the approved plan. The agent records the response; the user does not edit this file.

```markdown
## Question: Subagent Code Review Extension
Should an isolated subagent review each unit's generated code against the approved plan before completion is presented?

A) Enable isolated review (Recommended) — a separate agent checks each unit against the approved plan and interface contracts. Critical findings block completion; fixes follow the unit loop's round, research, and budget rules (default 5 rounds, then a blocked report instead of a question). Benefit: reduces self-review bias and catches contract regressions. Cost/risk: extra model time and review latency.
B) Skip isolated review — present generated code directly for user review. Benefit: faster and cheaper. Cost/risk: defects may reach the user review without an independent pass.
X) Other — describe the review depth or blocking policy you want in chat.
```
