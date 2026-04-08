# OpenClaw -> Claude Code Research

## Executive summary

Claude Code has not published a single monolithic "OpenClaw replacement." What Anthropic has published is a stack of overlapping primitives that together cover much of OpenClaw:

- custom subagents
- persistent agent memory
- background tasks
- agent teams
- Remote Control
- channels
- scheduled tasks
- plugins
- hooks
- MCP integration

That means a migration is realistic, but not as a direct file-copy into Claude's internal state. The right generic tool is a translator plus runtime bridge:

1. translate stable OpenClaw assets into stable Claude-supported files
2. re-home "always-on" behavior into a supervisor layer around Claude Code
3. treat sessions/auth as archives or re-auth flows, not raw internal-state mutation

## Why this migration now

OpenClaw's current docs say Anthropic told OpenClaw users on **April 4, 2026 at 12:00 PM PT / 8:00 PM BST** that the OpenClaw Claude-login path counts as third-party harness usage and requires **Extra Usage** billed separately from the Claude subscription. OpenClaw now recommends Anthropic API keys for production Anthropic traffic, while Anthropic's own Claude Code docs still support direct Claude App login for Pro/Max plans.

Practical implication:

- direct Claude Code is the safer supported path for Claude subscription use
- OpenClaw-to-Claude migration is now a product need, not just a preference

## What Claude published that acts as the alternative

Claude now exposes the building blocks that matter most for OpenClaw-like workflows:

- `.claude/` as the supported config surface for `CLAUDE.md`, settings, hooks, commands, skills, subagents, and memory
- custom subagents with YAML frontmatter, tool restrictions, MCP scoping, hooks, background execution, and persistent memory
- agent teams for multi-session coordination
- Remote Control so a local Claude session can be driven from the web or mobile
- channels so external events can be pushed into a running local session
- scheduled tasks for recurring automation
- plugins for packaging agents, skills, hooks, MCP servers, and default settings for distribution

This is the real "alternative to OpenClaw": not one feature, but the combination of these supported surfaces.

## OpenClaw model

OpenClaw's model is still more opinionated and gateway-centric:

- separate named agents with their own workspaces, sessions, and auth profiles
- agent workspace bootstrap files like `AGENTS.md`, `SOUL.md`, `USER.md`, `IDENTITY.md`, `TOOLS.md`, `HEARTBEAT.md`, `BOOT.md`, and `BOOTSTRAP.md`
- daily memory logs plus curated long-term memory
- built-in heartbeat turns
- channels and remote gateway setup
- daemon-oriented always-on operation

## Capability map

| OpenClaw concept | Claude Code equivalent | Migration fidelity | Notes |
| --- | --- | --- | --- |
| Named agents | `.claude/agents/*.md`, `claude --agent`, agent teams | High | Claude has a first-class subagent format |
| Agent instructions (`AGENTS.md`, `SOUL.md`, `USER.md`, `IDENTITY.md`, `TOOLS.md`) | `CLAUDE.md`, subagent prompt body, rules, skills | Medium-high | Needs restructuring, not copy-paste |
| Workspace skills | `.claude/skills/` or plugin `skills/` | High | Good fit |
| Hooks | `settings.json` hooks, agent hooks, plugin hooks | High | Good fit |
| MCP/tool integrations | `.mcp.json`, settings, agent `mcpServers`, plugins | High | Good fit |
| Long-term memory (`MEMORY.md`) | `.claude/agent-memory/<agent>/MEMORY.md`, project memory | High | Good fit |
| Daily memory logs (`memory/YYYY-MM-DD.md`) | archive + condensed agent memory | Medium | Best imported as history plus curated summaries |
| Background/parallel helpers | background subagents, agent teams | Medium-high | Works, but not identical |
| Heartbeat | scheduled tasks + channels + long-running Claude process | Medium | Requires a runtime bridge |
| Remote control/dashboard | Remote Control + Claude web/mobile | Medium-high | Strong overlap |
| Channels/chat ingress | Claude channels | Medium | Preview feature, requires running session |
| Per-agent auth profiles | Claude login / API key / platform auth | Low | No safe direct import path |
| OpenClaw session transcripts | archive corpus, not Claude internal transcript store | Medium | Avoid mutating internal Claude app state |
| Local/remote gateway daemon | supervisor around `claude` processes | Medium | Needs our tool to provide it |

