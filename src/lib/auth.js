import crypto from "crypto";
import { cookies } from "next/headers";

function secret() {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSWORD_HASH ||
    process.env.ADMIN_PASSWORD ||
    "fiberon-dev-secret-change-me"
  );
}
function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}
function makeToken(subject, days) {
  const exp = Date.now() + days * 86400000;
  const payload = `${subject}.${exp}`;
  return `${payload}.${sign(payload)}`;
}
function verifyToken(token, subjectPrefix) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length < 3) return null;
  const sig = parts.pop();
  const exp = Number(parts.pop());
  const subject = parts.join(".");
  if (!subject.startsWith(subjectPrefix)) return null;
  if (!exp || exp < Date.now()) return null;
  const expected = sign(`${subject}.${exp}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return subject;
}

// Admin password: prefer ADMIN_PASSWORD_HASH (sha256 hex of the password).
// ADMIN_PASSWORD (plain, server env only) also works for simplicity.
export function checkAdminPassword(input) {
  if (!input) return false;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  const plain = process.env.ADMIN_PASSWORD;
  if (!hash && !plain) return false; // not configured -> nobody can log in
  const candidate = hash
    ? crypto.createHash("sha256").update(input).digest("hex")
    : input;
  const expected = hash || plain;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD);
}

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
export async function setAdminCookie() {
  (await cookies()).set("fiberon_admin", makeToken("admin", 7), {
    ...COOKIE_OPTS,
    maxAge: 7 * 86400,
  });
}
export async function clearAdminCookie() {
  (await cookies()).delete("fiberon_admin");
}
export async function isAdmin() {
  const token = (await cookies()).get("fiberon_admin")?.value;
  return verifyToken(token, "admin") === "admin";
}
export async function setCustomerCookie(customerId) {
  (await cookies()).set("fiberon_customer", makeToken(`customer:${customerId}`, 30), {
    ...COOKIE_OPTS,
    maxAge: 30 * 86400,
  });
}
export async function clearCustomerCookie() {
  (await cookies()).delete("fiberon_customer");
}
export async function currentCustomerId() {
  const token = (await cookies()).get("fiberon_customer")?.value;
  const subject = verifyToken(token, "customer:");
  return subject ? subject.slice("customer:".length) : null;
}
