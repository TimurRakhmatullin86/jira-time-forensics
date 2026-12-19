import { describe, it, expect, vi } from 'vitest';

vi.mock('../src/resolvers/summarize.js', () => ({
  summarizeTicket: async (key) => ({
    issueKey: key,
    currentStatus: 'In Progress',
    timeInCurrentStatusDays: 20,
  }),
}));

vi.mock('../src/resolvers/blockers.js', () => ({
  findBlockers: async (key) => ({
    issueKey: key,
    statusHoldings: [{ name: 'Blocked', days: 12 }],
    stalls: [{ lastTouch: '2026-02-01', daysSince: 11, assignee: 'alice' }],
    linkedBlockers: [{ issueKey: 'PROJ-7', summary: 'infra fix', status: 'In Progress' }],
  }),
}));

const { suggestNext } = await import('../src/resolvers/suggest.js');

describe('suggestNext', () => {
  it('returns verdict needs attention with ordered reasons', async () => {
    const r = await suggestNext('PROJ-42');
    expect(r.verdict).toBe('needs attention');
    expect(r.reasons[0]).toMatch(/Blocked by PROJ-7/);
    expect(r.actions[0]).toMatch(/Resolve PROJ-7/);
  });
});