## Important gaps

### 1. Auth is not portable 1:1

Claude has supported auth flows, but not a public "import OpenClaw auth profiles into Claude" interface. A generic migrator should:

- detect OC auth profiles
- classify them
- generate re-auth instructions
- never try to stuff raw auth into unsupported Claude internals

### 2. Claude does not expose a single OpenClaw-style always-on gateway

Claude gives us:

- Remote Control
- channels
- scheduled tasks
- long-running local processes

But OpenClaw's integrated heartbeat/gateway/daemon model still needs an outer supervisor if we want durable always-on agents. That supervisor is part of the product we need to build.

### 3. Claude's internal app data should not be treated as a migration target

Claude documents stable authored surfaces such as:

- `CLAUDE.md`
- `.claude/settings.json`
- `.claude/agents/`
- `.claude/skills/`
- `.claude/commands/`
- `.claude/agent-memory/`
- plugins

Claude also documents app-managed data under `~/.claude/` like transcripts, file history, caches, and auth state. A generic migration tool should not directly write into those internal stores except where the docs explicitly support authored configuration.

## Local machine findings

On this machine:

- `~/.openclaw` is almost empty, so there is not enough real OpenClaw state here to validate a full migration end to end
- `~/.claude` is heavily populated with agents, hooks, plugins, commands, and project memory, which is useful as a reference for Claude target structure

This strengthens the case that the tool must be generic and fixture-driven, not tailored to one local install.

## Product implications

The tool should be split into two parts:

### 1. Translator

Read OpenClaw files and produce:

- Claude project files
- Claude user files
- optional Claude plugin package
- archive docs for history that should not go into Claude internals

### 2. Runtime bridge

Install and supervise long-running Claude processes so the migrated system still supports:

- always-on agents
- remote control
- pushed events
- recurring heartbeats/checks

## Recommended migration policy

### Safe to migrate directly

- agent prompts and roles
- skills
- hooks
- MCP config
- curated memory
- workspace instructions

### Migrate by transformation

- OpenClaw bootstrap files into Claude `CLAUDE.md`, rules, subagent bodies, and memory
- daily logs into summarized memory plus archive documents
- heartbeat into scheduled task definitions plus runtime supervisor config

### Do not migrate directly

- Claude internal auth state
- Claude internal transcript store
- Claude internal history/cache files

## Sources

- [Claude Code setup](https://docs.anthropic.com/en/docs/claude-code/setup)
- [Claude .claude directory](https://code.claude.com/docs/en/claude-directory)
- [Claude custom subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude agent teams](https://code.claude.com/docs/en/agent-teams)
- [Claude Remote Control](https://code.claude.com/docs/en/remote-control)
- [Claude channels](https://code.claude.com/docs/en/channels)
- [Claude scheduled tasks](https://code.claude.com/docs/en/scheduled-tasks)
- [Claude hooks](https://code.claude.com/docs/en/hooks-guide)
- [Claude plugins](https://code.claude.com/docs/en/plugins)
- [OpenClaw onboarding](https://docs.openclaw.ai/start/wizard)
- [OpenClaw agent workspace](https://docs.openclaw.ai/concepts/agent-workspace)
- [OpenClaw heartbeat](https://docs.openclaw.ai/gateway/heartbeat)
- [OpenClaw Anthropic provider notes](https://docs.openclaw.ai/providers/anthropic)
- [OpenClaw OAuth notes](https://docs.openclaw.ai/concepts/oauth)
