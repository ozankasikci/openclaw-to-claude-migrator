import path from "node:path";
import {
  AGENT_CONTAINER_DIRS,
  AUTH_DIR_NAMES,
  CURATED_MEMORY_FILES,
  DEFAULT_CONFIG_FILES,
  MEMORY_DIR_NAMES,
  SESSION_DIR_NAMES,
  WORKSPACE_BOOTSTRAP_FILES,
} from "./constants.js";
import { pathExists, relativeTo, safeReadDir, walkDirectory } from "./fs.js";

function isDailyMemoryLog(relativePath) {
  return /(^|\/)memory\/\d{4}-\d{2}-\d{2}\.md$/i.test(relativePath);
}

function uniqueSorted(items) {
  return [...new Set(items)].sort((left, right) => left.localeCompare(right));
}

function classifyRecommendationData(inventory) {
  const recommendations = [];
  const warnings = [];

  if (inventory.summary.bootstrapFileCount > 0) {
    recommendations.push({
      code: "bootstrap-to-claude",
      message:
        "Map OpenClaw bootstrap files into Claude authored surfaces such as CLAUDE.md, .claude/agents, skills, and rules.",
    });
  }

  if (inventory.summary.curatedMemoryCount > 0 || inventory.summary.dailyMemoryLogCount > 0) {
    recommendations.push({
      code: "memory-shaping",
      message:
        "Translate curated MEMORY files into Claude memory and summarize dated logs into archive plus condensed memory.",
    });
  }

  if (inventory.summary.heartbeatFileCount > 0) {
    recommendations.push({
      code: "runtime-bridge",
      message:
        "Heartbeat artifacts indicate OpenClaw-style always-on behavior. Plan a supervisor around long-running Claude sessions plus scheduled tasks or channels.",
    });
  }

  if (inventory.summary.sessionArtifactCount > 0) {
    warnings.push({
      code: "archive-sessions",
      message:
        "Session artifacts were detected. Keep them as archives or summaries instead of attempting direct writes into Claude internal history stores.",
    });
  }

  if (inventory.summary.authArtifactCount > 0) {
    warnings.push({
      code: "manual-auth",
      message:
        "Credential or auth artifacts were detected. Treat them as manual re-auth inputs and never force-import them into Claude internal auth state.",
    });
  }

  if (inventory.summary.agentCount === 0) {
    warnings.push({
      code: "no-agents-found",
      message:
        "No agent directories were detected. The source may be sparse, custom, or incomplete, so follow-up fixture coverage is recommended.",
    });
  }

  return { recommendations, warnings };
}

function summarizeInventory({ agents, workspaceFiles, configFiles, authArtifacts }) {
  const bootstrapFileCount =
    workspaceFiles.bootstrapFiles.length +
    agents.reduce((total, agent) => total + agent.bootstrapFiles.length, 0);
  const curatedMemoryCount =
    workspaceFiles.curatedMemory.length +
    agents.reduce((total, agent) => total + agent.curatedMemory.length, 0);
  const dailyMemoryLogCount =
    workspaceFiles.dailyMemoryLogs.length +
    agents.reduce((total, agent) => total + agent.dailyMemoryLogs.length, 0);
  const sessionArtifactCount = agents.reduce(
    (total, agent) => total + agent.sessionArtifacts.length,
    0,
  );
  const heartbeatFileCount =
    workspaceFiles.heartbeatFiles.length +
    agents.reduce((total, agent) => total + agent.heartbeatFiles.length, 0);

  return {
    agentCount: agents.length,
    configFileCount: configFiles.length,
    bootstrapFileCount,
    curatedMemoryCount,
    dailyMemoryLogCount,
    sessionArtifactCount,
    authArtifactCount: authArtifacts.length,
    heartbeatFileCount,
  };
}

function classifyPaths(rootPath, absolutePaths) {
  const bootstrapFiles = [];
  const curatedMemory = [];
  const dailyMemoryLogs = [];
  const heartbeatFiles = [];

  for (const absolutePath of absolutePaths) {
    const relativePath = relativeTo(rootPath, absolutePath);
    const fileName = path.basename(absolutePath);

    if (WORKSPACE_BOOTSTRAP_FILES.includes(fileName)) {
      bootstrapFiles.push(relativePath);
    }

    if (CURATED_MEMORY_FILES.includes(fileName)) {
      curatedMemory.push(relativePath);
    }

    if (fileName === "HEARTBEAT.md") {
      heartbeatFiles.push(relativePath);
    }

    if (isDailyMemoryLog(relativePath)) {
      dailyMemoryLogs.push(relativePath);
    }
  }

  return {
    bootstrapFiles: uniqueSorted(bootstrapFiles),
    curatedMemory: uniqueSorted(curatedMemory),
    dailyMemoryLogs: uniqueSorted(dailyMemoryLogs),
    heartbeatFiles: uniqueSorted(heartbeatFiles),
  };
}

