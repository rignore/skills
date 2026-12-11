import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { compileAndroidRunbook } from "../compile-android-runbook.mjs";
import { ContractError, sha256Bytes, sha256Json } from "../web-provider-lib.mjs";

export function androidScenario(overrides = {}) {
  return {
    schema_version: "scenario-v1",
    id: "android-ready-state",
    title: "Android ready state appears",
    source_refs: [{ source_id: "ticket-spec", anchor_id: "save-status-ac" }],
    method: "native",
    preconditions: [],
    fixture: { kind: "seed", ref: "android-ready-v1", purpose: "baseline", destructive: false, environment: "isolated" },
    steps: [
      { id: "launch-app", action: "launch", description: "Launch the approved APK", mutation: "potential" },
      { id: "wait-ready", action: "wait_for", description: "Wait for the ready control", mutation: "none", arguments: { control_ref: "ready_control", state: "present" } },
    ],
    expected: [{ id: "ready-visible", description: "The ready control is present", source_refs: [{ source_id: "ticket-spec", anchor_id: "save-status-ac" }] }],
    oracle: { mode: "deterministic", rules: [{ id: "ready-present", kind: "deterministic", expectation_id: "ready-visible", evidence_kind: "locator_result", operator: "equals", actual_path: "/outcome", value: "matched" }] },
    severity: "high",
    spec_version: "spec-2026-08-01",
    review_status: "approved",
    target: { platform: "android", device: "emulator", artifact_type: "apk" },
    runner_provider: "native-android",
    mutation_policy: { mode: "require_approval", approval_scope: ["launch-app"], retry_policy: "never" },
    execution: { enabled: true },
    ...overrides,
  };
}

export function androidConfig(overrides = {}) {
  return {
    schema_version: "native-android-config-v1",
    provider: "native-android",
    provider_contract_version: "native-mcp-adapter-v1",
    implementation_version: "1.1.0",
    defaults_version: "native-android-defaults-v1",
    runbook_id: "android-ready-state-r1",
    locators: {
      ready_control: [
        { by: "id", value: "org.example.qa:id/ready" },
        { by: "accessibility_id", value: "qa-ready" },
      ],
    },
    timeouts_ms: { launch: 30_000, wait_for: 10_000 },
    hold_ms: 0,
    read_only_retry_policy: "safe",
    read_only_max_attempts: 1,
    evidence_collectors: { "ready-present": { kind: "locator_result", after_step_id: "wait-ready" } },
    ...overrides,
  };
}

function makeApproval(preflight, providerPlanHash = `sha256:${"9".repeat(64)}`) {
  return {
    id: "approval-android-1",
    record_sha256: sha256Json({ approval: "android-1" }),
    plan_sha256: preflight.integrity.plan_sha256,
    provider_plan_hash: providerPlanHash,
    runtime_binding_sha256: `sha256:${"8".repeat(64)}`,
    approved_step_ids: ["launch-app"],
    environment: "isolated",
    scope: "single_run",
    expires_at: null,
    approved_by_ref: "approver-directory-id",
  };
}

test("compiles first launch and wait_for with accessibility locator priority", () => {
  const preflight = compileAndroidRunbook({ scenario: androidScenario(), config: androidConfig(), allowUnapprovedPreflight: true });
  const runbook = compileAndroidRunbook({ scenario: androidScenario(), config: androidConfig(), approval: makeApproval(preflight) });
  assert.equal(preflight.runbook_state, "preflight");
  assert.equal(preflight.approval_ref, null);
  assert.equal(runbook.runbook_state, "executable");
  assert.equal(runbook.steps[0].action, "launch");
  assert.equal(runbook.steps[0].retry_policy, "never");
  assert.deepEqual(runbook.steps[1].provider_args.locator, { by: "accessibility_id", value: "qa-ready" });
  assert.equal(runbook.approval_ref.plan_sha256, runbook.integrity.plan_sha256);
  assert.equal(preflight.integrity.plan_sha256, runbook.integrity.plan_sha256);
  assert.notEqual(sha256Json(preflight), sha256Json(runbook));
});

