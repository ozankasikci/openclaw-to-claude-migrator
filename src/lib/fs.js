import fs from "node:fs/promises";
import path from "node:path";

export async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

export async function safeReadDir(targetPath) {
  try {
    return await fs.readdir(targetPath, { withFileTypes: true });
  } catch {
    return [];
  }
}

export async function walkDirectory(rootPath, maxDepth = 5, currentDepth = 0) {
  const results = [];
  const entries = await safeReadDir(rootPath);

  for (const entry of entries) {
    const fullPath = path.join(rootPath, entry.name);
    results.push({
      name: entry.name,
      path: fullPath,
      kind: entry.isDirectory() ? "directory" : "file",
    });

    if (entry.isDirectory() && currentDepth < maxDepth) {
      const nested = await walkDirectory(fullPath, maxDepth, currentDepth + 1);
      results.push(...nested);
    }
  }

  return results;
}

export function relativeTo(rootPath, targetPath) {
  const relativePath = path.relative(rootPath, targetPath);
  return relativePath === "" ? "." : relativePath;
}

export async function ensureDir(targetPath) {
  await fs.mkdir(targetPath, { recursive: true });
}

export async function writeJson(targetPath, data) {
  await fs.writeFile(targetPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

