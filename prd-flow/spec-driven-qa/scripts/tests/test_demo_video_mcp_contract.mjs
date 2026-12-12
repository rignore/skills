import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { StdioMcpClient } from "../mcp-stdio-client.mjs";

const executablePath = process.env.SPEC_DRIVEN_QA_DEMO_VIDEO_MCP;
const schemaPath = process.env.SPEC_DRIVEN_QA_DEMO_VIDEO_MCP_SCHEMA;

function assertLaunchActivityContract(schema) {
  const action = schema.$defs.action;
  assert.ok(action.properties.type.enum.includes("launch"));
  assert.ok(!action.required.includes("activity"));
  const activity = action.properties.activity;
  assert.equal(activity.type, "string");
  assert.equal(activity.maxLength, 255);
  const pattern = new RegExp(activity.pattern);
  for (const value of [".MainActivity", "org.example.MainActivity", ".ui._Main$Nested"]) {
    assert.match(value, pattern);
  }
  for (const value of ["", "MainActivity", ".9Bad", ".a..b", "org.example/.Main", ".Main\n"]) {
    assert.doesNotMatch(value, pattern);
  }
}

function assertWaitForContract(schema) {
  for (const state of ["present", "absent", "enabled", "disabled", "checked", "unchecked"]) {
    assert.ok(schema.$defs.action.properties.state.enum.includes(state), `missing wait_for state ${state}`);
  }
  for (const kind of ["text_contains", "description_contains"]) {
    assert.ok(schema.$defs.target.properties.by.enum.includes(kind), `missing locator ${kind}`);
  }
}

test("offline Demo Video MCP schema accepts the optional launch activity", { skip: !schemaPath }, async () => {
  assertLaunchActivityContract(JSON.parse(await readFile(schemaPath, "utf8")));
});

test("offline Demo Video MCP schema exposes Android wait states and substring locators", { skip: !schemaPath }, async () => {
  assertWaitForContract(JSON.parse(await readFile(schemaPath, "utf8")));
});

test("current Demo Video MCP exposes the required Android contract", { skip: !executablePath }, async () => {
  const client = new StdioMcpClient({ executablePath, arguments: [], workingDirectory: path.dirname(path.dirname(executablePath)), timeoutMs: 10_000 });
  try {
    await client.start();
    const initialized = await client.initialize("2025-06-18");
    assert.equal(initialized.serverInfo.name, "demo-video-mcp");
    assert.equal(typeof initialized.serverInfo.version, "string");
    const listed = await client.listTools();
    const names = new Set(listed.tools.map((tool) => tool.name));
    for (const name of [
      "get_native_video_scenario_schema", "register_native_app", "get_native_runtime_status",
      "inspect_native_app", "create_native_video_job", "preflight_video_job",
      "approve_video_job", "start_video_job", "get_video_job",
    ]) assert.equal(names.has(name), true, `missing ${name}`);
    const nativeSchema = await client.callTool("get_native_video_scenario_schema", {});
    assert.equal(nativeSchema.schema.type, "object");
    assert.equal(nativeSchema.schema.properties.platform.const, "android");
    assertLaunchActivityContract(nativeSchema.schema);
    assertWaitForContract(nativeSchema.schema);
  } finally {
    await client.close();
  }
});
