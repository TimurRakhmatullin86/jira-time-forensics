# Jira Time Forensics Submission

## Inspiration

Every PM I have worked with has asked the same question at some point: "Why is PROJ-423 still in In Progress? It was supposed to ship two sprints ago." The answer usually lives in the ticket's history, but Jira does not surface it well. You have to open the changelog, cross-reference the comments, remember who was on holiday, and guess.

Codegeist 2026 ships Rovo agents, MCP modules, and Teamwork Graph in one release. That combination fits this question: Rovo for the natural-language entry, MCP so the same data is available to other agents and MCP clients, and a Forge function to do the actual arithmetic over the changelog.

## What it does

Three Rovo actions sit behind one issue panel and one MCP server.

Ask "why is PROJ-423 stuck?" in Rovo. The agent picks up the key, calls three functions, and answers with names, timestamps, and the chain of status changes. Open the Jira issue panel to see the same forensics inline: a verdict lozenge (healthy or needs attention) with the reason below it. Add the Time Forensics MCP tools to a custom agent in Rovo Studio, or connect an external MCP client, and ask the same questions there.

The important design choice: recommendations come from deterministic rules in `suggest.js`, not from an LLM. The agent paraphrases, but the rules themselves are one short JavaScript function you can read and argue with.

## How I built it

Four files do the real work.

`timeline.js` is pure functions. It takes a Jira issue payload (fields plus changelog) and returns a `Timeline` object: status transitions with timestamps, time held in each state, idle gaps, comment history. Testable with no network.

`summarize.js` calls Jira's REST API with `expand=changelog,renderedFields` and reshapes the payload into something the agent can quote. `blockers.js` layers domain rules on top: an explicit Blocked, On Hold or Waiting status, an open `is blocked by` link, or a stall of five days or more with nobody touching the ticket. `suggest.js` runs those two in parallel and applies four rules to pick a verdict and the reason behind it.

The MCP side is a `rovo:mcp` module that exposes the same three actions as tools. Custom agents in Rovo Studio can call them, and so can any external MCP client once a site admin turns the tools on.

The issue panel uses Forge UI Kit (`Stack`, `Inline`, `Lozenge`, `Heading`) with a Forge resolver. No custom CSS.

## Challenges

The Jira changelog gives you an ordered list of events but not the durations between them. I ended up writing `statusDurations` as a left-to-right walk over `[created, ...history]`, summing `(next.at - current.at)` for each slot. The edge case: the last slot's end is `now`, not a changelog entry. Easy to miss, obvious once you notice the panel undercounting by a few hours.

Comment bodies caused the next round of rework. Jira returns them as a string (classic view) or Atlassian Document Format (new view). I wrote `flattenAdf` as a one-page recursive extractor and kept it in `timeline.js` so tests can hit both shapes.

Then there's the MCP shape. My first version routed MCP calls by hand through a plain function. Forge now has a `rovo:mcp` module, so I dropped the hand-written router and exposed the three existing actions as tools. One set of functions now serves the agent, the panel and MCP clients.

## What's next

- A monthly report that groups "needs attention" tickets by assignee and lists what unstuck them historically.
- Teamwork Graph integration: link the blocker chain across projects, not just within one.
- An `is not blocking you but will be in 3 days` early-warning rule.

## Try it

```bash
git clone https://github.com/TimurRakhmatullin86/jira-time-forensics
cd jira-time-forensics
npm install
npm test
forge deploy
forge install --upgrade
```

Open any ticket on the installed site and look for the Time Forensics panel, or ask Rovo in natural language.

Stack: Forge (Node.js 22), Rovo agent and actions, Rovo MCP, Forge UI Kit, @forge/api, @forge/resolver, Vitest, ESLint, GitHub Actions.
