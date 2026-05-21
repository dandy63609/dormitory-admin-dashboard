<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This project uses Next.js 16. APIs, routing conventions, and generated docs may differ from older Next.js versions. Before changing Next.js-specific behavior, inspect the local docs under `node_modules/next/dist/docs/` and the current app files instead of relying on old assumptions.
<!-- END:nextjs-agent-rules -->

# AGENTS.md - Kos Martinos OS Dashboard

This file is the product and agent contract for Kos Martinos OS. Treat this file as the source of truth for MVP scope, intended schema, safety boundaries, and clarification behavior.

## Project Purpose

Kos Martinos OS is a simple read-only admin dashboard for Martinos Kos.

The dashboard answers these admin questions:

```txt
Who lives in each room?
Which rooms are occupied?
What is each tenant's basic information?
What is each tenant's rent/sewa progress?
Which tenants have paid electricity for a selected month?
Which tenants have not paid electricity for a selected month?
Which tenants are late after tanggal 5?
```

## Hard Scope

Only build and maintain:

```txt
Main dashboard for tenant / room data
Bulanan Listrik dashboard for electricity payment status
Supabase integration
Simple admin-friendly UI
Optional tenant document placeholder such as Foto KTP path
```

## Out of Scope Unless Explicitly Approved

Do not add or expand:

```txt
calon penghuni / public registration
public landing page
tenant self-service portal
login/auth system
complex role management
payment gateway
accounting system
WiFi checklist or calendar
food / catering
laundry
chat system
AI features inside the app
admin CRUD editor
payment approval/rejection dashboard
automatic electricity row generation from page load
```

## Dashboard Role: Read-Only Admin Interface

The dashboard is a read-only visual interface.

```txt
WhatsApp Bot or manual admin process
  -> admin verifies payment / prepares data
  -> updates Supabase

Admin Dashboard
  -> reads Supabase
  -> displays tenant and listrik information
```

Do not insert, update, delete, approve, reject, or auto-generate database rows from the dashboard unless explicitly instructed and approved.

## Tech Stack

```txt
Next.js 16
React 19
TypeScript
Tailwind CSS 4
Supabase JavaScript client
lucide-react
```

Available checks:

```bash
npm run test
npm run lint
npm run build
```

## Important Files

Before making relevant changes, inspect:

```txt
app/page.tsx
app/listrik/page.tsx
components/dashboard-client.tsx
components/listrik-client.tsx
components/sidebar.tsx
lib/supabase.ts
database/schema.sql
AGENTS.md
```

## Supabase Is the Source of Truth

The intended MVP schema is documented in `database/schema.sql`. If code and schema disagree with this AGENTS.md contract, align code/schema to this contract unless the user explicitly changes the product direction.

Do not invent table names or column names outside this contract.

## Database Relationship Overview

```txt
gedung
  -> kamar
    -> tagihan_listrik
```

Technically:

```txt
gedung.id = kamar.gedung_id
kamar.id = tagihan_listrik.kamar_id
```

## Table: `gedung`

Columns:

```txt
id    bigint
nama  text
```

Use `gedung.nama`. Do not use `gedung.nama_gedung`.

## Table: `kamar`

Columns used by dashboard:

```txt
id
gedung_id
nomor_kamar
status_kamar
nama_penyewa
hp_penyewa
hp_ortu
nama_ortu
umur
alamat
total_sewa
jumlah_dibayar
tanggal_masuk
tanggal_keluar
foto_ktp_path
```

Allowed `status_kamar` values:

```txt
Terisi
Kosong
```

Rules:

```txt
kamar.gedung_id references gedung.id
total_sewa and jumlah_dibayar store rent/sewa progress
foto_ktp_path is nullable and stores a Supabase Storage path, not raw image data
```

## Table: `tagihan_listrik`

Columns used by dashboard:

```txt
id
kamar_id
bulan
tahun
status_bayar
metode_bayar
tanggal_bayar
```

Allowed `status_bayar` values are exactly:

```txt
Lunas
Belum Bayar
```

Do not use `Belum Lunas`.

Allowed `metode_bayar` values:

```txt
Transfer Bank
Tunai
```

`metode_bayar` may be null when payment method is not recorded yet.

Important constraints:

```txt
bulan must be between 1 and 12
tahun must be >= 2000
one room can only have one listrik bill per month/year
UNIQUE (kamar_id, bulan, tahun)
```