test("falls back to resource id when accessibility id is unavailable", () => {
  const config = androidConfig({ locators: { ready_control: [{ by: "id", value: "org.example.qa:id/ready" }] } });
  const runbook = compileAndroidRunbook({ scenario: androidScenario(), config, allowUnapprovedPreflight: true });
  assert.equal(runbook.steps[1].provider_args.locator.by, "id");
});

test("omitting launch_activity preserves the legacy Android runbook bytes", (t) => {
  const sample = path.resolve(import.meta.dirname, "../../examples/p5/android");
  const directory = mkdtempSync(path.join(os.tmpdir(), "android-launch-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const output = path.join(directory, "runbook.json");
  const result = spawnSync(process.execPath, [
    path.resolve(import.meta.dirname, "../compile-android-runbook.mjs"),
    "--scenario", path.join(sample, "scenario.json"),
    "--config", path.join(sample, "android-config.json"),
    "--preflight", "--output", output,
  ], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  // Digest of the complete CLI output file from before launch_activity was added.
  assert.equal(sha256Bytes(readFileSync(output)), "sha256:ffc1b9da4e3b778cd33440489bc947a8d5ce7ce351105fd52c88f506567240a3");
});

test("Android interaction runbook bytes stay identical without new wait states or partial locators", (t) => {
  const sample = path.resolve(import.meta.dirname, "../../examples/p5/android-interaction");
  const directory = mkdtempSync(path.join(os.tmpdir(), "android-runbook-bytes-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const config = JSON.parse(readFileSync(path.join(sample, "android-config.json"), "utf8"));
  const configPath = path.join(directory, "config.json");
  const output = path.join(directory, "runbook.json");
  // SHA-256 of the complete pre-extension file, both with and without the optional launch activity.
  for (const [activity, digest] of [
    [undefined, "sha256:5f7278298c661df2e57320caa0568b501fb7262a9b4040c2cc48dd732feb5e8b"],
    [".MainActivity", "sha256:b0e79dbe4a2624016bb29a7a8f144807f43fdf2c1a03c28f6d451712b823f337"],
  ]) {
    writeFileSync(configPath, JSON.stringify({ ...config, launch_activity: activity }));
    const result = spawnSync(process.execPath, [
      path.resolve(import.meta.dirname, "../compile-android-runbook.mjs"),
      "--scenario", path.join(sample, "scenario.json"), "--config", configPath, "--preflight", "--output", output,
    ], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(sha256Bytes(readFileSync(output)), digest);
  }
});

test("freezes all six wait states and the selected locator in the approved plan hash", () => {
  const scenario = androidScenario();
  const config = androidConfig();
  const hashes = new Set();
  for (const state of ["present", "absent", "enabled", "disabled", "checked", "unchecked"]) {
    scenario.steps[1].arguments.state = state;
    const plan = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
    assert.deepEqual(plan.steps[1].provider_args, { locator: { by: "accessibility_id", value: "qa-ready" }, state, hold_ms: 0 });
    hashes.add(plan.integrity.plan_sha256);
  }
  assert.equal(hashes.size, 6);
  for (const invalid of ["visible", false]) {
    scenario.steps[1].arguments.state = invalid;
    assert.throws(() => compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true }), { code: "E_WAIT_STATE_UNSUPPORTED" });
  }
  delete scenario.steps[1].arguments.state;
  const defaultPlan = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
  assert.equal(defaultPlan.steps[1].provider_args.state, "present");
  scenario.steps[1].arguments.state = null;
  const legacyPlan = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
  assert.deepEqual(legacyPlan.steps[1].provider_args, defaultPlan.steps[1].provider_args);
});

test("freezes the partial locator kind, literal Korean value and presence state in the plan", () => {
  const scenario = androidScenario();
  const config = androidConfig();
  const hashes = new Set();
  for (const by of ["text_contains", "description_contains"]) {
    for (const value of ["홍길순", "신용관리"]) {
      const locator = { by, value };
      config.locators.ready_control = [locator];
      for (const state of ["present", "absent"]) {
        scenario.steps[1].arguments.state = state;
        const plan = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
        assert.deepEqual(plan.steps[1].provider_args, { locator, state, hold_ms: 0 });
        hashes.add(plan.integrity.plan_sha256);
      }
    }
  }
  assert.equal(hashes.size, 8);
});

test("rejects text_contains and description_contains for tap and fill", () => {
  for (const action of ["tap", "fill"]) {
    for (const by of ["text_contains", "description_contains"]) {
      const scenario = tapScenario();
      const config = androidConfig({ fixture_values: { synthetic_name: "홍길순" } });
      config.locators.name_fragment = [{ by, value: "홍길" }];
      scenario.steps.find((step) => step.action === action).arguments.control_ref = "name_fragment";
      assert.throws(() => compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true }), { code: "E_LOCATOR_ACTION_UNSUPPORTED" });
    }
  }
});

test("rejects enabled, disabled, checked and unchecked for partial locators", () => {
  const scenario = androidScenario();
  const config = androidConfig();
  for (const by of ["text_contains", "description_contains"]) {
    config.locators.ready_control = [{ by, value: "다음" }];
    for (const state of ["enabled", "disabled", "checked", "unchecked"]) {
      scenario.steps[1].arguments.state = state;
      assert.throws(() => compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true }), { code: "E_WAIT_STATE_UNSUPPORTED" });
    }
  }
});

