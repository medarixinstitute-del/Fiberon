import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { saveSettings, SETTING_KEYS } from "../../../../lib/db";

export async function POST(req) {
  const url = new URL(req.url);
  if (!(await isAdmin())) {
    return NextResponse.redirect(new URL("/admin/login", url), 303);
  }
  const form = await req.formData();
  const values = {};
  for (const k of SETTING_KEYS) values[k] = String(form.get(k) || "");
  await saveSettings(values);
  return NextResponse.redirect(new URL("/admin/settings?saved=1", url), 303);
}
