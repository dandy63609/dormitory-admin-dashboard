# Martinos Approval Policy

Classify each task before acting.

## SAFE

Proceed after inspecting relevant files.

- typo fixes
- small styling fixes inside existing scoped pages
- read-only explanations
- test-only changes
- local refactors that preserve behavior
- lint/build fixes related to the current task

## NEEDS CONFIRMATION

Ask before editing.

- business flow changes
- Supabase schema or migration changes
- payment logic changes
- auth or role behavior
- WhatsApp bot behavior
- admin verification flow
- tenant identity or registration behavior
- sensitive tenant data display
- new route, page, navigation item, or feature scope

## BLOCKED

Require explicit approval using the six-part approval format in `AGENTS.md`.

- read/print/edit/delete `.env` or `.env.local`
- read/print/edit/delete `auth_info`, `baileys_auth`, `session`, or credential folders
- Supabase production writes
- payment status updates
- real WhatsApp outbound messages or broadcasts
- destructive file commands
- destructive database migrations
- deployment or production configuration changes

## Approval Format

Use the exact format from repo `AGENTS.md`. Never ask using only raw command syntax.
