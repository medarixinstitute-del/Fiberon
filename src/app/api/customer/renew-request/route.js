import { NextResponse } from "next/server";
import { currentCustomerId } from "../../../../lib/auth";
import { createRenewalRequest, getCustomer } from "../../../../lib/db";
import { rateLimit, clientIp } from "../../../../lib/ratelimit";

export async function POST(req) {
  const url = new URL(req.url);
  const id = await currentCustomerId();
  if (!id) return NextResponse.redirect(new URL("/customer", url), 303);
  if (!rateLimit(`renew:${clientIp(req)}:${id}`, 5, 60 * 60 * 1000)) {
    return NextResponse.redirect(new URL("/customer/dashboard", url), 303);
  }
  const customer = await getCustomer(id);
  if (!customer) return NextResponse.redirect(new URL("/customer?error=1", url), 303);
  const form = await req.formData();
  const mbps = Number(form.get("mbps") || customer.package_mbps);
  const method = String(form.get("method") || "");
  await createRenewalRequest(customer.id, mbps, method);
  return NextResponse.redirect(
    new URL(`/customer/renew?mbps=${mbps}&done=1`, url),
    303
  );
}
