function listOrNone(items) {
  if (items.length === 0) {
    return "- None detected";
  }

  return items.map((item) => `- ${item}`).join("\n");
}

export function createMigrationReport(inventory) {
  const portableAssets = [];
  const transformAssets = [];
  const archiveOnly = [];

  if (inventory.summary.bootstrapFileCount > 0) {
    portableAssets.push(
      `${inventory.summary.bootstrapFileCount} bootstrap file(s) can inform Claude agent prompts, skills, or project instructions`,
    );
  }

  if (inventory.summary.curatedMemoryCount > 0) {
    portableAssets.push(
      `${inventory.summary.curatedMemoryCount} curated memory file(s) can be translated into Claude agent or project memory`,
    );
  }

  if (inventory.summary.dailyMemoryLogCount > 0) {
    transformAssets.push(
      `${inventory.summary.dailyMemoryLogCount} daily memory log(s) should be summarized and archived before Claude import`,
    );
  }

  if (inventory.summary.sessionArtifactCount > 0) {
    archiveOnly.push(
      `${inventory.summary.sessionArtifactCount} session/history artifact(s) should be preserved as archives rather than injected into Claude internal stores`,
    );
  }

  if (inventory.summary.authArtifactCount > 0) {
    archiveOnly.push(
      `${inventory.summary.authArtifactCount} auth or credential artifact(s) require manual review and re-auth, not direct Claude state import`,
    );
  }

  if (inventory.summary.heartbeatFileCount > 0) {
    transformAssets.push(
      `${inventory.summary.heartbeatFileCount} heartbeat file(s) imply a runtime bridge will be needed for always-on behavior`,
    );
  }

  const recommendations = inventory.recommendations.map(
    (recommendation) => `${recommendation.code}: ${recommendation.message}`,
  );
  const warnings = inventory.warnings.map((warning) => `${warning.code}: ${warning.message}`);

  return `# Migration Report

## Summary

- Source root: \`${inventory.sourceRoot}\`
- Agents detected: ${inventory.summary.agentCount}
- Bootstrap files: ${inventory.summary.bootstrapFileCount}
- Curated memory files: ${inventory.summary.curatedMemoryCount}
- Daily memory logs: ${inventory.summary.dailyMemoryLogCount}
- Session artifacts: ${inventory.summary.sessionArtifactCount}
- Auth artifacts: ${inventory.summary.authArtifactCount}
- Heartbeat files: ${inventory.summary.heartbeatFileCount}

## Portable Assets

${listOrNone(portableAssets)}

## Needs Transformation

${listOrNone(transformAssets)}

## Archive Or Manual Action

${listOrNone(archiveOnly)}

## Recommendations

${listOrNone(recommendations)}

## Warnings

${listOrNone(warnings)}

## Agent Breakdown

${listOrNone(
  inventory.agents.map(
    (agent) =>
      `${agent.name}: ${agent.bootstrapFiles.length} bootstrap file(s), ${agent.curatedMemory.length} curated memory file(s), ${agent.dailyMemoryLogs.length} daily log(s), ${agent.sessionArtifacts.length} session artifact(s)`,
  ),
)}
`;
}
