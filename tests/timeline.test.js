import { describe, it, expect } from 'vitest';
import { normalizeIssueKey, Timeline } from '../src/resolvers/timeline.js';

describe('normalizeIssueKey', () => {
  it('accepts well-formed keys', () => {
    expect(normalizeIssueKey('PROJ-123')).toBe('PROJ-123');
    expect(normalizeIssueKey('  proj-7 ')).toBe('PROJ-7');
    expect(normalizeIssueKey('ABC2-99')).toBe('ABC2-99');
  });
  it('rejects garbage', () => {
    expect(normalizeIssueKey('')).toBeNull();
    expect(normalizeIssueKey('123-PROJ')).toBeNull();
    expect(normalizeIssueKey(null)).toBeNull();
    expect(normalizeIssueKey(42)).toBeNull();
  });
});

function buildIssue({ created, statuses = [], comments = [] }) {
  return {
    fields: {
      summary: 'test',
      created,
      status: { name: statuses.at(-1)?.to ?? 'Open' },
      comment: {
        comments: comments.map((c) => ({
          created: c.at,
          author: { displayName: c.by },
          body: c.body,
        })),
      },
    },
    changelog: {
      histories: statuses.map((s) => ({
        created: s.at,
        author: { displayName: s.by },
        items: [
          {
            field: 'status',
            fromString: s.from,
            toString: s.to,
          },
        ],
      })),
    },
  };
}

describe('Timeline.statusDurations', () => {
  it('sums durations per status', () => {
    const issue = buildIssue({
      created: '2026-01-01T00:00:00Z',
      statuses: [
        { at: '2026-01-05T00:00:00Z', from: 'Open', to: 'In Progress', by: 'alice' },
        { at: '2026-01-10T00:00:00Z', from: 'In Progress', to: 'Blocked', by: 'bob' },
      ],
    });
    const tl = Timeline.fromIssue(issue);
    const now = new Date('2026-01-15T00:00:00Z');
    const d = tl.statusDurations(now);
    const open = d.find((x) => x.name === 'Open');
    const prog = d.find((x) => x.name === 'In Progress');
    const blocked = d.find((x) => x.name === 'Blocked');
    expect(open.days).toBe(4);
    expect(prog.days).toBe(5);
    expect(blocked.days).toBe(5);
  });
});

describe('Timeline.stalls', () => {
  it('reports a stall when nothing happened for N days', () => {
    const issue = buildIssue({
      created: '2026-01-01T00:00:00Z',
      statuses: [{ at: '2026-01-02T00:00:00Z', from: 'Open', to: 'In Progress', by: 'alice' }],
      comments: [{ at: '2026-01-02T00:00:00Z', by: 'alice', body: 'started' }],
    });
    const tl = Timeline.fromIssue(issue);
    const now = new Date('2026-01-15T00:00:00Z');
    const stalls = tl.stalls(5, now);
    expect(stalls).toHaveLength(1);
    expect(stalls[0].daysSince).toBe(13);
  });

  it('reports no stall when recently touched', () => {
    const issue = buildIssue({
      created: '2026-01-01T00:00:00Z',
      statuses: [{ at: '2026-01-14T00:00:00Z', from: 'Open', to: 'In Progress', by: 'alice' }],
    });
    const tl = Timeline.fromIssue(issue);
    const now = new Date('2026-01-15T00:00:00Z');
    expect(tl.stalls(5, now)).toHaveLength(0);
  });
});
