import { NextResponse } from "next/server";
import { endAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  await endAdminSession();
  return NextResponse.redirect(new URL("/login", request.url));
}