async function scanAgentDirectory(rootPath, agentPath) {
  const allEntries = await walkDirectory(agentPath, 5);
  const filePaths = allEntries.filter((entry) => entry.kind === "file").map((entry) => entry.path);
  const classified = classifyPaths(rootPath, filePaths);

  const sessionArtifacts = uniqueSorted(
    filePaths
      .map((filePath) => relativeTo(rootPath, filePath))
      .filter((relativePath) => SESSION_DIR_NAMES.some((name) => relativePath.includes(`/${name}/`))),
  );

  return {
    name: path.basename(agentPath),
    root: relativeTo(rootPath, agentPath),
    bootstrapFiles: classified.bootstrapFiles,
    curatedMemory: classified.curatedMemory,
    dailyMemoryLogs: classified.dailyMemoryLogs,
    heartbeatFiles: classified.heartbeatFiles,
    sessionArtifacts,
  };
}

async function scanAgents(rootPath) {
  const agents = [];

  for (const dirName of AGENT_CONTAINER_DIRS) {
    const agentsRoot = path.join(rootPath, dirName);
    if (!(await pathExists(agentsRoot))) {
      continue;
    }

    const entries = await safeReadDir(agentsRoot);
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }

      agents.push(await scanAgentDirectory(rootPath, path.join(agentsRoot, entry.name)));
    }
  }

  return agents.sort((left, right) => left.name.localeCompare(right.name));
}

async function scanConfigFiles(rootPath) {
  const matches = [];

  for (const fileName of DEFAULT_CONFIG_FILES) {
    const fullPath = path.join(rootPath, fileName);
    if (await pathExists(fullPath)) {
      matches.push(relativeTo(rootPath, fullPath));
    }
  }

  return matches;
}

async function scanWorkspace(rootPath) {
  const workspaceRoot = path.join(rootPath, "workspace");
  if (!(await pathExists(workspaceRoot))) {
    return {
      root: null,
      bootstrapFiles: [],
      curatedMemory: [],
      dailyMemoryLogs: [],
      heartbeatFiles: [],
    };
  }

  const entries = await walkDirectory(workspaceRoot, 4);
  const filePaths = entries.filter((entry) => entry.kind === "file").map((entry) => entry.path);
  const classified = classifyPaths(rootPath, filePaths);

  return {
    root: relativeTo(rootPath, workspaceRoot),
    bootstrapFiles: classified.bootstrapFiles,
    curatedMemory: classified.curatedMemory,
    dailyMemoryLogs: classified.dailyMemoryLogs,
    heartbeatFiles: classified.heartbeatFiles,
  };
}

async function scanAuthArtifacts(rootPath) {
  const found = [];

  for (const dirName of AUTH_DIR_NAMES) {
    const authRoot = path.join(rootPath, dirName);
    if (!(await pathExists(authRoot))) {
      continue;
    }

    const entries = await walkDirectory(authRoot, 4);
    for (const entry of entries) {
      if (entry.kind === "file") {
        found.push(relativeTo(rootPath, entry.path));
      }
    }
  }

  return uniqueSorted(found);
}

async function scanMemoryRoots(rootPath) {
  const found = [];

  for (const dirName of MEMORY_DIR_NAMES) {
    const memoryRoot = path.join(rootPath, dirName);
    if (!(await pathExists(memoryRoot))) {
      continue;
    }

    const entries = await walkDirectory(memoryRoot, 4);
    for (const entry of entries) {
      if (entry.kind === "file") {
        found.push(entry.path);
      }
    }
  }

  return classifyPaths(rootPath, found);
}

export async function scanOpenClaw(rootPath) {
  const absoluteRoot = path.resolve(rootPath);
  if (!(await pathExists(absoluteRoot))) {
    throw new Error(`OpenClaw root does not exist: ${absoluteRoot}`);
  }

  const [configFiles, workspaceFiles, agents, authArtifacts, topLevelMemory] = await Promise.all([
    scanConfigFiles(absoluteRoot),
    scanWorkspace(absoluteRoot),
    scanAgents(absoluteRoot),
    scanAuthArtifacts(absoluteRoot),
    scanMemoryRoots(absoluteRoot),
  ]);

  const inventory = {
    generatedAt: new Date().toISOString(),
    sourceRoot: absoluteRoot,
    configFiles,
    workspace: workspaceFiles,
    topLevelMemory,
    authArtifacts,
    agents,
  };

  inventory.summary = summarizeInventory({
    agents,
    workspaceFiles: {
      bootstrapFiles: uniqueSorted([
        ...workspaceFiles.bootstrapFiles,
        ...topLevelMemory.bootstrapFiles,
      ]),
      curatedMemory: uniqueSorted([
        ...workspaceFiles.curatedMemory,
        ...topLevelMemory.curatedMemory,
      ]),
      dailyMemoryLogs: uniqueSorted([
        ...workspaceFiles.dailyMemoryLogs,
        ...topLevelMemory.dailyMemoryLogs,
      ]),
      heartbeatFiles: uniqueSorted([
        ...workspaceFiles.heartbeatFiles,
        ...topLevelMemory.heartbeatFiles,
      ]),
    },
    configFiles,
    authArtifacts,
  });

  const classified = classifyRecommendationData(inventory);
  inventory.recommendations = classified.recommendations;
  inventory.warnings = classified.warnings;

  return inventory;
}
