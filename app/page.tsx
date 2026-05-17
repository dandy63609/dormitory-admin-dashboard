import { DashboardClient, type Kamar } from "@/components/dashboard-client";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type StatusKamar = "Terisi" | "Kosong";

type KamarRow = {
  id: number;
  nomor_kamar: string;
  status_kamar: StatusKamar;
  nama_penyewa: string | null;
  hp_penyewa: string | null;
  nama_ortu: string | null;
  hp_ortu: string | null;
  umur: number | null;
  alamat: string | null;
  total_sewa: number | string;
  jumlah_dibayar: number | string;
  tanggal_masuk: string | null;
  tanggal_keluar: string | null;
  gedung:
    | {
        nama: string;
      }
    | {
        nama: string;
      }[]
    | null;
};

function ambilGedung(item: KamarRow["gedung"]) {
  if (Array.isArray(item)) return item[0] ?? null;
  return item;
}

function angkaDatabase(nilai: number | string | null | undefined) {
  const angka = Number(nilai ?? 0);
  return Number.isFinite(angka) ? angka : 0;
}

export default async function Home() {
  await requireAdminSession();
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("kamar")
    .select(
      "id, nomor_kamar, status_kamar, nama_penyewa, hp_penyewa, nama_ortu, hp_ortu, umur, alamat, total_sewa, jumlah_dibayar, tanggal_masuk, tanggal_keluar, gedung:gedung_id(nama)",
    )
    .order("nomor_kamar", { ascending: true });

  const kamar: Kamar[] = ((data ?? []) as KamarRow[]).map((item) => {
    const gedung = ambilGedung(item.gedung);

    return {
      id: item.id,
      namaGedung: gedung?.nama ?? "Tanpa Gedung",
      nomorKamar: item.nomor_kamar,
      statusKamar: item.status_kamar,
      namaPenyewa: item.nama_penyewa ?? "-",
      hpPenyewa: item.hp_penyewa ?? "-",
      namaOrtu: item.nama_ortu ?? "-",
      hpOrtu: item.hp_ortu ?? "-",
      umur: item.umur,
      alamat: item.alamat ?? "-",
      totalSewa: angkaDatabase(item.total_sewa),
      jumlahDibayar: angkaDatabase(item.jumlah_dibayar),
      tanggalMasuk: item.tanggal_masuk,
      tanggalKeluar: item.tanggal_keluar,
    };
  });

  return (
    <DashboardClient
      kamar={kamar}
      pesanError={error ? "Gagal mengambil data kamar dari Supabase." : ""}
    />
  );
}
