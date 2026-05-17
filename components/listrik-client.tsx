"use client";

import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";

export type TagihanListrik = {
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

const namaBulan = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatTanggal(nilai: string | null) {
  if (!nilai) return "-";

  const tanggal = parseTanggalLokal(nilai);
  if (!tanggal) return nilai;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(tanggal);
}

function parseTanggalLokal(nilai: string) {
  const [tahun, bulan, hari] = nilai.split("-").map(Number);

  if (!tahun || !bulan || !hari) return null;

  const tanggal = new Date(tahun, bulan - 1, hari);
  if (Number.isNaN(tanggal.getTime())) return null;

  return tanggal;
}

function batasBayar(bulan: number, tahun: number) {
  return new Date(tahun, bulan - 1, 5);
}

function setelahBatasBayar(tanggal: Date, bulan: number, tahun: number) {
  return tanggal.getTime() > batasBayar(bulan, tahun).getTime();
}

function statusTampilan(
  item: TagihanListrik,
  tanggalHariIni: string,
  periodeBelumBerjalan = false,
) {
  if (periodeBelumBerjalan) {
    return {
      label: "Periode belum berjalan",
      warna: "bg-blue-100 text-blue-700",
      icon: CalendarDays,
    };
  }
  const hariIni = parseTanggalLokal(tanggalHariIni) ?? new Date();

  if (item.statusBayar === "Belum Bayar") {
    return setelahBatasBayar(hariIni, item.bulan, item.tahun)
      ? {
          label: "Telat Bayar",
          warna: "bg-rose-100 text-rose-700",
          icon: AlertCircle,
        }
      : {
          label: "Belum Bayar",
          warna: "bg-amber-100 text-amber-700",
          icon: AlertCircle,
        };
  }

  const tanggalBayar = item.tanggalBayar ? parseTanggalLokal(item.tanggalBayar) : null;

  if (!tanggalBayar) {
    return {
      label: "Lunas",
      warna: "bg-emerald-100 text-emerald-700",
      icon: CheckCircle2,
    };
  }

  return setelahBatasBayar(tanggalBayar, item.bulan, item.tahun)
    ? {
        label: "Lunas Telat",
        warna: "bg-amber-100 text-amber-700",
        icon: CheckCircle2,
      }
    : {
        label: "Lunas Tepat Waktu",
        warna: "bg-emerald-100 text-emerald-700",
        icon: CheckCircle2,
      };
}

export function ListrikClient({
  bulan,
  tahun,
  tagihan,
  tanggalHariIni,
  periodeBelumBerjalan,
  pesanError,
}: {
  bulan: number;
  tahun: number;
  tagihan: TagihanListrik[];
  tanggalHariIni: string;
  periodeBelumBerjalan: boolean;
  pesanError: string;
}) {
  const tagihanPerGedung = useMemo(() => {
    const daftar = new Map<string, TagihanListrik[]>();

    for (const item of tagihan) {
      const tagihanGedung = daftar.get(item.namaGedung) ?? [];
      tagihanGedung.push(item);
      daftar.set(item.namaGedung, tagihanGedung);
    }

    return Array.from(daftar.entries())
      .map(([namaGedung, data]) => ({
        namaGedung,
        data: data.sort((a, b) => a.nomorKamar.localeCompare(b.nomorKamar)),
      }))
      .sort((a, b) => a.namaGedung.localeCompare(b.namaGedung));
  }, [tagihan]);

  const [gedungTerbuka, setGedungTerbuka] = useState(
    tagihanPerGedung[0]?.namaGedung ?? "",
  );
  const gedungTerbukaFinal = tagihanPerGedung.some(
    (gedung) => gedung.namaGedung === gedungTerbuka,
  )
    ? gedungTerbuka
    : tagihanPerGedung[0]?.namaGedung ?? "";
  const totalLunas = periodeBelumBerjalan
    ? 0
    : tagihan.filter((item) => item.statusBayar === "Lunas").length;
  const totalBelumBayar = periodeBelumBerjalan ? 0 : tagihan.length - totalLunas;
  const totalTelatBayar = periodeBelumBerjalan
    ? 0
    : tagihan.filter(
        (item) => statusTampilan(item, tanggalHariIni).label === "Telat Bayar",
      ).length;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
      <main className="mx-auto max-w-6xl space-y-5">
        <header>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Bulanan Listrik
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Status pembayaran listrik {namaBulan[bulan - 1]} {tahun}
            </p>
          </div>
        </header>

        {pesanError ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {pesanError}
          </div>
        ) : null}

        {periodeBelumBerjalan ? (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            Periode belum berjalan. Data tagihan yang sudah ada tetap ditampilkan, tetapi belum dihitung sebagai aktif, belum bayar, atau telat bayar.
          </div>
        ) : null}

        <section className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
          <div className="flex gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-amber-500 text-amber-600">
              <CircleAlert className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-amber-900">
                  Periode dan Tenggat
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-800">
                  Pembayaran dilakukan setiap tanggal 1 - 5 pada setiap bulan, lewat
                  dari situ maka dianggap telat.
                </p>
              </div>

              <form method="GET" className="flex flex-wrap items-end gap-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-600">
                    Bulan
                  </span>
                  <select
                    name="bulan"
                    defaultValue={bulan}
                    className="h-11 min-w-44 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 shadow-sm"
                  >
                    {namaBulan.map((nama, index) => (
                      <option key={nama} value={index + 1}>
                        {nama}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-600">
                    Tahun
                  </span>
                  <input
                    name="tahun"
                    type="number"
                    min="2000"
                    defaultValue={tahun}
                    className="h-11 w-36 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 shadow-sm"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
                >
                  Tampilkan
                </button>
              </form>

              <div className="border-t border-amber-200 pt-4">
                <div className="flex items-center gap-3 text-sm text-slate-700">
                  <CalendarDays className="h-5 w-5 text-slate-500" />
                  <p>
                    Periode aktif:{" "}
                    <span className="font-semibold text-slate-900">
                      1 - 5 {namaBulan[bulan - 1]} {tahun}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <Zap className="h-5 w-5 text-slate-500" />
              <p className="text-sm text-slate-500">Total Tagihan</p>
            </div>
            <p className="text-2xl font-semibold text-slate-900">{tagihan.length}</p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <p className="text-sm text-slate-500">Lunas</p>
            </div>
            <p className="text-2xl font-semibold text-slate-900">{totalLunas}</p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600" />
              <p className="text-sm text-slate-500">Belum Bayar / Telat</p>
            </div>
            <p className="text-2xl font-semibold text-slate-900">
              {totalBelumBayar}
            </p>
            <p className="mt-1 text-xs text-slate-500">{totalTelatBayar} telat bayar</p>
          </article>
        </section>

        <section className="space-y-3">
          {tagihanPerGedung.length === 0 ? (
            <div
              className={`rounded-lg border border-dashed p-6 text-center text-sm ${
                periodeBelumBerjalan
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-slate-300 bg-slate-50 text-slate-500"
              }`}
            >
              {periodeBelumBerjalan
                ? "Belum ada data tagihan listrik untuk periode ini, tetapi periode belum berjalan."
                : "Belum ada data tagihan listrik untuk periode ini."}
            </div>
          ) : null}

          {tagihanPerGedung.map((gedung) => {
            const terbuka = gedungTerbukaFinal === gedung.namaGedung;
            const lunas = gedung.data.filter((item) => item.statusBayar === "Lunas").length;

            return (
              <article
                key={gedung.namaGedung}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() =>
                    setGedungTerbuka((sebelumnya) =>
                      sebelumnya === gedung.namaGedung ? "" : gedung.namaGedung,
                    )
                  }
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{gedung.namaGedung}</p>
                      <p className="text-sm text-slate-500">
                        {lunas} dari {gedung.data.length} tagihan lunas
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {terbuka ? "Tutup" : "Buka"}
                  </span>
                </button>

                {terbuka ? (
                  <div className="border-t border-slate-200">
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-5 py-3 font-semibold">Kamar</th>
                            <th className="px-5 py-3 font-semibold">Penghuni</th>
                            <th className="px-5 py-3 font-semibold">Status</th>
                            <th className="px-5 py-3 font-semibold">Metode</th>
                            <th className="px-5 py-3 font-semibold">Tanggal Bayar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gedung.data.map((item) => {
                            const status = statusTampilan(
                              item,
                              tanggalHariIni,
                              periodeBelumBerjalan,
                            );
                            const IconStatus = status.icon;

                            return (
                              <tr key={item.id} className="border-t border-slate-100">
                                <td className="px-5 py-3 font-medium text-slate-800">
                                  {item.nomorKamar}
                                </td>
                                <td className="px-5 py-3 text-slate-700">
                                  {item.namaPenyewa}
                                </td>
                                <td className="px-5 py-3">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${status.warna}`}
                                  >
                                    <IconStatus className="h-3.5 w-3.5" />
                                    {status.label}
                                  </span>
                                </td>
                                <td className="px-5 py-3 text-slate-600">
                                  {item.metodeBayar}
                                </td>
                                <td className="px-5 py-3 text-slate-600">
                                  {formatTanggal(item.tanggalBayar)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}