test("rejects mixed and duplicate candidates for any partial locator key", () => {
  const scenario = androidScenario();
  const config = androidConfig();
  for (const by of ["text_contains", "description_contains"]) {
    for (const other of ["id", "accessibility_id", "text", "xpath", "class_name", "text_contains", "description_contains"]) {
      // Even an unreferenced key in the shared config must be unambiguous.
      config.locators.another_control = [{ by: other, value: "candidate" }, { by, value: "문구" }];
      assert.throws(() => compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true }), { code: "E_LOCATOR_AMBIGUOUS" });
    }
  }
});

test("freezes the launch activity in the step and rejects approval for a different activity", () => {
  const scenario = androidScenario();
  const hashes = new Set();
  for (const activity of [".MainActivity", "org.example.MainActivity", "._Debug.Inner$2", `.${"A".repeat(254)}`]) {
    const config = androidConfig({ launch_activity: activity });
    const preflight = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
    assert.deepEqual(preflight.steps[0].provider_args, { activity, hold_ms: 0 });
    hashes.add(preflight.integrity.plan_sha256);
    const approval = makeApproval(preflight);
    const approved = compileAndroidRunbook({ scenario, config, approval });
    assert.equal(approved.integrity.plan_sha256, preflight.integrity.plan_sha256);
    assert.throws(
      () => compileAndroidRunbook({ scenario, config: androidConfig({ launch_activity: ".OtherActivity" }), approval }),
      (error) => error.code === "E_APPROVAL_SCOPE_MISMATCH",
    );
  }
  assert.equal(hashes.size, 4);
});

test("rejects malformed launch_activity values in the project config", () => {
  const scenario = androidScenario();
  for (const activity of [null, 1, false, {}, "", "MainActivity", ".", "..Main", ".9Bad", ".a.$Bad", ".a..b", ".a.", "pkg/.Main", ".A-B", ".A B", ".화면", ".Main\n", `.${"A".repeat(255)}`]) {
    assert.throws(
      () => compileAndroidRunbook({ scenario, config: androidConfig({ launch_activity: activity }), allowUnapprovedPreflight: true }),
      (error) => error.code === "E_ANDROID_CONFIG_FIELD" && error.path === "$.launch_activity",
      JSON.stringify(activity),
    );
  }
});

test("requires provider-plan approval after frozen runbook preflight", () => {
  assert.throws(
    () => compileAndroidRunbook({ scenario: androidScenario(), config: androidConfig() }),
    (error) => error instanceof ContractError && error.code === "E_APPROVAL_REQUIRED" && /^sha256:/.test(error.details.plan_sha256),
  );
});

