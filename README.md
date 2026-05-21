# Kos Martinos OS

Kos Martinos OS is the read-side admin dashboard for Martinos Kos room and electricity payment data. Supabase remains the source of truth, and the WhatsApp bot or manual admin process is responsible for writing payment records.

## Electricity Billing Contract

- `kamar.status_kamar = 'Terisi'` defines who is expected to pay electricity each month.
- `tagihan_listrik` is a payment record table, not a monthly invoice checklist.
- A `tagihan_listrik` row with `status_bayar = 'Lunas'` means the tenant paid for that period.
- No `Lunas` row for an occupied room and period means the tenant is treated as `Belum Bayar`.
- Electricity totals are derived as occupied rooms minus paid payment rows.

## Environment

Required server environment variables:

```env
MARTINOS_ADMIN_PASSCODE=
MARTINOS_SESSION_SECRET=
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Do not expose `SUPABASE_SERVICE_ROLE_KEY` to browser code. This dashboard reads Supabase through server-rendered routes using the server-only admin client.

## Development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pre-Push Checks

Run:

```bash
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

`next build` may need network access because `app/layout.tsx` uses `next/font` to fetch Geist and Geist Mono from Google Fonts.

## Database Notes

The intended MVP schema is documented in `database/schema.sql`.

Do not run schema changes, migrations, Supabase writes, or cleanup from this dashboard unless explicitly approved. Existing `Belum Bayar` rows may remain in Supabase, but dashboard totals only count `Lunas` rows as paid.
