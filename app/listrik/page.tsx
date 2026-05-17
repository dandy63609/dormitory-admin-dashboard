import { ListrikClient, type TagihanListrik } from "@/components/listrik-client";
import { requireAdminSession } from "@/lib/admin-auth";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type StatusBayar = "Lunas" | "Belum Bayar";

type TagihanListrikRow = {
  id: number;
  bulan: number;
  tahun: number;
  status_bayar: StatusBayar;
  metode_bayar: string | null;
  tanggal_bayar: string | null;
  kamar:
    | {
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
      }
    | {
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
      }[]
    | null;
};

function ambilRelasi<T>(item: T | T[] | null) {
  if (Array.isArray(item)) return item[0] ?? null;
  return item;
}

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

function periodeBelumBerjalan(bulan: number, tahun: number) {
  const sekarang = periodeSekarang();
  return tahun > sekarang.tahun || (tahun === sekarang.tahun && bulan > sekarang.bulan);
}

export default async function ListrikPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdminSession();
  const supabase = getSupabaseAdminClient();
  const { bulan, tahun } = ambilPeriodeDipilih(await searchParams);
  const belumBerjalan = periodeBelumBerjalan(bulan, tahun);
  const { data, error } = belumBerjalan
    ? { data: [], error: null }
    : await supabase
        .from("tagihan_listrik")
        .select(
          "id, bulan, tahun, status_bayar, metode_bayar, tanggal_bayar, kamar:kamar_id(nomor_kamar, nama_penyewa, gedung:gedung_id(nama))",
        )
        .eq("bulan", bulan)
        .eq("tahun", tahun)
        .order("status_bayar", { ascending: true });

  const tagihan: TagihanListrik[] = ((data ?? []) as TagihanListrikRow[]).map(
    (item) => {
      const kamar = ambilRelasi(item.kamar);
      const gedung = ambilRelasi(kamar?.gedung ?? null);

      return {
        id: item.id,
        bulan: item.bulan,
        tahun: item.tahun,
        statusBayar: item.status_bayar,
        metodeBayar: item.metode_bayar ?? "-",
        tanggalBayar: item.tanggal_bayar,
        nomorKamar: kamar?.nomor_kamar ?? "-",
        namaPenyewa: kamar?.nama_penyewa ?? "-",
        namaGedung: gedung?.nama ?? "Tanpa Gedung",
      };
    },
  );

  return (
    <ListrikClient
      bulan={bulan}
      tahun={tahun}
      tagihan={tagihan}
      tanggalHariIni={formatTanggalHariIni()}
      periodeBelumBerjalan={belumBerjalan}
      pesanError={error ? "Gagal mengambil data tagihan listrik dari Supabase." : ""}
    />
  );
}
