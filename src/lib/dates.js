export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
export function toISODate(v) {
  if (!v) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).slice(0, 10);
}
export function fmtDate(v) {
  const iso = toISODate(v);
  if (!iso) return "Not set yet";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
export function daysRemaining(deadline) {
  const iso = toISODate(deadline);
  if (!iso) return null;
  const ms = new Date(iso + "T00:00:00") - new Date(todayISO() + "T00:00:00");
  return Math.round(ms / 86400000);
}
// Extend by one calendar month from the later of current deadline / today.
export function extendedDeadline(currentDeadline) {
  const base =
    currentDeadline && toISODate(currentDeadline) > todayISO()
      ? toISODate(currentDeadline)
      : todayISO();
  const d = new Date(base + "T00:00:00");
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}
export function customerStatus(c) {
  if ((c.status || "").toLowerCase() === "inactive") return "Inactive";
  const days = daysRemaining(c.deadline_date);
  if (days === null) return "Deadline not set";
  if (days < 0) return "Expired";
  if (days <= 7) return "Expiring soon";
  return "Active";
}
export function money(n) {
  return "Rs. " + Number(n || 0).toLocaleString("en-PK");
}
