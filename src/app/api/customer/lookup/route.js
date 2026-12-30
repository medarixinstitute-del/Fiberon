import { NextResponse } from "next/server";
import { getCustomer } from "../../../../lib/db";
import { setCustomerCookie } from "../../../../lib/auth";
import { rateLimit, clientIp } from "../../../../lib/ratelimit";

export async function POST(req) {
  const url = new URL(req.url);
  if (!rateLimit(`lookup:${clientIp(req)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.redirect(new URL("/customer?busy=1", url), 303);
  }
  const form = await req.formData();
  let id = String(form.get("customer_id") || "").trim().toUpperCase().replace(/[\s-]/g, "");
  if (/^\d+$/.test(id)) id = `FIB${id}`;
  const customer = id ? await getCustomer(id) : null;
  if (!customer) {
    // Generic error: never reveal whether an ID exists in another form.
    return NextResponse.redirect(new URL("/customer?error=1", url), 303);
  }
  await setCustomerCookie(customer.id);
  return NextResponse.redirect(new URL("/customer/dashboard", url), 303);
}