## Page-to-Database Mapping

### Main Dashboard `/`

Use:

```txt
kamar + gedung
```

Display tenant/room data from `kamar`, grouped by building from `gedung`.

Fields:

```txt
gedung.nama
kamar.nomor_kamar
kamar.status_kamar
kamar.nama_penyewa
kamar.hp_penyewa
kamar.nama_ortu
kamar.hp_ortu
kamar.umur
kamar.alamat
kamar.total_sewa
kamar.jumlah_dibayar
kamar.tanggal_masuk
kamar.tanggal_keluar
kamar.foto_ktp_path
```

### Bulanan Listrik `/listrik`

Use:

```txt
kamar + gedung as expected electricity rows
tagihan_listrik as the paid-payment overlay
```

Fields from occupied rooms:

```txt
kamar.nomor_kamar
kamar.nama_penyewa
gedung.nama
```

Fields from matching `Lunas` payment rows:

```txt
tagihan_listrik.bulan
tagihan_listrik.tahun
tagihan_listrik.status_bayar
tagihan_listrik.metode_bayar
tagihan_listrik.tanggal_bayar
```


## Database Semantics

`kamar.status_kamar = 'Terisi'` is the source of truth for who is expected to pay electricity each month.

`tagihan_listrik` is treated as a payment record table for electricity. A `tagihan_listrik` row with `status_bayar = 'Lunas'` means that room has paid for the selected month/year.

If an occupied room has no `Lunas` row for the selected month/year, the dashboard treats that room as `Belum Bayar`.

It is not:

```txt
a payment gateway table
a separate monthly table
a WhatsApp message log
a required monthly checklist of unpaid rows
```

The intended query shape for Bulanan Listrik is:

```txt
kamar
  filter by status_kamar = 'Terisi'
  join gedung through kamar.gedung_id = gedung.id

tagihan_listrik
  filter by selected bulan and tahun
  filter by status_bayar = 'Lunas'
  match paid rows to occupied kamar.id
```

Electricity totals are derived as:

```txt
Total Tagihan = occupied kamar rows
Lunas = occupied kamar rows with a matching Lunas payment row
Belum Bayar = occupied kamar rows without a matching Lunas payment row
```

The dashboard must not generate missing `tagihan_listrik` rows on page load.

Existing `Belum Bayar` rows may remain in Supabase for old data, but Plan A display logic ignores them for totals. Missing `Lunas` rows already mean unpaid.

Known database hygiene note:

```txt
Supabase may contain duplicate unique indexes on tagihan_listrik(kamar_id, bulan, tahun).
Do not add another duplicate index.
If cleanup is requested, keep one uniqueness rule and drop only the duplicate after explicit approval.
```
## Electricity Period Rule

Electricity payment is monthly. The payment period is always:

```txt
tanggal 1 sampai tanggal 5 setiap bulan
```

Do not create a new table for every month. Each month is represented as rows inside `tagihan_listrik`.

## Future Month Display Rule

Use the same Plan A derivation for any selected month/year, including future periods.

Do not mask future rows with `Periode belum berjalan`. The Bulanan Listrik page should show occupied rooms from `kamar`, overlay matching `Lunas` payment rows from `tagihan_listrik`, and treat missing `Lunas` rows as `Belum Bayar`.

## Electricity Display Logic

Database status values stay simple:

```txt
Lunas
Belum Bayar
```

The dashboard may calculate display labels:

```txt
If status_bayar = "Belum Bayar" and today is after tanggal 5 of the selected month:
  show "Telat Bayar"

If status_bayar = "Belum Bayar" and today is still within tanggal 1-5:
  show "Belum Bayar"

If status_bayar = "Lunas" and tanggal_bayar is after tanggal 5:
  show "Lunas Telat"

If status_bayar = "Lunas" and tanggal_bayar is on or before tanggal 5:
  show "Lunas Tepat Waktu"
```

Do not store `Telat Bayar`, `Lunas Telat`, or `Lunas Tepat Waktu` as database values unless explicitly instructed.

## Tenant Document / Foto KTP Rule

KTP photos are sensitive personal data.

```txt
Do not hardcode KTP images.
Do not invent fake KTP data.
Do not store raw image files directly inside the kamar table.
```

Preferred model:

```txt
Supabase Storage stores the KTP image file
kamar.foto_ktp_path stores the storage path
```

