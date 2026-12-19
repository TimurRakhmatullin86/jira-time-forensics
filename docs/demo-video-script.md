# Demo video: shot list and voice-over

Draft voice-over text (first render withdrawn). Frames are real screenshots from the development site (`docs/screenshots/`).

## v1: Title card

> Every team has a ticket that has sat in In Progress for weeks. The reason is already in Jira: in the history, the links and the comments. Nobody has time to dig it out. Jira Time Forensics does the digging.

## v2: PROJ-1 issue view, then the Time Forensics panel (needs attention)

> Here is a ticket on my development site. The Time Forensics panel reads its history and gives a verdict: needs attention. It is blocked by PROJ-2, which is still in the backlog, so the next step is to resolve PROJ-2 first.

## v3: Rovo: Time Forensics agent, question typed, three tool calls running

> The same answer is available in Rovo. I pick the Time Forensics agent and ask: why is PROJ-1 stuck? The agent calls three Forge actions: summarize ticket, find blockers, and suggest next step.

## v4: Rovo answer

> It answers with the blocker, the current status, who commented last and when, and what to do next. Every fact comes from the ticket itself.

## v5: Code card: src/resolvers/suggest.js rules

> The agent only phrases the answer. The verdict comes from a short set of fixed rules in plain JavaScript: an open blocker, a week or more in a blocked status, five days with nobody touching the ticket, or two weeks idle in one status. If someone asks why it said that, there is a rule to point to.

## v6: PROJ-3 panel (healthy)

> A ticket with no blockers and fresh activity comes back healthy, so the panel stays quiet when nothing is wrong.

## v7: Code card: manifest rovo:mcp

> The three actions are also exposed as MCP tools through the Rovo MCP module, so custom agents in Rovo Studio and external MCP clients can ask the same questions.

## v8: npm test output and closing title

> Unit tests cover the timeline arithmetic and the rules. Jira Time Forensics: find out why a ticket is stuck in seconds, not in a meeting.
