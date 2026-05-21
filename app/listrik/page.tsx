import { ListrikClient, type TagihanListrik } from "@/components/listrik-client";
import { buildElectricityRows } from "@/lib/electricity-billing.mjs";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type StatusBayar = "Lunas" | "Belum Bayar";

type TagihanListrikRow = {
  id: number;
  kamar_id: number;
  bulan: number;
  tahun: number;
  status_bayar: StatusBayar;
  metode_bayar: string | null;
  tanggal_bayar: string | null;
};

type KamarRow = {
  id: number;
  nomor_kamar: string;
  nama_penyewa: string | null;
  gedung:
    | {
        nama: string;
      }
    | {
        nama: string;
      }[]
    | null;
};

function periodeSekarang() {
  const tanggal = new Date();
  return {
    bulan: tanggal.getMonth() + 1,
    tahun: tanggal.getFullYear(),
  };
}

function ambilNilaiParam(nilai: string | string[] | undefined) {
  return Array.isArray(nilai) ? nilai[0] : nilai;
}

function ambilPeriodeDipilih(searchParams: {
  [key: string]: string | string[] | undefined;
}) {
  const periodeDefault = periodeSekarang();
  const bulanParam = Number(ambilNilaiParam(searchParams.bulan));
  const tahunParam = Number(ambilNilaiParam(searchParams.tahun));

  return {
    bulan: Number.isInteger(bulanParam) && bulanParam >= 1 && bulanParam <= 12
      ? bulanParam
      : periodeDefault.bulan,
    tahun: Number.isInteger(tahunParam) && tahunParam >= 2000
      ? tahunParam
      : periodeDefault.tahun,
  };
}

function formatTanggalHariIni() {
  const tanggal = new Date();
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
  const hari = String(tanggal.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
}


export default async function ListrikPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdminSession();
  const supabase = getSupabaseAdminClient();
  const { bulan, tahun } = ambilPeriodeDipilih(await searchParams);
  const [kamarResult, tagihanResult] = await Promise.all([
    supabase
      .from("kamar")
      .select("id, nomor_kamar, nama_penyewa, gedung:gedung_id(nama)")
      .eq("status_kamar", "Terisi")
      .order("nomor_kamar", { ascending: true }),
    supabase
      .from("tagihan_listrik")
      .select("id, kamar_id, bulan, tahun, status_bayar, metode_bayar, tanggal_bayar")
      .eq("bulan", bulan)
      .eq("tahun", tahun)
      .eq("status_bayar", "Lunas"),
  ]);

  const tagihan: TagihanListrik[] = buildElectricityRows({
    rooms: (kamarResult.data ?? []) as KamarRow[],
    paidBills: (tagihanResult.data ?? []) as TagihanListrikRow[],
    bulan,
    tahun,
  });

  const pesanError =
    kamarResult.error || tagihanResult.error
      ? "Gagal mengambil data tagihan listrik dari Supabase."
      : "";

  return (
    <ListrikClient
      bulan={bulan}
      tahun={tahun}
      tagihan={tagihan}
      tanggalHariIni={formatTanggalHariIni()}
      pesanError={pesanError}
    />
  );
}
