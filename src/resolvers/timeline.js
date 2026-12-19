// Turn a Jira issue payload into a readable timeline. Pure functions, no
// network. Tested in isolation.

const DAY_MS = 86_400_000;

export function normalizeIssueKey(input) {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim().toUpperCase();
  return /^[A-Z][A-Z0-9]+-\d+$/.test(trimmed) ? trimmed : null;
}

export class Timeline {
  constructor(created, statusHistory, comments) {
    this.created = created;
    this.statusHistory = statusHistory;
    this.comments = comments;
  }

  static fromIssue(issue, maxEvents = 200) {
    const created = new Date(issue.fields.created);
    const histories = (issue.changelog?.histories ?? []).slice(-maxEvents);

    const statusHistory = [];
    for (const h of histories) {
      for (const item of h.items ?? []) {
        if (item.field === 'status') {
          statusHistory.push({
            at: new Date(h.created),
            from: item.fromString,
            to: item.toString,
            by: h.author?.displayName ?? null,
          });
        }
      }
    }

    const comments = (issue.fields.comment?.comments ?? []).map((c) => ({
      at: new Date(c.created),
      by: c.author?.displayName ?? null,
      body: typeof c.body === 'string' ? c.body : flattenAdf(c.body),
    }));

    return new Timeline(created, statusHistory, comments);
  }

  ageDays(now = new Date()) {
    return daysBetween(this.created, now);
  }

  timeInCurrentStatus(now = new Date()) {
    const last = this.statusHistory.at(-1);
    const start = last ? last.at : this.created;
    return daysBetween(start, now);
  }

  statusChanges() {
    return this.statusHistory.map((s) => ({
      at: s.at.toISOString(),
      from: s.from,
      to: s.to,
      by: s.by,
    }));
  }

  statusDurations(now = new Date()) {
    const timeline = [{ at: this.created, to: 'Open' }, ...this.statusHistory];
    const totals = new Map();
    for (let i = 0; i < timeline.length; i++) {
      const start = timeline[i].at;
      const end = i + 1 < timeline.length ? timeline[i + 1].at : now;
      const name = timeline[i].to ?? 'Open';
      totals.set(name, (totals.get(name) ?? 0) + (end - start));
    }
    return [...totals.entries()]
      .map(([name, ms]) => ({ name, days: Math.round(ms / DAY_MS) }))
      .sort((a, b) => b.days - a.days);
  }

  stalls(thresholdDays, now = new Date()) {
    const results = [];
    const thresholdMs = thresholdDays * DAY_MS;
    const lastEvent = latest([
      ...this.statusHistory.map((s) => s.at),
      ...this.comments.map((c) => c.at),
      this.created,
    ]);
    if (now - lastEvent >= thresholdMs) {
      const lastComment = this.comments.at(-1);
      results.push({
        lastTouch: lastEvent.toISOString().slice(0, 10),
        daysSince: daysBetween(lastEvent, now),
        assignee: lastComment?.by ?? null,
      });
    }
    return results;
  }

  commentCount() {
    return this.comments.length;
  }

  recentComments(n) {
    return this.comments.slice(-n).map((c) => ({
      at: c.at.toISOString(),
      by: c.by,
      body: (c.body ?? '').slice(0, 280),
    }));
  }
}

function daysBetween(a, b) {
  return Math.round((b - a) / DAY_MS);
}

function latest(dates) {
  return dates.reduce((m, d) => (d > m ? d : m), new Date(0));
}

function flattenAdf(node) {
  if (!node || typeof node !== 'object') return '';
  if (typeof node.text === 'string') return node.text;
  if (Array.isArray(node.content)) {
    return node.content.map(flattenAdf).join(' ');
  }
  return '';
}
