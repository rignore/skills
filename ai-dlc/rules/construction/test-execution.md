# Test Execution Tiers

Introduced 2026-10-17 (`docs/plans/autonomy-redesign-2026-10-17.md` §2-4). Applies to every test run in CONSTRUCTION: the autonomous unit loop, the TDD extension, the subagent code review, parallel-construction merges, Build and Test, and any project SPEC or goal file. Each suite runs once per tier event, not once per fix round.

## 1. Tier Table

| When | Scope (실행 범위) | How often |
|---|---|---|
| Every fix round, and each TDD red/green/refactor step | **targeted** — only the tests for the changed files (a single test first) | Once per round or step |
| Unit completion check (`doneWhen`) | **package** — the suite of the package(s) the unit changed | Once per unit completion attempt |
| Wave merge (W3) | **full** — the full regression suite | Once per wave |
| A change to a shared or core module | **full** — the full regression suite | Once for that change |

The tier names `targeted`, `package`, and `full` are the values of the `tier` field in `goal.json` `doneWhen` entries (`templates/goal.schema.json`).

## 2. Prohibitions

- **No re-run without a code change.** Do not run the same suite again when no file it covers has changed since its last run. A previous result for unchanged code stays valid.
- **Flaky tests.** If a test fails and the failure looks non-deterministic, re-run only that one failing test, once. Record the re-run and its result as a ruling in `rulings.md` (`common/decision-authority.md` §4). Do not re-run the whole suite to make a flaky failure disappear.
- **No "all tests pass" as a per-round condition.** A SPEC, goal file, or plan must name one of the tiers above for each completion criterion. "The full suite passes" is a valid criterion only for the W3 wave merge or a shared/core module change.
- **No weakening.** Deleting, skipping, or loosening a test to reach green is forbidden (it is listed in every `goal.json` `forbidden`).

## 3. Delegate Test Runs

- Run tests through a subagent (or a script) that returns only the failing test names and the failure lines, not the full output. This keeps the orchestrator's context small.
- Write long output to a file under the unit's `aidlc-docs/construction/{unit-name}/code/` directory (or the project's existing evidence directory) and reference its path.
- The command, exit code, counts (passed / failed / skipped), and elapsed time are what get recorded; raw logs are linked, not pasted.

## 4. Writing Completion Criteria

Every SPEC, goal file, and code generation plan that states a completion criterion must say which tier it uses. Examples:

- `{"cmd": "npm test -- path/to/changed.test.ts", "exit": 0, "tier": "targeted"}` — a fix-round check.
- `{"cmd": "npm run test:gateway", "exit": 0, "tier": "package"}` — a unit `doneWhen`.
- `{"cmd": "npm run test:all", "exit": 0, "tier": "full"}` — only in the wave-merge check or a shared-module change.