test("requires runtime binding hash in Android approval", () => {
  const preflight = compileAndroidRunbook({ scenario: androidScenario(), config: androidConfig(), allowUnapprovedPreflight: true });
  const approval = makeApproval(preflight);
  delete approval.runtime_binding_sha256;
  assert.throws(
    () => compileAndroidRunbook({ scenario: androidScenario(), config: androidConfig(), approval }),
    (error) => error instanceof ContractError && error.code === "E_APPROVAL_INVALID",
  );
});

test("rejects physical Android and AAB targets", () => {
  for (const target of [
    { platform: "android", device: "physical", artifact_type: "apk" },
    { platform: "android", device: "emulator", artifact_type: "aab" },
  ]) {
    assert.throws(() => compileAndroidRunbook({ scenario: androidScenario({ target }), config: androidConfig(), allowUnapprovedPreflight: true }), (error) => error.code === "E_ANDROID_TARGET_UNSUPPORTED");
  }
});

test("rejects actions outside the Android mapping table", () => {
  const input = androidScenario({ steps: [...androidScenario().steps, { id: "shot", action: "screenshot", description: "Capture", mutation: "none" }] });
  assert.throws(() => compileAndroidRunbook({ scenario: input, config: androidConfig(), allowUnapprovedPreflight: true }), (error) => error.code === "E_ANDROID_ACTION_UNSUPPORTED");
});

function tapScenario(tapMutation = "potential") {
  const base = androidScenario();
  return androidScenario({
    steps: [
      base.steps[0],
      { id: "tap-ready", action: "tap", description: "Tap ready", mutation: tapMutation, arguments: { control_ref: "ready_control" } },
      { id: "fill-name", action: "fill", description: "Enter name", mutation: "potential", arguments: { control_ref: "ready_control", fixture_value_ref: "synthetic_name" } },
      { id: "press-enter", action: "press_key", description: "Enter", mutation: "potential", arguments: { key: "ENTER" } },
      { id: "scroll", action: "swipe", description: "Scroll", mutation: "none", arguments: { direction: "down" } },
      { id: "settle", action: "pause", description: "Settle", mutation: "none", arguments: { milliseconds: 200 } },
      { id: "go-back", action: "back", description: "Back", mutation: "potential" },
      { id: "open-shade", action: "open_notifications", description: "Open the notification shade", mutation: "potential" },
      base.steps[1],
    ],
    mutation_policy: { mode: "require_approval", approval_scope: tapMutation === "none" ? ["launch-app", "fill-name", "press-enter", "go-back", "open-shade"] : ["launch-app", "tap-ready", "fill-name", "press-enter", "go-back", "open-shade"], retry_policy: "never" },
  });
}

test("compiles interaction actions with literal provider args and no retries on mutations", () => {
  const config = androidConfig({ fixture_values: { synthetic_name: "Hong Gildong" } });
  const runbook = compileAndroidRunbook({ scenario: tapScenario(), config, allowUnapprovedPreflight: true });
  const byId = Object.fromEntries(runbook.steps.map((step) => [step.id, step]));
  assert.deepEqual(byId["tap-ready"].provider_args, { locator: { by: "accessibility_id", value: "qa-ready" }, hold_ms: 0 });
  assert.deepEqual(byId["fill-name"].provider_args, { locator: { by: "accessibility_id", value: "qa-ready" }, value: "Hong Gildong", hold_ms: 0 });
  assert.deepEqual(byId["press-enter"].provider_args, { key: "ENTER", hold_ms: 0 });
  assert.deepEqual(byId.scroll.provider_args, { direction: "down", percent: 0.7, hold_ms: 0 });
  assert.deepEqual(byId.settle.provider_args, { milliseconds: 200, hold_ms: 0 });
  assert.deepEqual(byId["go-back"].provider_args, { hold_ms: 0 });
  assert.deepEqual(byId["open-shade"].provider_args, { hold_ms: 0 });
  for (const id of ["tap-ready", "fill-name", "press-enter", "go-back", "open-shade"]) {
    assert.equal(byId[id].retry_policy, "never");
    assert.equal(byId[id].max_attempts, 1);
  }
});

test("rejects mutation-capable actions labeled read-only", () => {
  assert.throws(
    () => compileAndroidRunbook({ scenario: tapScenario("none"), config: androidConfig({ fixture_values: { synthetic_name: "x" } }), allowUnapprovedPreflight: true }),
    (error) => error.code === "E_MUTATION_CLASSIFICATION_REQUIRED",
  );
});

