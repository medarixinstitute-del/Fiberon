import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { applyRenewal, decideRenewalRequest } from "../../../../lib/db";

export async function POST(req) {
  const url = new URL(req.url);
  if (!(await isAdmin())) {
    return NextResponse.redirect(new URL("/admin/login", url), 303);
  }
  const form = await req.formData();
  const action = String(form.get("action") || "");

  if (action === "direct") {
    const customerId = String(form.get("customer_id") || "");
    await applyRenewal(customerId, {
      mbps: Number(form.get("mbps") || 6),
      amount: form.get("amount") || "",
      method: String(form.get("method") || "Cash"),
      note: "Renewal confirmed by admin",
    });
    return NextResponse.redirect(
      new URL(`/admin/customers/${customerId}?renewed=1`, url),
      303
    );
  }

  // action = confirm | reject for a customer renewal request
  const id = String(form.get("id") || "");
  await decideRenewalRequest(id, action, String(form.get("method") || ""));
  return NextResponse.redirect(new URL("/admin/renewals?done=1", url), 303);
}
