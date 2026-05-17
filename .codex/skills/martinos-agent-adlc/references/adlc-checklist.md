# Martinos ADLC Checklist

Use this checklist for planning or reviewing agent-facing changes.

1. Problem framing: define the exact Martinos admin job and success criteria.
2. Agent contract: check `AGENTS.md` for scope, forbidden actions, and approval rules.
3. Context design: inspect schema, important files, and existing flows before assuming.
4. Tool design: use the least risky tool; avoid secrets and production writes.
5. Workflow design: prefer simple human-approved coding workflow over autonomous behavior.
6. Prompt/instruction design: ask before risky ambiguous work.
7. Build/prototype: make the smallest scoped change.
8. Evaluation: run checks and use scenario tests for agent behavior.
9. Safety/guardrails: enforce approval gates for secrets, production data, WhatsApp, payments, and destructive actions.
10. Deployment: do not deploy or change production config unless explicitly approved.
11. Observability: report files changed, commands run, errors, and remaining risks.
12. Iteration: when misunderstanding occurs, update `AGENTS.md`, tests, or this skill so it does not repeat.