test("rejects fill without a configured fixture value", () => {
  assert.throws(
    () => compileAndroidRunbook({ scenario: tapScenario(), config: androidConfig(), allowUnapprovedPreflight: true }),
    (error) => error.code === "E_FIXTURE_VALUE_UNRESOLVED",
  );
});

test("rejects unsupported keys, swipe directions, and pause lengths", () => {
  const cases = [
    [{ id: "k", action: "press_key", description: "k", mutation: "potential", arguments: { key: "VOLUME_UP" } }, "E_NATIVE_KEY_UNSUPPORTED"],
    [{ id: "k", action: "swipe", description: "k", mutation: "none", arguments: { direction: "diagonal" } }, "E_SWIPE_DIRECTION_UNSUPPORTED"],
    [{ id: "k", action: "swipe", description: "k", mutation: "none", arguments: { direction: "up", percent: 2 } }, "E_SWIPE_PERCENT_INVALID"],
    [{ id: "k", action: "pause", description: "k", mutation: "none", arguments: { milliseconds: 60_000 } }, "E_PAUSE_INVALID"],
  ];
  for (const [step, code] of cases) {
    const base = androidScenario();
    const scope = step.mutation === "none" ? ["launch-app"] : ["launch-app", "k"];
    const scenario = androidScenario({ steps: [base.steps[0], step, base.steps[1]], mutation_policy: { mode: "require_approval", approval_scope: scope, retry_policy: "never" } });
    assert.throws(() => compileAndroidRunbook({ scenario, config: androidConfig(), allowUnapprovedPreflight: true }), (error) => error.code === code, code);
  }
});

test("requires at least one wait_for to observe the final state", () => {
  const base = androidScenario();
  const scenario = androidScenario({
    steps: [base.steps[0], { id: "tap-ready", action: "tap", description: "Tap", mutation: "potential", arguments: { control_ref: "ready_control" } }],
    mutation_policy: { mode: "require_approval", approval_scope: ["launch-app", "tap-ready"], retry_policy: "never" },
    oracle: { mode: "deterministic", rules: [{ id: "ready-present", kind: "deterministic", expectation_id: "ready-visible", evidence_kind: "structured_log", operator: "equals", actual_path: "/state", value: "passed" }] },
  });
  const config = androidConfig({ evidence_collectors: { "ready-present": { kind: "structured_log", after_step_id: "tap-ready" } } });
  assert.throws(() => compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true }), (error) => error.code === "E_ANDROID_MVP_STEPS_INVALID");
});

test("uses text locator only when accessibility id and resource id are absent", () => {
  const config = androidConfig({ locators: { ready_control: [{ by: "text", value: "Ready" }, { by: "xpath", value: "//x" }] } });
  const runbook = compileAndroidRunbook({ scenario: androidScenario(), config, allowUnapprovedPreflight: true });
  assert.deepEqual(runbook.steps[1].provider_args.locator, { by: "text", value: "Ready" });
  const xpathOnly = androidConfig({ locators: { ready_control: [{ by: "xpath", value: "//x" }] } });
  assert.throws(() => compileAndroidRunbook({ scenario: androidScenario(), config: xpathOnly, allowUnapprovedPreflight: true }), (error) => error.code === "E_LOCATOR_TYPE_UNSUPPORTED");
});

