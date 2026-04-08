#!/usr/bin/env node

import path from "node:path";
import { runScanCommand } from "./commands/scan.js";

function printUsage() {
  console.log(`Usage:
  oc2claude scan <openclaw-root> [--out <dir>]
`);
}

function parseArgs(argv) {
  const args = [...argv];
  const command = args.shift();

  if (!command) {
    return { command: null };
  }

  if (command !== "scan") {
    return { command, error: `Unknown command: ${command}` };
  }

  const sourceRoot = args.shift();
  if (!sourceRoot) {
    return { command, error: "Missing <openclaw-root>" };
  }

  let outDir = path.join(process.cwd(), "out", "scan");
  while (args.length > 0) {
    const token = args.shift();
    if (token === "--out") {
      outDir = args.shift();
      continue;
    }

    return { command, error: `Unknown flag: ${token}` };
  }

  return { command, sourceRoot, outDir };
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (!parsed.command || parsed.error) {
    if (parsed.error) {
      console.error(parsed.error);
    }
    printUsage();
    process.exitCode = parsed.error ? 1 : 0;
    return;
  }

  if (parsed.command === "scan") {
    const result = await runScanCommand({
      sourceRoot: parsed.sourceRoot,
      outDir: parsed.outDir,
    });

    console.log(`Scan complete.
Source: ${result.inventory.sourceRoot}
Output: ${result.outDir}
Agents: ${result.inventory.summary.agentCount}
Warnings: ${result.inventory.warnings.length}`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

