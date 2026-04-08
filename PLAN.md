# Plan

## Goal

Build a generic migration tool that converts OpenClaw agent setups into Claude Code-compatible packages and adds the missing runtime layer needed for remote control and always-on agents.

## Product definition

The tool should produce four outputs:

1. a migration inventory
2. translated Claude-compatible config and memory
3. an optional distributable Claude plugin
4. a runtime supervisor package for always-on operation

## Non-goals

- writing directly into undocumented Claude internal transcript/auth/cache files
- claiming perfect 1:1 OpenClaw parity
- relying on one user's machine layout

## Proposed CLI surface

```text
oc2claude scan <openclaw-root>
oc2claude plan <scan.json>
oc2claude convert <scan.json> --out <dir> --mode project|user|plugin
oc2claude runtime init <bundle-dir> --out <dir>
oc2claude verify <bundle-dir>
```

## Output layout

```text
out/
  report/
    inventory.json
    migration-report.md
    warnings.json
  claude-project/
    CLAUDE.md
    .claude/
      settings.json
      agents/
      skills/
      commands/
      agent-memory/
      rules/
      hooks/
      .mcp.json
  plugin/
    .claude-plugin/plugin.json
    agents/
    skills/
    hooks/
    .mcp.json
    settings.json
  archive/
    sessions/
    memory/
    auth/
  runtime/
    launchd/
    systemd/
    docker/
    tmux/
```

## Architecture

### Layer 1: Scanner

Read-only discovery of:

- `~/.openclaw/openclaw.json`
- `~/.openclaw/agents/*`
- workspaces
- auth profiles
- sessions
- skills
- hooks
- heartbeat/cron/channels config

Output:

- normalized JSON inventory
- unsupported-feature warnings
- migration recommendations

### Layer 2: Translator

Convert OpenClaw concepts into stable Claude surfaces:

- workspace instructions -> `CLAUDE.md`, rules, agent prompts
- skills -> `.claude/skills/` or plugin skills
- hooks -> settings/plugin hooks
- curated memory -> `.claude/agent-memory/`
- MCP/tooling -> `.mcp.json`, agent `mcpServers`, plugin config

### Layer 3: Archive importer

Preserve what should not be force-imported:

- transcripts
- daily memory logs
- auth metadata

Store them as:

- markdown summaries
- JSON archives
- searchable indexes

### Layer 4: Runtime bridge

Provide the OpenClaw-like "always-on" behavior Claude does not bundle as one feature:

- long-running `claude` processes
- optional per-agent daemon mode
- Remote Control enabled sessions
- channels-enabled sessions
- scheduled heartbeat/check tasks
- auto-restart and health checks

## Recommended target model

### Agent packaging

Use both:

- project `.claude/agents/` for repo-specific agents
- plugin packaging for reusable public distribution

Reason:

- project files are easiest for teams to inspect and edit
- plugins are best for cross-project/community reuse

### Memory strategy

- map OpenClaw `MEMORY.md` to Claude `agent-memory/<agent>/MEMORY.md`
- condense daily `memory/YYYY-MM-DD.md` logs into curated memory
- preserve original daily logs in `archive/memory/`

### Session strategy

- do not inject into `~/.claude/projects/*.jsonl`
- build an archive browser or markdown summaries instead

### Always-on strategy

Use a supervisor to run one or more long-lived Claude processes with:

- `claude --agent <agent>` for dedicated agent sessions
- Remote Control enabled where desired
- channels enabled where desired
- OS service wrappers for durability

## Migration rules

### Rule 1

Only write to Claude's documented authored surfaces.

### Rule 2

Never overwrite existing Claude user auth or internal app state.

### Rule 3

When no 1:1 mapping exists, preserve first, summarize second, discard never.

### Rule 4

Generate human-readable reports for every lossy conversion.

## Phases

## Phase 1: Spec + fixtures

Deliverables:

- JSON schema for scan output
- fixture matrix covering multiple OpenClaw layouts
- mapping spec for every supported OpenClaw artifact

Notes:

- this must include real sample repos, because the local `~/.openclaw` on this machine is not enough

## Phase 2: Read-only scanner

Deliverables:

- `scan` command
- inventory JSON
- migration report with unsupported items

Success criteria:

- scanner never mutates source state
- scanner can process incomplete/broken OpenClaw installs

## Phase 3: Config and agent conversion

Deliverables:

- `convert --mode project`
- `convert --mode user`
- generated `CLAUDE.md`, `.claude/agents`, `.claude/skills`, `.claude/settings.json`

Success criteria:

- converted agents are valid Claude subagent files
- converted hooks and skills are syntactically valid

## Phase 4: Memory migration

Deliverables:

- curated memory transformer
- daily-log summarizer
- archive output

Success criteria:

- no original memory is lost
- generated Claude memory stays within manageable size

## Phase 5: Runtime bridge

Deliverables:

- `runtime init`
- launchd/systemd/tmux/docker templates
- heartbeat emulation config
- Remote Control/channel bootstrap docs

Success criteria:

- a migrated agent can stay running after terminal disconnects
- remote access is possible through Claude-supported paths
- scheduled checks still happen without OpenClaw heartbeat

## Phase 6: Public distribution

Deliverables:

- reusable plugin output
- npm/Homebrew release path
- docs for end users
- sample migrations

Success criteria:

- a stranger can migrate without knowing either internal file format

## Biggest risks

### Unsupported internal-state migration

Mitigation:

- keep internal Claude app state out of scope

### OpenClaw feature mismatch

Mitigation:

- explicit capability matrix
- lossy conversion warnings
- runtime bridge for heartbeat/daemon gaps

### Claude preview/experimental features changing

Mitigation:

- isolate Remote Control, channels, and agent teams behind adapters
- keep the core translator independent of those features

## Recommended build order

1. scanner
2. config/agent translator
3. memory translator
4. archive exporter
5. runtime bridge
6. plugin/distribution layer

## Immediate next step

Implement `scan` first. It is the foundation for everything else and lets us gather real OpenClaw fixtures before locking conversion behavior.
