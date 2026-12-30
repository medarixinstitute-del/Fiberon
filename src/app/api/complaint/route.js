import { NextResponse } from "next/server";
import { createComplaint, getCustomer } from "../../../lib/db";
import { rateLimit, clientIp } from "../../../lib/ratelimit";

export async function POST(req) {
  const url = new URL(req.url);
  if (!rateLimit(`complaint:${clientIp(req)}`, 10, 10 * 60 * 1000)) {
    return NextResponse.redirect(new URL("/complaint?busy=1", url), 303);
  }
  const form = await req.formData();
  let id = String(form.get("customer_id") || "").trim().toUpperCase().replace(/[\s-]/g, "");
  if (/^\d+$/.test(id)) id = `FIB${id}`;
  const type = String(form.get("type") || "Other");
  const message = String(form.get("message") || "").trim();
  const contactPhone = String(form.get("contact_phone") || "").trim();

  const customer = id ? await getCustomer(id) : null;
  // Generic error: never reveal whether an ID exists.
  if (!customer || !message) {
    return NextResponse.redirect(new URL("/complaint?error=1", url), 303);
  }
  await createComplaint({
    customer_id: customer.id,
    type,
    message,
    contact_phone: contactPhone,
  });
  return NextResponse.redirect(new URL("/complaint?sent=1", url), 303);
}
