# Roadmap: OpenClaw to Claude Migrator

## Overview

OpenClaw to Claude Migrator will start with a read-only discovery layer, then add Claude-compatible translation, then memory/archive shaping, and finally the runtime bridge needed for always-on and remotely controllable Claude agents. The roadmap prioritizes safety and clarity before attempting parity with OpenClaw's more integrated daemon workflow.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions if needed later

- [ ] **Phase 1: Scanner MVP** - Inventory OpenClaw installs and produce a migration report
- [ ] **Phase 2: Claude Translation Bundle** - Convert scan output into Claude project/user assets
- [ ] **Phase 3: Archive and Memory Shaping** - Preserve sessions and daily memory while condensing curated Claude memory
- [ ] **Phase 4: Runtime Bridge** - Generate long-running supervisor scaffolding for always-on Claude agents

## Phase Details

### Phase 1: Scanner MVP
**Goal**: Deliver a read-only command that inventories an OpenClaw install and explains the migration path in a report users can trust.
**Depends on**: Nothing (first phase)
**Requirements**: INV-01, INV-02, INV-03, AGT-01, AGT-02, MEM-01, MEM-02, MEM-03, RPT-01, RPT-02
**Success Criteria** (what must be TRUE):
  1. Scanner can process a representative OpenClaw-style fixture without mutating it.
  2. Inventory output clearly separates portable assets from archive-only or manual-action areas.
  3. Human-readable report explains Claude migration implications, including heartbeat/runtime gaps.
**Plans**: 3 plans

Plans:
- [ ] 01-01: Define the scan schema and detect core OpenClaw roots, configs, and workspace artifacts
- [ ] 01-02: Detect agent bootstrap files, memory variants, sessions, and credential-like artifacts
- [ ] 01-03: Generate inventory JSON, migration markdown report, and fixture-based verification

### Phase 2: Claude Translation Bundle
**Goal**: Convert scanner output into Claude-compatible authored surfaces without touching undocumented Claude internals.
**Depends on**: Phase 1
**Requirements**: XLT-01
**Success Criteria** (what must be TRUE):
  1. Tool can generate `CLAUDE.md`, `.claude/agents`, `.claude/skills`, and `.claude/settings.json` candidates from scan data.
  2. Translation report explicitly marks any lossy mappings.
**Plans**: 3 plans

Plans:
- [ ] 02-01: Map workspace bootstrap files into Claude instruction surfaces
- [ ] 02-02: Translate hooks, skills, and MCP/tool metadata
- [ ] 02-03: Validate generated Claude outputs against documented surfaces

### Phase 3: Archive and Memory Shaping
**Goal**: Preserve migration history safely while condensing the subset that belongs in Claude memory.
**Depends on**: Phase 2
**Requirements**: XLT-02
**Success Criteria** (what must be TRUE):
  1. Curated memory is separated from daily logs and session archives.
  2. Tool can package reusable outputs for broader distribution.
**Plans**: 3 plans

Plans:
- [ ] 03-01: Build memory summarization and archive layout
- [ ] 03-02: Add plugin bundle generation for reusable migration assets
- [ ] 03-03: Verify archive fidelity and migration warnings

### Phase 4: Runtime Bridge
**Goal**: Generate the missing runtime scaffolding needed to emulate OpenClaw's always-on and remote-driven behavior on top of Claude Code.
**Depends on**: Phase 3
**Requirements**: RUN-01, RUN-02
**Success Criteria** (what must be TRUE):
  1. Tool can generate service/supervisor templates for long-lived Claude sessions.
  2. Output includes setup guidance for Remote Control, channels, and scheduled checks.
  3. Runtime report explains what parity is achieved and what remains manual.
**Plans**: 3 plans

Plans:
- [ ] 04-01: Define runtime bundle schema and health-check model
- [ ] 04-02: Generate launchd/systemd/tmux/docker templates
- [ ] 04-03: Add Claude Remote Control and channel bootstrap documentation

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Scanner MVP | 0/3 | In Progress | - |
| 2. Claude Translation Bundle | 0/3 | Not started | - |
| 3. Archive and Memory Shaping | 0/3 | Not started | - |
| 4. Runtime Bridge | 0/3 | Not started | - |

