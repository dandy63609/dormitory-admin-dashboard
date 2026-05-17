import { redirect } from "next/navigation";
import { isAdminAuthenticated, isAdminPasscodeConfigured } from "@/lib/admin-auth";
import { loginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  if (await isAdminAuthenticated()) {
    redirect("/");
  }

  const params = await searchParams;
  const hasError = params.error === "1";
  const configured = isAdminPasscodeConfigured();

  return (
    <div className="flex min-h-full flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <p className="text-sm font-medium text-slate-500">Kos Martinos OS</p>
          <h1 className="mt-1 text-xl font-semibold text-slate-900">Admin Passcode</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Masukkan passcode admin untuk membuka dashboard.
          </p>
        </div>

        {!configured ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Server belum dikonfigurasi. Set `MARTINOS_ADMIN_PASSCODE`,
            `MARTINOS_SESSION_SECRET`, dan `SUPABASE_SERVICE_ROLE_KEY` di environment server.
          </div>
        ) : (
          <form action={loginAction} className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">
                Passcode
              </span>
              <input
                name="passcode"
                type="password"
                autoComplete="current-password"
                className="h-11 w-full rounded-md border border-slate-300 px-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-primary-600 focus:ring-2 focus:ring-primary-100"
                required
              />
            </label>

            {hasError ? (
              <p className="text-sm text-rose-700">Passcode tidak sesuai.</p>
            ) : null}

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-md bg-primary-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              Masuk
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
