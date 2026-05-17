---
name: martinos-agent-adlc
description: Martinos Kos agent development lifecycle workflow. Use when Codex works in the kos-martinos-os repo, updates AGENTS.md, plans or implements dashboard changes, handles Supabase schema/payment/WhatsApp/auth/secrets questions, or must decide whether to proceed, ask clarification, or require human approval.
---

# Martinos Agent ADLC

Use this skill to work safely in the Martinos Kos dashboard repo while keeping token use low and avoiding invented product behavior.

## Start Every Task

1. Read the repo `AGENTS.md` first.
2. Classify the request as `SAFE`, `NEEDS CONFIRMATION`, or `BLOCKED` using `references/approval-policy.md` when the risk is unclear.
3. Inspect relevant local files before asking questions.
4. Ask only when the missing decision affects business flow, schema, auth, payment, WhatsApp behavior, secrets, production data, or feature scope.

## Default Workflow

Follow this lifecycle:

```txt
frame goal
-> inspect current truth
-> classify risk
-> ask if needed
-> make the smallest scoped change
-> run available checks
-> report changed files and remaining risk
```

For broader planning or instruction updates, use `references/adlc-checklist.md`.

## Non-Negotiable Project Rules

Do not invent Supabase tables, columns, user roles, payment states, WhatsApp commands, public flows, auth systems, navigation items, fake tenant data, or fake KTP paths.

Do not read, print, modify, or commit `.env`, `.env.local`, auth/session folders, Supabase service keys, WhatsApp credentials, or production secrets without explicit approval.

Do not send real WhatsApp messages, perform broadcasts, update payment status, write production Supabase data, or run destructive database/file commands without explicit approval.

## Clarification Behavior

If a prompt is vague but low-risk, choose the smallest repo-consistent interpretation and state the assumption.

If a prompt is vague and touches business rules, schema, payment, auth, WhatsApp, secrets, production data, or scope, stop and ask one question with:

```txt
What I understand:
What is unclear:
Options:
My recommendation:
```

## Reporting

End with the practical facts:

```txt
files changed
risk classification
checks run
what still needs manual verification
```
## Current Access Architecture

The current production-oriented access model is Option G: a simple admin passcode gate with server-side Supabase reads.

Use this architecture as the default when working on dashboard access:

```txt
/login checks MARTINOS_ADMIN_PASSCODE
-> server creates a signed HTTP-only session cookie with MARTINOS_SESSION_SECRET
-> protected dashboard pages require the signed session
-> dashboard pages read Supabase on the server with SUPABASE_SERVICE_ROLE_KEY
-> client-side code does not query tenant/payment tables directly
```

Do not add broad anon RLS policies for dashboard reads. Keep RLS locked unless the project later introduces real Supabase authenticated users and explicit narrow policies.

Do not change passcode/session/service-role behavior without classifying the task as NEEDS CONFIRMATION or BLOCKED.

