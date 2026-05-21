export function getRelation(item) {
  if (Array.isArray(item)) return item[0] ?? null;
  return item ?? null;
}

export function buildElectricityRows({ rooms, paidBills, bulan, tahun }) {
  const paidByRoomId = new Map(
    (paidBills ?? []).map((item) => [String(item.kamar_id), item]),
  );

  return (rooms ?? []).map((room, index) => {
    const building = getRelation(room.gedung);
    const payment = paidByRoomId.get(String(room.id));
    const roomIdNumber = Number(room.id);
    const placeholderId = Number.isFinite(roomIdNumber) ? -roomIdNumber : -(index + 1);

    return {
      id: payment?.id ?? placeholderId,
      bulan,
      tahun,
      statusBayar: payment ? "Lunas" : "Belum Bayar",
      metodeBayar: payment?.metode_bayar ?? "-",
      tanggalBayar: payment?.tanggal_bayar ?? null,
      nomorKamar: room.nomor_kamar,
      namaPenyewa: room.nama_penyewa ?? "-",
      namaGedung: building?.nama ?? "Tanpa Gedung",
    };
  });
}
