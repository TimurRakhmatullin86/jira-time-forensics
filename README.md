# Jira Time Forensics

[![CI](https://github.com/TimurRakhmatullin86/jira-time-forensics/actions/workflows/ci.yml/badge.svg)](https://github.com/TimurRakhmatullin86/jira-time-forensics/actions/workflows/ci.yml)
[![Forge Runtime: nodejs22.x](https://img.shields.io/badge/Forge-nodejs22.x-blue)](https://developer.atlassian.com/platform/forge/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Rovo agent and Forge app that answers "why is this ticket stuck?" by reading the actual timeline: status transitions, blockers, idle periods, comment history. The same actions are exposed as MCP tools through a `rovo:mcp` module, so other agents and MCP clients can ask the same questions.

## What it does

Three Rovo actions:

1. **Summarize ticket.** Pulls the issue, builds a timeline of status changes and comments, reports time spent in each state.
2. **Find blockers.** Lists linked `is blocked by` issues, time held in Blocked/Waiting states, and stall points where no one touched the ticket for N days.
3. **Suggest next step.** Deterministic rules decide whether the ticket is healthy or needs attention, and why. The Rovo agent paraphrases the result; the recommendation itself has an audit trail.

A `rovo:mcp` module exposes the same three actions as MCP tools. An issue panel renders the forensics directly in Jira.

## Architecture

```
┌──────────────────┐
│ Rovo Agent       │  natural language entry point
└────────┬─────────┘
         │ calls
         ▼
┌──────────────────┐     ┌──────────────────┐
│ 3 actions        │─────│ rovo:mcp module  │  Rovo Studio agents, MCP clients
│ summarize        │     │ same 3 actions   │
│ blockers         │     │ as MCP tools     │
│ suggest          │     └──────────────────┘
└────────┬─────────┘
         │ reads
         ▼
┌──────────────────┐
│ Jira REST API    │  changelog, comments, links
└──────────────────┘
```

## Local run

```bash
npm install
npm test                   # unit tests
forge login                # Atlassian account
forge register             # once, assigns an app id
forge deploy
forge install --upgrade    # into a developer site
```

Open any Jira ticket on the installed site and open the Time Forensics panel, or ask Rovo in natural language.

## Testing strategy

- `timeline.test.js`: pure-function tests over fabricated issue payloads. No network.
- `suggest.test.js`: mocks `summarize` and `blockers`; verifies deterministic rules.
- CI runs `eslint`, `vitest`, and `forge lint --verbose` on every PR.

## Why deterministic rules, not an LLM

The Rovo agent has latitude in how it phrases an answer. The recommendation itself does not: it comes from rules you can read in `suggest.js`. When a product manager asks why the agent said "reassign to Bob," the answer is a 20-line function, not a prompt.

## Demo

Video: https://youtu.be/v1U_tpeZOis

## Privacy

The app stores no data and makes no external calls. See [docs/PRIVACY.md](docs/PRIVACY.md).

## License

MIT.
