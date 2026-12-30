import { NextResponse } from "next/server";
import { checkAdminPassword, setAdminCookie } from "../../../../lib/auth";
import { rateLimit, clientIp } from "../../../../lib/ratelimit";

export async function POST(req) {
  const url = new URL(req.url);
  if (!rateLimit(`admin-login:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.redirect(new URL("/admin/login?busy=1", url), 303);
  }
  const form = await req.formData();
  const password = String(form.get("password") || "");
  if (!checkAdminPassword(password)) {
    return NextResponse.redirect(new URL("/admin/login?error=1", url), 303);
  }
  await setAdminCookie();
  return NextResponse.redirect(new URL("/admin", url), 303);
}
