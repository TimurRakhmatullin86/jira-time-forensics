# Jira Time Forensics: Privacy Policy

Last updated: 19 December 2026

Jira Time Forensics is a Forge app that runs entirely on Atlassian's Forge platform.

**What it reads.** When you open the Time Forensics panel or ask the Time Forensics Rovo agent about an issue, the app reads that issue through the Jira REST API: its summary, status, status history, comments, assignee and issue links. It needs the `read:jira-work` and `read:jira-user` scopes for this.

**What it stores.** Nothing. The app computes the result in memory for that one request and returns it. It does not copy issue data or personal data to any other system, and it does not keep it after the request ends. The `storage:app` scope is declared but no customer data is written to it.

**Where data goes.** Nowhere outside Atlassian. The app makes no calls to external services (no egress).

**Third parties.** None.

**Contact.** Questions about this policy: open an issue at https://github.com/TimurRakhmatullin86/jira-time-forensics/issues (maintainer: Timur Rakhmatullin).
