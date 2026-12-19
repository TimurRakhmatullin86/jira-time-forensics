// Build a timeline of a ticket's status transitions and comments.
// Returns a plain object the Rovo agent can quote directly.

import api, { route } from '@forge/api';
import { normalizeIssueKey, Timeline } from './timeline.js';

const MAX_EVENTS = Number(process.env.MAX_TIMELINE_EVENTS ?? 200);

export async function summarizeTicket(rawKey) {
  const issueKey = normalizeIssueKey(rawKey);
  if (!issueKey) {
    return { error: 'missing issueKey' };
  }

  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?expand=changelog,renderedFields`);

  if (!res.ok) {
    return { error: `jira returned ${res.status}`, issueKey };
  }

  const issue = await res.json();
  const timeline = Timeline.fromIssue(issue, MAX_EVENTS);

  return {
    issueKey,
    summary: issue.fields.summary,
    currentStatus: issue.fields.status?.name,
    assignee: issue.fields.assignee?.displayName ?? null,
    ageDays: timeline.ageDays(),
    timeInCurrentStatusDays: timeline.timeInCurrentStatus(),
    statusChanges: timeline.statusChanges(),
    commentCount: timeline.commentCount(),
    recentComments: timeline.recentComments(5),
  };
}
