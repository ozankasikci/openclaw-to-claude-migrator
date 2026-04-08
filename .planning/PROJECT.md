# OpenClaw to Claude Migrator

## What This Is

OpenClaw to Claude Migrator is a generic developer tool that helps people leave OpenClaw and continue their workflow on Claude Code with as much continuity as Claude's supported surfaces allow. It inventories OpenClaw agents, memory, sessions, auth-related artifacts, hooks, and workspace conventions, then turns that into migration-ready outputs for Claude plus archive material for anything that should not be forced into Claude internals.

## Core Value

A user can safely understand what is portable from OpenClaw to Claude, what needs transformation, and what requires a runtime bridge or manual re-auth before they trust the migration.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Provide a read-only scanner that inventories OpenClaw layouts without mutating source state.
- [ ] Produce a normalized inventory and migration report that highlights portable assets, lossy areas, and blockers.
- [ ] Detect OpenClaw agent workspace bootstrap files, curated memory, daily memory logs, sessions, credentials, and heartbeat artifacts.
- [ ] Keep the product generic so it can be used by any OpenClaw user, not just one local machine.
- [ ] Plan for later Claude translation and always-on runtime supervision.

### Out of Scope

- Directly injecting undocumented auth, transcript, or cache state into Claude Code — unsupported and risky.
- Claiming perfect 1:1 parity with OpenClaw's integrated gateway/daemon model — Claude needs a runtime bridge for that.
- Writing the full translator and supervisor in the MVP — scanner first keeps the scope shippable.

## Context

The migration matters now because OpenClaw's current Anthropic guidance changed in early April 2026, making the Claude-login path through OpenClaw a less viable default for subscription-backed use. Claude Code now exposes the primitives we need for an alternative workflow: custom subagents, memory, hooks, plugins, Remote Control, channels, scheduled tasks, and agent teams. The repo started empty, so the MVP needs to establish both the planning scaffolding and the first useful command.

## Constraints

- **Compatibility**: Target Claude's documented authored surfaces only — avoid undocumented internal-state writes.
- **Safety**: Scanner must be read-only against the OpenClaw source root.
- **Portability**: Tool should work across different OpenClaw layouts and partial installs.
- **Runtime parity**: Always-on and remote-control parity will require a later supervisor layer rather than pure file conversion.
- **Implementation**: Start with low-dependency Node tooling so the MVP is easy to run.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Build the MVP as a scanner first | Inventory is the prerequisite for every later conversion step | — Pending |
| Treat sessions and auth as archive/manual flows, not direct Claude state imports | Claude does not document a safe raw-state import path | — Pending |
| Design the product for generic OpenClaw installs | The local `~/.openclaw` on this machine is too sparse to drive a one-off migration | — Pending |
| Plan a runtime bridge for heartbeat and always-on agents | Claude overlaps OpenClaw, but does not collapse those features into one built-in daemon | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `$gsd-transition`):
1. Requirements invalidated? -> Move to Out of Scope with reason
2. Requirements validated? -> Move to Validated with phase reference
3. New requirements emerged? -> Add to Active
4. Decisions to log? -> Add to Key Decisions
5. "What This Is" still accurate? -> Update if drifted

**After each milestone** (via `$gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check -> still the right priority?
3. Audit Out of Scope -> reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-08 after initialization*

