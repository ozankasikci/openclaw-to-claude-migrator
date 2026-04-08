# OpenClaw to Claude Migrator

`openclaw-to-claude-migrator` is a generic migration utility for turning OpenClaw installations into Claude Code-ready bundles.

The current MVP is a read-only scanner:

- inventories an OpenClaw root
- detects agent workspaces, memory, sessions, credentials, and heartbeat files
- generates `inventory.json`
- generates a human-readable `migration-report.md`
- flags items that require archive-only handling or manual re-auth

## Why the MVP starts here

The scanner is the safest foundation for the full product:

- it never mutates the source OpenClaw install
- it works even when an install is partial or inconsistent
- it gives us the normalized input schema needed for later translation and runtime bridging

## Usage

```bash
node ./src/cli.js scan ~/.openclaw --out ./out/my-scan
```

Or through the package bin after install/link:

```bash
oc2claude scan ~/.openclaw --out ./out/my-scan
```

## Current output

```text
out/
  inventory.json
  migration-report.md
```

## MVP scope

Included:

- read-only filesystem scan
- OpenClaw workspace/agent/memory/session/auth detection
- migration recommendations and warnings

Not included yet:

- Claude file generation
- plugin generation
- runtime supervisor
- transcript import UI

