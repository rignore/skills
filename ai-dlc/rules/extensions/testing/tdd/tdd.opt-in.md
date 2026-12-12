# Test-Driven Development — Opt-In

**Extension**: Test-Driven Development (TDD)

**Default**: enabled — option A (enforce test-first development). Since 2026-10-17 this extension is a technical-detail (class B) choice and is **not asked** (`workflow.md` Extensions Loading, `common/decision-authority.md`). Record it as `Yes (default)` and proceed; present the prompt below only if the user asks to change it.

## Opt-In Prompt

Present this decision in the Requirements Analysis chat. Explain that test-driven development writes a test first, confirms it fails for the intended reason, then implements the smallest change that makes it pass. The agent records the response; the user does not edit this file.

```markdown
## Question: Test-Driven Development (TDD) Extension
Should TDD be enforced during Code Generation?

A) Enforce test-first development (Recommended for business logic, application programming interfaces (APIs), and data transformations) — each behavior starts with a test that fails for the intended reason, then implementation makes it pass. Benefit: executable contracts and clear regression evidence. Cost/risk: more iteration overhead for exploratory or presentation-only work.
B) Use implementation-first testing — implement behavior first and add tests afterward. Benefit: faster exploration. Cost/risk: tests may mirror the implementation and miss an incorrect contract.
X) Other — describe which modules should use test-first development in chat.
```
