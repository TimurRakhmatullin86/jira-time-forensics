// Legacy MCP request router, kept for reference. The app now exposes MCP tools
// through the rovo:mcp module in manifest.yml. Each client calls the MCP
// server with a ticket key and gets back the structured timeline.

import { summarizeTicket } from './summarize.js';
import { findBlockers } from './blockers.js';

const TOOLS = [
  {
    name: 'ticket_timeline',
    description: 'Return a structured timeline for a Jira ticket.',
    inputSchema: {
      type: 'object',
      required: ['issueKey'],
      properties: {
        issueKey: { type: 'string', description: 'Jira issue key, e.g. PROJ-42' },
      },
    },
  },
  {
    name: 'ticket_blockers',
    description: 'List blockers and stall points for a Jira ticket.',
    inputSchema: {
      type: 'object',
      required: ['issueKey'],
      properties: {
        issueKey: { type: 'string', description: 'Jira issue key, e.g. PROJ-42' },
      },
    },
  },
];

export async function handleMcp(payload) {
  const method = payload?.method ?? '';
  if (method === 'tools/list') {
    return { tools: TOOLS };
  }
  if (method === 'tools/call') {
    const { name, arguments: args } = payload?.params ?? {};
    if (name === 'ticket_timeline') {
      return { content: [{ type: 'json', data: await summarizeTicket(args?.issueKey) }] };
    }
    if (name === 'ticket_blockers') {
      return { content: [{ type: 'json', data: await findBlockers(args?.issueKey) }] };
    }
    return { error: `unknown tool: ${name}` };
  }
  return { error: `unsupported method: ${method}` };
}
