-- Phase 2: Skema awal untuk Kos Martinos OS

CREATE TABLE IF NOT EXISTS gedung (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS kamar (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  gedung_id BIGINT NOT NULL REFERENCES gedung(id) ON DELETE CASCADE,
  nomor_kamar TEXT NOT NULL,
  status_kamar TEXT NOT NULL CHECK (status_kamar IN ('Terisi', 'Kosong')),
  nama_penyewa TEXT,
  hp_penyewa TEXT,
  hp_ortu TEXT,
  nama_ortu TEXT,
  umur INTEGER CHECK (umur >= 0),
  alamat TEXT,
  total_sewa NUMERIC NOT NULL DEFAULT 0 CHECK (total_sewa >= 0),
  jumlah_dibayar NUMERIC NOT NULL DEFAULT 0 CHECK (jumlah_dibayar >= 0),
  tanggal_masuk DATE,
  tanggal_keluar DATE,
  foto_ktp_path TEXT,
  CONSTRAINT kamar_unique_nomor_per_gedung UNIQUE (gedung_id, nomor_kamar)
);

CREATE TABLE IF NOT EXISTS tagihan_listrik (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kamar_id BIGINT NOT NULL REFERENCES kamar(id) ON DELETE CASCADE,
  bulan SMALLINT NOT NULL CHECK (bulan BETWEEN 1 AND 12),
  tahun INTEGER NOT NULL CHECK (tahun >= 2000),
  status_bayar TEXT NOT NULL CHECK (status_bayar IN ('Lunas', 'Belum Bayar')),
  metode_bayar TEXT CHECK (metode_bayar IN ('Transfer Bank', 'Tunai')),
  tanggal_bayar DATE,
  CONSTRAINT tagihan_listrik_unique_periode UNIQUE (kamar_id, bulan, tahun)
);