test("interaction runbook passes Python runbook-v1 validation", () => {
  const scenario = tapScenario();
  const config = androidConfig({ fixture_values: { synthetic_name: "Hong Gildong" } });
  const preflight = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
  const runbook = compileAndroidRunbook({ scenario, config, approval: { ...makeApproval(preflight), approved_step_ids: scenario.mutation_policy.approval_scope } });
  const bundle = {
    schema_version: "spec-bundle-v1", bundle_id: "sample-bundle", spec_version: "spec-2026-08-01",
    sources: [{ id: "ticket-spec", kind: "acceptance_criteria", title: "Save behavior", version: "1", content_hash: "sha256:4e8d7f41a2abf3d2484f39c4e9c8c650bb4f4758609cd21ee44addf2099ee179", anchors: [{ id: "save-status-ac", kind: "acceptance_criterion", title: "Saved state", statement: "A successful save exposes the saved state.", status: "approved" }] }],
  };
  const directory = mkdtempSync(path.join(os.tmpdir(), "android-runbook-interaction-"));
  const paths = { bundle: path.join(directory, "bundle.json"), scenario: path.join(directory, "scenario.json"), runbook: path.join(directory, "runbook.json") };
  writeFileSync(paths.bundle, JSON.stringify(bundle)); writeFileSync(paths.scenario, JSON.stringify(scenario)); writeFileSync(paths.runbook, JSON.stringify(runbook));
  const validator = path.resolve(import.meta.dirname, "../validate-contracts.py");
  const result = spawnSync("python3", [validator, "--bundle", paths.bundle, "--scenario", paths.scenario, paths.runbook], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("approved compiled runbook passes Python runbook-v1 validation", () => {
  const scenario = androidScenario();
  const bundle = {
    schema_version: "spec-bundle-v1", bundle_id: "sample-bundle", spec_version: "spec-2026-08-01",
    sources: [{ id: "ticket-spec", kind: "acceptance_criteria", title: "Save behavior", version: "1", content_hash: "sha256:4e8d7f41a2abf3d2484f39c4e9c8c650bb4f4758609cd21ee44addf2099ee179", anchors: [{ id: "save-status-ac", kind: "acceptance_criterion", title: "Saved state", statement: "A successful save exposes the saved state.", status: "approved" }] }],
  };
  const directory = mkdtempSync(path.join(os.tmpdir(), "android-runbook-"));
  const paths = { bundle: path.join(directory, "bundle.json"), scenario: path.join(directory, "scenario.json"), runbook: path.join(directory, "runbook.json") };
  writeFileSync(paths.bundle, JSON.stringify(bundle));
  writeFileSync(paths.scenario, JSON.stringify(scenario));
  const validator = path.resolve(import.meta.dirname, "../validate-contracts.py");
  for (const config of [androidConfig(), androidConfig({ launch_activity: ".ui.Main$Nested" })]) {
    const preflight = compileAndroidRunbook({ scenario, config, allowUnapprovedPreflight: true });
    const runbook = compileAndroidRunbook({ scenario, config, approval: makeApproval(preflight) });
    writeFileSync(paths.runbook, JSON.stringify(runbook));
    const result = spawnSync("python3", [validator, "--bundle", paths.bundle, "--scenario", paths.scenario, paths.runbook], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || result.stdout);
  }
});

test("preflight compiled runbook passes Python runbook-v1 validation without approval", () => {
  const scenario = androidScenario();
  const runbook = compileAndroidRunbook({ scenario, config: androidConfig(), allowUnapprovedPreflight: true });
  const bundle = {
    schema_version: "spec-bundle-v1", bundle_id: "sample-bundle", spec_version: "spec-2026-08-01",
    sources: [{ id: "ticket-spec", kind: "acceptance_criteria", title: "Save behavior", version: "1", content_hash: "sha256:4e8d7f41a2abf3d2484f39c4e9c8c650bb4f4758609cd21ee44addf2099ee179", anchors: [{ id: "save-status-ac", kind: "acceptance_criterion", title: "Saved state", statement: "A successful save exposes the saved state.", status: "approved" }] }],
  };
  const directory = mkdtempSync(path.join(os.tmpdir(), "android-runbook-preflight-"));
  const paths = { bundle: path.join(directory, "bundle.json"), scenario: path.join(directory, "scenario.json"), runbook: path.join(directory, "runbook.json") };
  writeFileSync(paths.bundle, JSON.stringify(bundle)); writeFileSync(paths.scenario, JSON.stringify(scenario)); writeFileSync(paths.runbook, JSON.stringify(runbook));
  const validator = path.resolve(import.meta.dirname, "../validate-contracts.py");
  const result = spawnSync("python3", [validator, "--bundle", paths.bundle, "--scenario", paths.scenario, paths.runbook], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
