import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { setComplaintStatus } from "../../../../lib/db";

export async function POST(req) {
  const url = new URL(req.url);
  if (!(await isAdmin())) {
    return NextResponse.redirect(new URL("/admin/login", url), 303);
  }
  const form = await req.formData();
  const id = String(form.get("id") || "");
  const status = String(form.get("status") || "Open");
  if (id) await setComplaintStatus(id, status);
  return NextResponse.redirect(new URL("/admin/complaints?done=1", url), 303);
}
