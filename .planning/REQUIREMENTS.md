# Requirements: OpenClaw to Claude Migrator

**Defined:** 2026-04-08
**Core Value:** A user can safely understand what is portable from OpenClaw to Claude, what needs transformation, and what requires a runtime bridge or manual re-auth before they trust the migration.

## v1 Requirements

### Inventory

- [ ] **INV-01**: User can scan an OpenClaw root directory without modifying any source files.
- [ ] **INV-02**: User receives a normalized inventory JSON describing discovered config files, workspaces, agents, memory artifacts, sessions, credentials, and heartbeat-related files.
- [ ] **INV-03**: Scanner handles partial or inconsistent OpenClaw layouts without crashing.

### Agent Detection

- [ ] **AGT-01**: User can detect agent workspace bootstrap files such as `AGENTS.md`, `SOUL.md`, `IDENTITY.md`, `USER.md`, `TOOLS.md`, `HEARTBEAT.md`, `BOOT.md`, and `BOOTSTRAP.md`.
- [ ] **AGT-02**: User can see per-agent memory, session, and file counts when agent directories exist.

### Memory and Sessions

- [ ] **MEM-01**: User can distinguish curated memory files from dated daily memory logs.
- [ ] **MEM-02**: User receives warnings when sessions or transcripts should be archived instead of force-imported into Claude internals.
- [ ] **MEM-03**: User receives warnings when credential/auth artifacts require manual re-auth instead of direct migration.

### Reporting

- [ ] **RPT-01**: User receives a human-readable migration report summarizing what can migrate directly, what needs transformation, and what should be archive-only.
- [ ] **RPT-02**: Migration report calls out runtime gaps such as heartbeat and always-on agent supervision.

## v2 Requirements

### Translation

- **XLT-01**: User can generate Claude-compatible `CLAUDE.md`, `.claude/agents`, `.claude/skills`, and `.claude/settings.json` outputs from a scan.
- **XLT-02**: User can generate a reusable Claude plugin bundle from translated assets.

### Runtime

- **RUN-01**: User can generate runtime supervisor templates for long-running Claude agent sessions.
- **RUN-02**: User can bootstrap Remote Control, channels, and scheduled tasks from migration metadata.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Direct import into Claude internal transcript/history stores | Unsupported and brittle |
| Automatic reuse of OpenClaw auth tokens inside Claude | Unsafe without a documented Claude import path |
| Full always-on supervisor in MVP | Better deferred until the inventory and translation layers are stable |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| INV-01 | Phase 1 | In Progress |
| INV-02 | Phase 1 | In Progress |
| INV-03 | Phase 1 | In Progress |
| AGT-01 | Phase 1 | In Progress |
| AGT-02 | Phase 1 | In Progress |
| MEM-01 | Phase 1 | In Progress |
| MEM-02 | Phase 1 | In Progress |
| MEM-03 | Phase 1 | In Progress |
| RPT-01 | Phase 1 | In Progress |
| RPT-02 | Phase 1 | In Progress |
| XLT-01 | Phase 2 | Pending |
| XLT-02 | Phase 3 | Pending |
| RUN-01 | Phase 4 | Pending |
| RUN-02 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 10 total
- Mapped to phases: 10
- Unmapped: 0

---
*Requirements defined: 2026-04-08*
*Last updated: 2026-04-08 after initial definition*

