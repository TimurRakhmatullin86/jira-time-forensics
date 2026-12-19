// Find what blocked the ticket and for how long. A blocker is either:
//   - a "Blocked by" issue link
//   - a status transition into a Blocked/Waiting/On Hold state
//   - an assignee change where the new assignee did nothing for N days

import api, { route } from '@forge/api';
import { normalizeIssueKey, Timeline } from './timeline.js';

const BLOCKED_STATUS_NAMES = new Set([
  'Blocked',
  'On Hold',
  'Waiting for Review',
  'Waiting for Customer',
  'Waiting',
]);

const STALL_THRESHOLD_DAYS = 5;

export async function findBlockers(rawKey) {
  const issueKey = normalizeIssueKey(rawKey);
  if (!issueKey) {
    return { error: 'missing issueKey' };
  }

  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?expand=changelog`);
  if (!res.ok) {
    return { error: `jira returned ${res.status}`, issueKey };
  }
  const issue = await res.json();
  const timeline = Timeline.fromIssue(issue);

  const statusHoldings = timeline
    .statusDurations()
    .filter((s) => BLOCKED_STATUS_NAMES.has(s.name));

  const stalls = timeline.stalls(STALL_THRESHOLD_DAYS);

  const linkedBlockers = (issue.fields.issuelinks ?? [])
    .filter((l) => l.type?.inward === 'is blocked by' && l.inwardIssue)
    .map((l) => ({
      issueKey: l.inwardIssue.key,
      summary: l.inwardIssue.fields?.summary,
      status: l.inwardIssue.fields?.status?.name,
    }));

  return { issueKey, statusHoldings, stalls, linkedBlockers };
}
