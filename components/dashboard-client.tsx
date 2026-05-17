"use client";

import {
  Banknote,
  Building2,
  Calendar,
  House,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

export type Kamar = {
  id: number;
  namaGedung: string;
  nomorKamar: string;
  statusKamar: "Terisi" | "Kosong";
  namaPenyewa: string;
  hpPenyewa: string;
  namaOrtu: string;
  hpOrtu: string;
  umur: number | null;
  alamat: string;
  totalSewa: number;
  jumlahDibayar: number;
  tanggalMasuk: string | null;
  tanggalKeluar: string | null;
};

function formatTanggal(nilai: string | null) {
  if (!nilai) return "-";

  const tanggal = new Date(nilai);
  if (Number.isNaN(tanggal.getTime())) return nilai;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(tanggal);
}

function formatRupiah(nilai: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

export function DashboardClient({
  kamar,
  pesanError,
}: {
  kamar: Kamar[];
  pesanError: string;
}) {
  const daftarGedung = useMemo(
    () => Array.from(new Set(kamar.map((item) => item.namaGedung))).sort(),
    [kamar],
  );
  const [gedungAktif, setGedungAktif] = useState(daftarGedung[0] ?? "");
  const [kamarTerpilih, setKamarTerpilih] = useState<Kamar | null>(null);

  const gedungAktifFinal = daftarGedung.includes(gedungAktif)
    ? gedungAktif
    : daftarGedung[0] ?? "";

  const kamarGedungAktif = kamar.filter(
    (item) => item.namaGedung === gedungAktifFinal,
  );
  const jumlahTerisi = kamarGedungAktif.filter(
    (item) => item.statusKamar === "Terisi",
  ).length;
  const totalSisaSewa = kamar.reduce(
    (total, item) => total + Math.max(item.totalSewa - item.jumlahDibayar, 0),
    0,
  );

  return (
    <>
      <header className="flex min-h-16 items-center justify-between border-b border-border px-4 py-4 sm:px-6">
        <div>
          <p className="text-sm font-medium text-slate-500">Dashboard</p>
          <h1 className="text-xl font-semibold text-slate-900">Data Kamar dan Penghuni</h1>
        </div>
      </header>

      <div className="w-full flex-1 space-y-6 p-4 sm:p-6">
        {pesanError ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {pesanError}
          </div>
        ) : null}

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Total Kamar</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{kamar.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Kamar Terisi</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {kamar.filter((item) => item.statusKamar === "Terisi").length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">Sisa Pembayaran Sewa</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {formatRupiah(totalSisaSewa)}
            </p>
          </div>
        </section>

        <div className="flex flex-wrap gap-2">
          {daftarGedung.map((namaGedung) => {
            const aktif = namaGedung === gedungAktifFinal;
            return (
              <button
                key={namaGedung}
                type="button"
                onClick={() => setGedungAktif(namaGedung)}
                className={`rounded-md border px-4 py-2 text-sm font-semibold transition ${
                  aktif
                    ? "border-primary-600 bg-primary-600 text-white"
                    : "border-border bg-white text-slate-600 hover:border-primary-600 hover:text-primary-700"
                }`}
              >
                {namaGedung}
              </button>
            );
          })}
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900">
              {gedungAktifFinal || "Data Kamar"}
            </h2>
            {gedungAktifFinal ? (
              <p className="text-sm text-slate-500">
                {jumlahTerisi} dari {kamarGedungAktif.length} kamar terisi
              </p>
            ) : null}
          </div>

          {kamarGedungAktif.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Belum ada data kamar.
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {kamarGedungAktif.map((item) => {
              const kosong = item.statusKamar === "Kosong";

              return (
                <article
                  key={item.id}
                  className={`rounded-lg border p-4 shadow-sm ${
                    kosong
                      ? "border-slate-200 bg-slate-50 text-slate-500"
                      : "border-border bg-white text-slate-700"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        Kamar {item.nomorKamar}
                      </h3>
                      <p className="mt-1 text-sm">{item.namaPenyewa}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        kosong
                          ? "bg-slate-200 text-slate-600"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {item.statusKamar}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setKamarTerpilih(item)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-primary-600 px-3 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-100"
                  >
                    <House className="h-4 w-4" />
                    Lihat Detail
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {kamarTerpilih ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-4 w-full max-w-xl rounded-xl bg-white p-4 shadow-xl sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-100 p-2.5 text-blue-600">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Kamar {kamarTerpilih.nomorKamar}
                  </h2>
                  <p className="text-sm text-slate-500">{kamarTerpilih.namaGedung}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setKamarTerpilih(null)}
                className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
                Tutup
              </button>
            </div>

            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
              <div className="flex gap-3 p-4">
                <User className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Penghuni</p>
                  <p className="text-sm text-slate-600">{kamarTerpilih.namaPenyewa}</p>
                </div>
              </div>
              <div className="flex gap-3 p-4">
                <Phone className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Kontak</p>
                  <p className="text-sm text-slate-600">HP penghuni: {kamarTerpilih.hpPenyewa}</p>
                  <p className="text-sm text-slate-600">
                    Orang tua: {kamarTerpilih.namaOrtu} ({kamarTerpilih.hpOrtu})
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4">
                <Calendar className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Tanggal Tinggal</p>
                  <p className="text-sm text-slate-600">
                    Masuk: {formatTanggal(kamarTerpilih.tanggalMasuk)}
                  </p>
                  <p className="text-sm text-slate-600">
                    Keluar: {formatTanggal(kamarTerpilih.tanggalKeluar)}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4">
                <Banknote className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Pembayaran Sewa</p>
                  <p className="text-sm text-slate-600">
                    Total sewa: {formatRupiah(kamarTerpilih.totalSewa)}
                  </p>
                  <p className="text-sm text-slate-600">
                    Dibayar: {formatRupiah(kamarTerpilih.jumlahDibayar)}
                  </p>
                  <p className="text-sm text-slate-600">
                    Sisa:{" "}
                    {formatRupiah(
                      Math.max(
                        kamarTerpilih.totalSewa - kamarTerpilih.jumlahDibayar,
                        0,
                      ),
                    )}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Alamat</p>
                  <p className="text-sm text-slate-600">{kamarTerpilih.alamat}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Umur: {kamarTerpilih.umur ?? "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
