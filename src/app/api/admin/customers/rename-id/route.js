import { NextResponse } from "next/server";
import { isAdmin } from "../../../../../lib/auth";
import { renameCustomerId } from "../../../../../lib/db";

// Admin-only: change a customer's ID (e.g. old FIB-4821 -> FIB100).
// Payments, renewal requests and complaints move with the customer.
export async function POST(req) {
  const url = new URL(req.url);
  if (!(await isAdmin())) {
    return NextResponse.redirect(new URL("/admin/login", url), 303);
  }
  const form = await req.formData();
  const currentId = String(form.get("current_id") || "").trim();
  const newId = String(form.get("new_id") || "").trim();
  if (!currentId) {
    return NextResponse.redirect(new URL("/admin/customers", url), 303);
  }
  const result = await renameCustomerId(currentId, newId);
  if (!result.ok) {
    if (result.error === "notfound") {
      return NextResponse.redirect(new URL("/admin/customers", url), 303);
    }
    return NextResponse.redirect(
      new URL(
        `/admin/customers/${encodeURIComponent(currentId)}?iderror=${result.error}`,
        url
      ),
      303
    );
  }
  const flag = result.changed ? "idchanged" : "idsame";
  return NextResponse.redirect(
    new URL(`/admin/customers/${encodeURIComponent(result.id)}?${flag}=1`, url),
    303
  );
}
