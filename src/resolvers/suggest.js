// Suggest what to do next. Deterministic rules, not an LLM call. The Rovo
// agent will still paraphrase the result, but the recommendation itself has
// a clear audit trail.

import { summarizeTicket } from './summarize.js';
import { findBlockers } from './blockers.js';

export async function suggestNext(rawKey) {
  const [summary, blockers] = await Promise.all([
    summarizeTicket(rawKey),
    findBlockers(rawKey),
  ]);

  if (summary.error) return summary;

  const reasons = [];
  const actions = [];

  if (blockers.linkedBlockers?.length > 0) {
    const open = blockers.linkedBlockers.filter((b) => b.status !== 'Done');
    if (open.length > 0) {
      reasons.push(`Blocked by ${open.map((b) => b.issueKey).join(', ')}.`);
      actions.push(`Resolve ${open[0].issueKey} first.`);
    }
  }

  if (blockers.statusHoldings?.length > 0) {
    const longest = blockers.statusHoldings[0];
    if (longest.days >= 7) {
      reasons.push(`Sat in ${longest.name} for ${longest.days} days.`);
      actions.push(`Move it out of ${longest.name} or close it.`);
    }
  }

  if (blockers.stalls?.length > 0) {
    const stall = blockers.stalls[0];
    reasons.push(`${stall.assignee ?? 'Unassigned'} has not touched it since ${stall.lastTouch}.`);
    actions.push(`Reassign or ping ${stall.assignee ?? 'someone'}.`);
  }

  if (summary.timeInCurrentStatusDays >= 14 && reasons.length === 0) {
    reasons.push(`Idle in ${summary.currentStatus} for ${summary.timeInCurrentStatusDays} days with no blockers.`);
    actions.push('Ask the assignee for an update.');
  }

  if (reasons.length === 0) {
    return { issueKey: summary.issueKey, verdict: 'healthy', reasons: [], actions: [] };
  }

  return { issueKey: summary.issueKey, verdict: 'needs attention', reasons, actions };
}
