import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { importCustomers } from "../../../../lib/db";
import { parseCsv } from "../../../../lib/csv";

export async function POST(req) {
  const url = new URL(req.url);
  if (!(await isAdmin())) {
    return NextResponse.redirect(new URL("/admin/login", url), 303);
  }
  const form = await req.formData();
  let text = String(form.get("csv_text") || "");
  const file = form.get("csv_file");
  if (file && typeof file === "object" && file.size > 0) {
    text = await file.text();
  }
  if (!text.trim()) {
    return NextResponse.redirect(new URL("/admin/import?error=empty", url), 303);
  }
  const rows = parseCsv(text);
  if (!rows.length || !("customer_id" in rows[0]) || !("full_name" in rows[0])) {
    return NextResponse.redirect(new URL("/admin/import?error=format", url), 303);
  }
  const result = await importCustomers(rows);
  const q = new URLSearchParams({
    inserted: String(result.inserted),
    updated: String(result.updated),
    skipped: String(result.skipped),
  });
  return NextResponse.redirect(new URL(`/admin/import?${q}`, url), 303);
}
