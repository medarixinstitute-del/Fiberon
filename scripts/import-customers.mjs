#!/usr/bin/env node
// Import customers from a local CSV file into Postgres (DATABASE_URL).
// Usage:
//   DATABASE_URL=postgres://... node scripts/import-customers.mjs /path/to/customers-import-ready.csv
// The CSV contains real customer data: keep it outside the repo, never commit it.
// (Easier alternative: use the admin panel -> Import CSV page after deploy.)
import fs from "fs";
import pg from "pg";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/import-customers.mjs <csv-file>");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Set it to your Neon/Supabase Postgres URL first.");
  process.exit(1);
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  const s = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  const clean = rows.filter((r) => r.some((c) => String(c).trim() !== ""));
  const header = clean[0].map((h) => String(h).trim().toLowerCase());
  return clean.slice(1).map((r) =>
    Object.fromEntries(header.map((h, i) => [h, String(r[i] ?? "").trim()]))
  );
}

const rows = parseCsv(fs.readFileSync(file, "utf8"));
const url = process.env.DATABASE_URL;
const pool = new pg.Pool({
  connectionString: url,
  ssl: url.includes("sslmode=require") || url.includes("neon.tech") || url.includes("supabase")
    ? { rejectUnauthorized: false }
    : undefined,
});

await pool.query(`
  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY, full_name TEXT NOT NULL DEFAULT '',
    phone_whatsapp TEXT NOT NULL DEFAULT '', location_address TEXT NOT NULL DEFAULT '',
    router_place TEXT NOT NULL DEFAULT '', package_mbps INT NOT NULL DEFAULT 6,
    monthly_fee INT NOT NULL DEFAULT 2200, panel_price INT,
    installation_date DATE, installation_charges INT, package_start_date DATE,
    deadline_date DATE, status TEXT NOT NULL DEFAULT 'Active',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`);

const FIELDS = [
  "full_name", "phone_whatsapp", "location_address", "router_place",
  "package_mbps", "monthly_fee", "panel_price", "installation_date",
  "installation_charges", "package_start_date", "deadline_date", "status", "notes",
];
let inserted = 0, updated = 0, skipped = 0;
for (const r of rows) {
  const id = String(r.customer_id || "").trim().toUpperCase();
  if (!id || !String(r.full_name || "").trim()) { skipped++; continue; }
  const vals = FIELDS.map((f) => {
    let v = r[f] ?? "";
    if (["package_mbps", "monthly_fee", "panel_price", "installation_charges"].includes(f)) {
      v = v === "" ? null : parseInt(v, 10);
    } else if (f.endsWith("_date")) {
      v = v ? String(v).slice(0, 10) : null;
    }
    return v;
  });
  if (vals[4] == null) vals[4] = 6; // package_mbps
  if (vals[5] == null) vals[5] = vals[4] === 15 ? 4700 : vals[4] === 10 ? 3200 : 2200;
  const cols = ["id", ...FIELDS];
  const ph = cols.map((_, i) => `$${i + 1}`).join(",");
  const updates = FIELDS.map((f) => `${f} = EXCLUDED.${f}`).join(", ");
  const res = await pool.query(
    `INSERT INTO customers (${cols.join(",")}) VALUES (${ph})
     ON CONFLICT (id) DO UPDATE SET ${updates}, updated_at = now()
     RETURNING (xmax = 0) AS inserted`,
    [id, ...vals]
  );
  if (res.rows[0].inserted) inserted++; else updated++;
}
console.log(`Import complete: ${inserted} inserted, ${updated} updated, ${skipped} skipped.`);
await pool.end();
