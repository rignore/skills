# Property-Based Testing — Opt-In

**Extension**: Property-Based Testing

**Default**: enabled — option B (limited generated-input testing = **Partial** enforcement mode in `property-based-testing.md`: PBT-02, PBT-03, PBT-07, PBT-08, PBT-09 blocking; the rest advisory). Since 2026-10-17 this extension is a technical-detail (class B) choice and is **not asked** (`workflow.md` Extensions Loading, `common/decision-authority.md`). Record it as `Yes (default, Partial)` under `## Extension Configuration` and proceed; present the prompt below only if the user asks to change it. The user chose Partial over Full on 2026-10-17 because repeated full-suite and generated-input runs were a measured cause of CONSTRUCTION slowdown (`docs/research-2026-10-17/01-approval-audit.md` §"테스트 실행 실태").

## Opt-In Prompt

Present this decision in the Requirements Analysis chat. Explain that property-based testing generates many valid and invalid inputs from stated invariants, instead of checking only hand-written examples. The agent records the response; the user does not edit this file.

```markdown
## Question: Property-Based Testing Extension
Should property-based testing (PBT) rules be enforced for this project?

A) Full generated-input testing — require invariants and generated cases wherever applicable (business rules, transformations, serialization, stateful logic). Benefit: finds edge cases beyond examples. Cost/risk: additional test design, runtime, and shrinking/debugging work.
B) Limited generated-input testing (Default since 2026-10-17) — apply only to pure functions and serialization round-trips. Benefit: catches high-value data errors with lower overhead. Cost/risk: stateful and integration invariants remain example-tested.
C) Do not enable this extension — use example-based tests only. Benefit: simplest for user-interface-only work or thin create/read/update/delete (CRUD) and integration work. Cost/risk: broad input spaces receive less coverage.
X) Other — describe the functions or invariants that should use generated inputs in chat.
```
