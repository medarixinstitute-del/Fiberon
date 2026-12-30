export const PACKAGES = [
  { mbps: 6, fee: 2200, name: "Basic" },
  { mbps: 10, fee: 3200, name: "Standard", popular: true },
  { mbps: 15, fee: 4700, name: "Premium" },
];
export const WHATSAPP_DISPLAY = "0345-6872272";
export const WHATSAPP_NUMBER = "923456872272";
export function waLink(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
export function packageByMbps(mbps) {
  return PACKAGES.find((p) => p.mbps === Number(mbps)) || PACKAGES[0];
}

// Normalize a Pakistani phone number to international digits for wa.me links.
// 03xx-xxxxxxx -> 923xxxxxxxxx, +92/92 already kept, spaces/dashes stripped.
export function normalizePhone(phone) {
  let digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0092")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = "92" + digits.slice(1);
  else if (digits.length === 10 && digits.startsWith("3")) digits = "92" + digits;
  return digits;
}
export function customerWaLink(phone, text) {
  const number = normalizePhone(phone);
  if (!number) return "";
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