Because access is currently protected by a simple admin passcode gate, do not expose real KTP images publicly unless storage access rules and stronger admin protection are intentionally added later.

## Access Control Rule

The production-ready direction uses a simple admin passcode gate, not OAuth.

Dashboard routes must require a signed server-side admin session before reading Supabase data. Supabase reads should happen on the server through a server-only client, not through broad anon table policies.

Required server environment variables:

```txt
MARTINOS_ADMIN_PASSCODE
MARTINOS_SESSION_SECRET
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_SUPABASE_URL
```

Do not store these values in code. Do not read, print, or modify `.env.local` unless explicitly approved.
## Environment and Secrets

Do not read, print, modify, delete, or commit:

```txt
.env
.env.local
Supabase service role keys
OpenRouter keys
WhatsApp/Baileys credentials
auth_info folders
baileys_auth folders
session folders
private production credentials
```

Dashboard server reads should use the server-only Supabase admin client in:

```txt
lib/supabase-admin.ts
```

Do not expose the service-role key to browser/client code.

Use the frontend Supabase client only for public-key client flows when explicitly needed:

```txt
lib/supabase.ts
```

Never ask for the Supabase `service_role` key unless the task explicitly requires backend/admin operations and the approval protocol has been completed.

## Data Mismatch Rule

If the dashboard cannot show data, do not silently replace it with fake hardcoded data.

Report actual problems clearly:

```txt
Missing expected column
Wrong column name
No rows for selected bulan/tahun
Supabase query error
RLS/policy issue
Join relationship issue
Unexpected status_bayar value
Unexpected metode_bayar value
Missing migration needed
```

## Sidebar Navigation

Keep sidebar simple. Allowed navigation:

```txt
Dashboard
Bulanan Listrik
```

## Agent Risk Classification

Classify each task before acting.

SAFE tasks may proceed after inspection:

```txt
typo fix
small UI polish inside existing scoped pages
read-only explanation
test-only change
small refactor preserving behavior
lint/build fix related to the current task
```

NEEDS CONFIRMATION tasks require asking first:

```txt
business flow changes
Supabase schema or migration changes
payment logic changes
auth or role behavior
WhatsApp behavior
admin verification flow
tenant identity or registration behavior
sensitive tenant data display
new route/page/navigation/feature scope
```

BLOCKED tasks require explicit approval:

```txt
reading, printing, editing, or deleting .env or .env.local
reading, printing, editing, or deleting auth/session/credential folders
Supabase production writes
payment status updates
real WhatsApp outbound messages or broadcasts
destructive file commands
destructive database migrations
deployment or production configuration changes
```

## Required Approval Format

Whenever approval is needed to run a command, edit protected files, access network, install packages, touch secrets, change production data, deploy, or do anything risky, use this exact format:

```txt
1. What I want to do:
   Explain the action in simple beginner-friendly language.

2. Why I need to do it:
   Explain the reason and what problem it solves.

3. Exact command or action:
   Show the command/file operation/API action.

4. What it can affect:
   Mention files, folders, database, network, secrets, Git, or deployment if relevant.

5. Risk level:
   Low / Medium / High.

6. My recommendation:
   Say whether to approve it, reject it, or approve only once.

Do you approve me to do this one time?
```

Never ask for approval with only raw terminal syntax. Never hide the exact command or action.

## Clarification Protocol

If a prompt is vague, do not invent requirements.

```txt
1. Inspect relevant repo files first.
2. Compare the request with this AGENTS.md.
3. If the task is SAFE, choose the smallest repo-consistent interpretation and state the assumption.
4. If the task is NEEDS CONFIRMATION or BLOCKED, ask before editing.
```

Ask one decision question at a time unless the decisions cannot be separated.

## Hallucination Prevention Rules

Do not invent:

```txt
new Supabase tables outside this contract
new Supabase columns outside this contract
new user roles
new payment states
new WhatsApp commands
new public or calon penghuni flows
new auth system
new navigation items
fake tenant data
fake KTP paths
fake successful database writes
```

## Coding Style

Prefer clear TypeScript types, small helper functions, direct Supabase queries, simple Tailwind styling, loading states, error states, and empty states.

Avoid overengineering, unnecessary libraries, scope creep, silent fake fallback data, and schema drift.

## After Making Changes

Run when available:

```bash
npm run lint
npm run build
```

After changes, report:

```txt
files changed
risk classification used
what changed
what was intentionally not changed
checks/tests run
manual verification still needed
```




