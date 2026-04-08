import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { scanOpenClaw } from "../src/lib/scan.js";

test("scanOpenClaw inventories bootstrap files, memory, sessions, and auth artifacts", async () => {
  const fixtureRoot = path.resolve("test/fixtures/minimal-openclaw");
  const inventory = await scanOpenClaw(fixtureRoot);

  assert.equal(inventory.summary.agentCount, 1);
  assert.equal(inventory.summary.configFileCount, 1);
  assert.equal(inventory.summary.curatedMemoryCount, 2);
  assert.equal(inventory.summary.dailyMemoryLogCount, 2);
  assert.equal(inventory.summary.sessionArtifactCount, 1);
  assert.equal(inventory.summary.authArtifactCount, 1);
  assert.equal(inventory.summary.heartbeatFileCount, 1);

  assert.deepEqual(inventory.configFiles, ["openclaw.json"]);
  assert.equal(inventory.agents[0].name, "demo-agent");
  assert.ok(
    inventory.recommendations.some(
      (recommendation) => recommendation.code === "runtime-bridge",
    ),
  );
  assert.ok(
    inventory.warnings.some((warning) => warning.code === "manual-auth"),
  );
});
