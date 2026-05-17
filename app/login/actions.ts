"use server";

import { redirect } from "next/navigation";
import { startAdminSession, verifyAdminPasscode } from "@/lib/admin-auth";

export async function loginAction(formData: FormData) {
  const passcode = String(formData.get("passcode") ?? "");

  if (!verifyAdminPasscode(passcode)) {
    redirect("/login?error=1");
  }

  await startAdminSession();
  redirect("/");
}
