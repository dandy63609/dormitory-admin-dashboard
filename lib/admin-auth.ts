import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_SESSION_COOKIE = "martinos_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;
const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

function sessionSecret() {
  return process.env.MARTINOS_SESSION_SECRET ?? process.env.MARTINOS_ADMIN_PASSCODE ?? "";
}

function signSession(issuedAt: string) {
  const secret = sessionSecret();

  if (!secret) return "";

  return createHmac("sha256", secret).update(issuedAt).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) return false;

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function createSessionValue() {
  const issuedAt = String(Date.now());
  return `v1.${issuedAt}.${signSession(issuedAt)}`;
}

function isValidSession(value: string | undefined) {
  if (!value) return false;

  const [version, issuedAt, signature] = value.split(".");
  if (version !== "v1" || !issuedAt || !signature) return false;

  const issuedAtMs = Number(issuedAt);
  if (!Number.isFinite(issuedAtMs)) return false;
  if (Date.now() - issuedAtMs > SESSION_MAX_AGE_MS) return false;

  const expectedSignature = signSession(issuedAt);
  if (!expectedSignature) return false;

  return safeEqual(signature, expectedSignature);
}

export function isAdminPasscodeConfigured() {
  return Boolean(process.env.MARTINOS_ADMIN_PASSCODE && sessionSecret());
}

export function verifyAdminPasscode(passcode: string) {
  const expectedPasscode = process.env.MARTINOS_ADMIN_PASSCODE;

  if (!expectedPasscode) return false;

  return safeEqual(passcode, expectedPasscode);
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  return isValidSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function requireAdminSession() {
  if (!(await isAdminAuthenticated())) {
    redirect("/login");
  }
}

export async function startAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, createSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function endAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
