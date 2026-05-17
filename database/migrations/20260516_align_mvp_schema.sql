-- Align existing Supabase database with the intended Kos Martinos OS MVP schema.
-- Review manually before running in Supabase SQL Editor.

ALTER TABLE kamar
  ADD COLUMN IF NOT EXISTS total_sewa NUMERIC NOT NULL DEFAULT 0 CHECK (total_sewa >= 0),
  ADD COLUMN IF NOT EXISTS jumlah_dibayar NUMERIC NOT NULL DEFAULT 0 CHECK (jumlah_dibayar >= 0),
  ADD COLUMN IF NOT EXISTS foto_ktp_path TEXT;

ALTER TABLE tagihan_listrik
  ADD COLUMN IF NOT EXISTS metode_bayar TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'tagihan_listrik_metode_bayar_check'
  ) THEN
    ALTER TABLE tagihan_listrik
      ADD CONSTRAINT tagihan_listrik_metode_bayar_check
      CHECK (metode_bayar IN ('Transfer Bank', 'Tunai'));
  END IF;
END $$;
