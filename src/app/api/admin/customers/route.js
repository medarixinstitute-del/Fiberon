import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { createCustomer, getCustomer, updateCustomer } from "../../../../lib/db";

export async function POST(req) {
  const url = new URL(req.url);
  if (!(await isAdmin())) {
    return NextResponse.redirect(new URL("/admin/login", url), 303);
  }
  const form = await req.formData();
  const data = Object.fromEntries(form.entries());
  const id = String(data.id || "").trim();
  delete data.id;
  if (!String(data.full_name || "").trim()) {
    return NextResponse.redirect(new URL("/admin/customers/new", url), 303);
  }
  // If fee left blank, db layer fills it from the selected package.
  if (id && (await getCustomer(id))) {
    const updated = await updateCustomer(id, data);
    return NextResponse.redirect(
      new URL(`/admin/customers/${updated.id}?saved=1`, url),
      303
    );
  }
  const created = await createCustomer(data);
  return NextResponse.redirect(
    new URL(`/admin/customers/${created.id}?saved=1`, url),
    303
  );
}
