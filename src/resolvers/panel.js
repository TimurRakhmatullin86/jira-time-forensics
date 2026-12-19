// Jira issue-panel handler. Forge calls this with the current issue
// context; we return the ticket forensics as JSON for the React UI.

import { summarizeTicket } from './summarize.js';
import { findBlockers } from './blockers.js';
import { suggestNext } from './suggest.js';

export async function renderPanel(payload) {
  const issueKey = payload?.extension?.issue?.key;
  if (!issueKey) {
    return { error: 'no issue in context' };
  }
  const [summary, blockers, next] = await Promise.all([
    summarizeTicket(issueKey),
    findBlockers(issueKey),
    suggestNext(issueKey),
  ]);
  return { summary, blockers, next };
}
