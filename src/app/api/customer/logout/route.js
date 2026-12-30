import { NextResponse } from "next/server";
import { clearCustomerCookie } from "../../../../lib/auth";

export async function POST(req) {
  await clearCustomerCookie();
  return NextResponse.redirect(new URL("/customer", req.url), 303);
}
