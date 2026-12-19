# Demo fixture for the Codegeist video

Set up these four tickets in the sandbox Atlassian site before recording so the Rovo agent has something real to answer about.

## PROJ-42 — primary demo ticket

- Status: In Progress
- Assignee: your test user
- Created: 42 days ago
- Transitions (approximate dates do not matter; durations do):
  - Open → In Progress at day 1 (so 41 days in current status)
  - Comment at day 2: "started investigation"
  - Comment at day 8: "waiting on infra"
  - No further activity for 34 days (stall)
- Linked: `is blocked by PROJ-7` (set below)
- Expected Rovo answer: "needs attention", blocked by PROJ-7 and stalled for 34 days.

## PROJ-7 — blocker

- Status: In Progress
- Created: 60 days ago
- Transitions:
  - Open → In Progress at day 3
- Expected Rovo answer: "needs attention", idle in In Progress for 57 days.

## PROJ-99 — healthy ticket (for the negative case)

- Status: In Review
- Created: 5 days ago
- Transitions:
  - Open → In Progress at day 1
  - In Progress → In Review at day 4
- Recent comment: today
- Expected Rovo answer: "healthy".

## PROJ-12 — severe blocker chain (bonus)

- Status: Blocked
- Transitions: Open → In Progress → Blocked at day 10, then nothing for 12 days.
- Expected Rovo answer: "needs attention", sat in Blocked for 12 days.

## Rovo sample prompts to show in the video

- "Why is PROJ-42 stuck?"
- "Is PROJ-99 moving?"
- "Give me the timeline for PROJ-12."
