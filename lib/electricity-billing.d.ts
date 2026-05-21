export type ElectricityRoom = {
  id: number | string;
  nomor_kamar: string;
  nama_penyewa: string | null;
  gedung: { nama: string } | { nama: string }[] | null;
};

export type ElectricityPaidBill = {
  id: number;
  kamar_id: number | string;
  metode_bayar: string | null;
  tanggal_bayar: string | null;
};

export type ElectricityRow = {
  id: number;
  bulan: number;
  tahun: number;
  statusBayar: "Lunas" | "Belum Bayar";
  metodeBayar: string;
  tanggalBayar: string | null;
  nomorKamar: string;
  namaPenyewa: string;
  namaGedung: string;
};

export function getRelation<T>(item: T | T[] | null): T | null;

export function buildElectricityRows(input: {
  rooms: ElectricityRoom[];
  paidBills: ElectricityPaidBill[];
  bulan: number;
  tahun: number;
}): ElectricityRow[];
