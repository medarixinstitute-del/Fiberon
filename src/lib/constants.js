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
