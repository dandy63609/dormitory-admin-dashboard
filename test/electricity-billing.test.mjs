import test from "node:test";
import assert from "node:assert/strict";
import { buildElectricityRows } from "../lib/electricity-billing.mjs";

function rooms(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    nomor_kamar: `M1-${String(index + 1).padStart(3, "0")}`,
    nama_penyewa: `Tenant ${index + 1}`,
    gedung: { nama: "Martinos 1" },
  }));
}

test("electricity rows derive unpaid tenants from occupied rooms minus paid rows", () => {
  const oldUnpaidRows = [
    {
      id: 999,
      kamar_id: 6,
      status_bayar: "Belum Bayar",
      metode_bayar: null,
      tanggal_bayar: null,
    },
  ];
  const paidRows = [
    ...[1, 2, 3, 4, 5].map((roomId) => ({
      id: 100 + roomId,
      kamar_id: roomId,
      status_bayar: "Lunas",
      metode_bayar: "Transfer Bank",
      tanggal_bayar: "2026-05-03",
    })),
  ];

  const rows = buildElectricityRows({
    rooms: rooms(12),
    paidBills: paidRows,
    bulan: 5,
    tahun: 2026,
  });

  assert.equal(oldUnpaidRows.length, 1);
  assert.equal(rows.length, 12);
  assert.equal(rows.filter((row) => row.statusBayar === "Lunas").length, 5);
  assert.equal(rows.filter((row) => row.statusBayar === "Belum Bayar").length, 7);
  assert.equal(rows.find((row) => row.nomorKamar === "M1-006").statusBayar, "Belum Bayar");
});
