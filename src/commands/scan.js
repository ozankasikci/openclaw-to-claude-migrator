import fs from "node:fs/promises";
import path from "node:path";
import { ensureDir, writeJson } from "../lib/fs.js";
import { createMigrationReport } from "../lib/report.js";
import { scanOpenClaw } from "../lib/scan.js";

export async function runScanCommand({ sourceRoot, outDir }) {
  const inventory = await scanOpenClaw(sourceRoot);
  const absoluteOutDir = path.resolve(outDir);

  await ensureDir(absoluteOutDir);
  await writeJson(path.join(absoluteOutDir, "inventory.json"), inventory);
  await fs.writeFile(
    path.join(absoluteOutDir, "migration-report.md"),
    createMigrationReport(inventory),
    "utf8",
  );

  return {
    inventory,
    outDir: absoluteOutDir,
  };
}

