import fs from "fs";
import path from "path";
import crypto from "crypto";
import { extendedDeadline, toISODate, todayISO, customerStatus } from "./dates";
import { packageByMbps } from "./constants";

// ---------------------------------------------------------------------------
// Data layer.
// Production: Postgres via DATABASE_URL (Neon / Supabase free tier).
// Local dev without DATABASE_URL: JSON file fallback (.local-data.json,
// gitignored) seeded with FAKE demo customers only.
// Real customer data is only ever loaded through the admin CSV import or
// scripts/import-customers.mjs — never committed to the repo.
// ---------------------------------------------------------------------------

const usePg = Boolean(process.env.DATABASE_URL);
let pool = null;
let tablesReady = null;

async function getPool() {
  if (!pool) {
    const { Pool } = await import("pg");
    const url = process.env.DATABASE_URL;
    pool = new Pool({
      connectionString: url,
      ssl:
        url.includes("sslmode=require") || url.includes("neon.tech") || url.includes("supabase")
          ? { rejectUnauthorized: false }
          : undefined,
    });
  }
  if (!tablesReady) {
    tablesReady = pool.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL DEFAULT '',
        phone_whatsapp TEXT NOT NULL DEFAULT '',
        location_address TEXT NOT NULL DEFAULT '',
        router_place TEXT NOT NULL DEFAULT '',
        package_mbps INT NOT NULL DEFAULT 6,
        monthly_fee INT NOT NULL DEFAULT 2200,
        panel_price INT,
        installation_date DATE,
        installation_charges INT,
        package_start_date DATE,
        deadline_date DATE,
        status TEXT NOT NULL DEFAULT 'Active',
        notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL REFERENCES customers(id),
        amount INT NOT NULL,
        method TEXT NOT NULL DEFAULT '',
        package_mbps INT,
        note TEXT NOT NULL DEFAULT '',
        paid_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS renewal_requests (
        id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL REFERENCES customers(id),
        package_mbps INT NOT NULL,
        amount INT NOT NULL,
        method TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        confirmed_at TIMESTAMPTZ
      );
      CREATE TABLE IF NOT EXISTS complaints (
        id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL REFERENCES customers(id),
        type TEXT NOT NULL DEFAULT 'Other',
        message TEXT NOT NULL DEFAULT '',
        contact_phone TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Open',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        resolved_at TIMESTAMPTZ
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT ''
      );
    `);
  }
  await tablesReady;
  return pool;
}

// ---- local JSON fallback ---------------------------------------------------
const LOCAL_FILE = path.join(process.cwd(), ".local-data.json");
let localCache = null;

function seedLocal() {
  const inDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  // FAKE demo customers for local testing only. Not real people.
  return {
    customers: [
      {
        id: "FIB901", full_name: "Demo Customer One", phone_whatsapp: "0300-0000001",
        location_address: "Demo Street, Halah Pur", router_place: "Home",
        package_mbps: 6, monthly_fee: 2200, panel_price: null,
        installation_date: inDays(-60), installation_charges: 8000,
        package_start_date: inDays(-20), deadline_date: inDays(10),
        status: "Active", notes: "Fake demo record",
      },
      {
        id: "FIB902", full_name: "Demo Customer Two", phone_whatsapp: "0300-0000002",
        location_address: "Demo Bazaar, Halah Pur", router_place: "Shop",
        package_mbps: 10, monthly_fee: 3200, panel_price: null,
        installation_date: inDays(-90), installation_charges: 10000,
        package_start_date: inDays(-26), deadline_date: inDays(4),
        status: "Active", notes: "Fake demo record, expiring soon",
      },
      {
        id: "FIB903", full_name: "Demo Customer Three", phone_whatsapp: "0300-0000003",
        location_address: "Demo Mohalla, Halah Pur", router_place: "Home",
        package_mbps: 6, monthly_fee: 2200, panel_price: null,
        installation_date: inDays(-120), installation_charges: 9000,
        package_start_date: inDays(-35), deadline_date: inDays(-5),
        status: "Active", notes: "Fake demo record, expired",
      },
    ],
    payments: [],
    renewal_requests: [],
    complaints: [],
    settings: {},
  };
}
let localMtime = 0;
function loadLocal() {
  // Reload if another process updated the file (dev server workers).
  try {
    const mtime = fs.statSync(LOCAL_FILE).mtimeMs;
    if (localCache && mtime === localMtime) return localCache;
    localCache = JSON.parse(fs.readFileSync(LOCAL_FILE, "utf8"));
    if (!Array.isArray(localCache.complaints)) localCache.complaints = [];
    localMtime = mtime;
  } catch {
    if (!localCache) {
      localCache = seedLocal();
      saveLocal();
    }
  }
  return localCache;
}
function saveLocal() {
  try {
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(localCache, null, 2));
    localMtime = fs.statSync(LOCAL_FILE).mtimeMs;
  } catch {
    // read-only filesystem (e.g. serverless without DATABASE_URL): keep in memory
  }
}
export function usingLocalFallback() {
  return !usePg;
}

// ---- helpers ---------------------------------------------------------------
function normCustomer(r) {
  if (!r) return null;
  return {
    ...r,
    package_mbps: Number(r.package_mbps),
    monthly_fee: Number(r.monthly_fee),
    panel_price: r.panel_price == null ? null : Number(r.panel_price),
    installation_charges:
      r.installation_charges == null ? null : Number(r.installation_charges),
    installation_date: toISODate(r.installation_date),
    package_start_date: toISODate(r.package_start_date),
    deadline_date: toISODate(r.deadline_date),
  };
}
const CUSTOMER_FIELDS = [
  "full_name", "phone_whatsapp", "location_address", "router_place",
  "package_mbps", "monthly_fee", "panel_price", "installation_date",
  "installation_charges", "package_start_date", "deadline_date", "status", "notes",
];
function cleanCustomerData(data) {
  const out = {};
  for (const f of CUSTOMER_FIELDS) {
    let v = data[f];
    if (v === undefined) continue;
    if (["package_mbps", "monthly_fee", "panel_price", "installation_charges"].includes(f)) {
      v = v === "" || v == null ? null : parseInt(v, 10);
      if (Number.isNaN(v)) v = null;
    } else if (f.endsWith("_date")) {
      v = v ? String(v).slice(0, 10) : null;
    } else {
      v = String(v ?? "").trim();
    }
    out[f] = v;
  }
  if (out.package_mbps == null) out.package_mbps = 6;
  if (out.monthly_fee == null) out.monthly_fee = packageByMbps(out.package_mbps).fee;
  if (!out.status) out.status = "Active";
  return out;
}
async function nextCustomerId() {
  const rows = await listCustomers();
  let max = 99;
  for (const c of rows) {
    const m = /^FIB(\d+)$/.exec(String(c.id || "").toUpperCase());
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `FIB${max + 1}`;
}

// ---- customers -------------------------------------------------------------
export async function listCustomers({ q = "", status = "", mbps = "" } = {}) {
  let rows;
  if (usePg) {
    const db = await getPool();
    rows = (await db.query("SELECT * FROM customers ORDER BY full_name, id")).rows;
  } else {
    rows = [...loadLocal().customers].sort((a, b) =>
      (a.full_name || "").localeCompare(b.full_name || "")
    );
  }
  rows = rows.map(normCustomer);
  const needle = q.trim().toLowerCase();
  return rows.filter((c) => {
    if (needle) {
      const hay = [c.id, c.full_name, c.phone_whatsapp, c.location_address]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (mbps && c.package_mbps !== Number(mbps)) return false;
    if (status && customerStatus(c) !== status) return false;
    return true;
  });
}

export async function getCustomer(id) {
  const clean = String(id || "").trim().toUpperCase();
  if (!clean) return null;
  if (usePg) {
    const db = await getPool();
    const { rows } = await db.query("SELECT * FROM customers WHERE upper(id) = $1", [clean]);
    return normCustomer(rows[0]);
  }
  return normCustomer(loadLocal().customers.find((c) => c.id.toUpperCase() === clean));
}

export async function createCustomer(data) {
  const clean = cleanCustomerData(data);
  const id = data.id ? String(data.id).trim().toUpperCase() : await nextCustomerId();
  if (usePg) {
    const db = await getPool();
    const cols = ["id", ...CUSTOMER_FIELDS];
    const vals = [id, ...CUSTOMER_FIELDS.map((f) => clean[f] ?? null)];
    const ph = cols.map((_, i) => `$${i + 1}`).join(",");
    const { rows } = await db.query(
      `INSERT INTO customers (${cols.join(",")}) VALUES (${ph}) RETURNING *`,
      vals
    );
    return normCustomer(rows[0]);
  }
  const local = loadLocal();
  const row = { id, ...Object.fromEntries(CUSTOMER_FIELDS.map((f) => [f, clean[f] ?? null])) };
  local.customers.push(row);
  saveLocal();
  return normCustomer(row);
}

export async function updateCustomer(id, data) {
  const clean = cleanCustomerData(data);
  if (usePg) {
    const db = await getPool();
    const sets = CUSTOMER_FIELDS.map((f, i) => `${f} = $${i + 2}`).join(", ");
    const { rows } = await db.query(
      `UPDATE customers SET ${sets}, updated_at = now() WHERE id = $1 RETURNING *`,
      [id, ...CUSTOMER_FIELDS.map((f) => clean[f] ?? null)]
    );
    return normCustomer(rows[0]);
  }
  const local = loadLocal();
  const row = local.customers.find((c) => c.id === id);
  if (!row) return null;
  Object.assign(row, Object.fromEntries(CUSTOMER_FIELDS.map((f) => [f, clean[f] ?? null])));
  saveLocal();
  return normCustomer(row);
}

// Normalize a customer ID typed by admin: FIB101, fib101, FIB-101 and bare
// 101 all become FIB101. Returns null for anything else.
export function normalizeCustomerId(input) {
  const s = String(input || "").trim().toUpperCase().replace(/[\s-]/g, "");
  const m = /^(?:FIB)?(\d{1,6})$/.exec(s);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  if (!n || n < 1) return null;
  return `FIB${n}`;
}

// Rename a customer's ID, moving every linked record (payments, renewal
// requests, complaints) with it. Returns { ok, id, changed } or
// { ok: false, error: "invalid" | "duplicate" | "notfound" }.
export async function renameCustomerId(currentId, newIdRaw) {
  const newId = normalizeCustomerId(newIdRaw);
  if (!newId) return { ok: false, error: "invalid" };
  const current = await getCustomer(currentId);
  if (!current) return { ok: false, error: "notfound" };
  const oldId = current.id;
  if (oldId === newId) return { ok: true, id: oldId, changed: false };

  if (usePg) {
    const db = await getPool();
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      // Duplicate check on the normalized form, so FIB-101 also blocks FIB101.
      const dup = await client.query(
        `SELECT id FROM customers
         WHERE upper(replace(replace(id, '-', ''), ' ', '')) = $1 AND id <> $2`,
        [newId, oldId]
      );
      if (dup.rows.length) {
        await client.query("ROLLBACK");
        return { ok: false, error: "duplicate" };
      }
      // FKs reference customers(id) without ON UPDATE CASCADE, so inside one
      // transaction: copy the customer row under the new ID, repoint every
      // linked record, then delete the old row. Either all of it happens or
      // none of it does.
      const cols = CUSTOMER_FIELDS.join(", ");
      const copied = await client.query(
        `INSERT INTO customers (id, ${cols}, created_at, updated_at)
         SELECT $2, ${cols}, created_at, now() FROM customers WHERE id = $1`,
        [oldId, newId]
      );
      if (!copied.rowCount) {
        await client.query("ROLLBACK");
        return { ok: false, error: "notfound" };
      }
      for (const table of ["payments", "renewal_requests", "complaints"]) {
        await client.query(
          `UPDATE ${table} SET customer_id = $2 WHERE customer_id = $1`,
          [oldId, newId]
        );
      }
      await client.query("DELETE FROM customers WHERE id = $1", [oldId]);
      await client.query("COMMIT");
      return { ok: true, id: newId, changed: true };
    } catch (err) {
      try { await client.query("ROLLBACK"); } catch {}
      if (err && err.code === "23505") return { ok: false, error: "duplicate" };
      throw err;
    } finally {
      client.release();
    }
  }

  const local = loadLocal();
  const row = local.customers.find((c) => c.id === oldId);
  if (!row) return { ok: false, error: "notfound" };
  const taken = local.customers.some(
    (c) => c.id !== oldId && normalizeCustomerId(c.id) === newId
  );
  if (taken) return { ok: false, error: "duplicate" };
  row.id = newId;
  for (const list of [local.payments, local.renewal_requests, local.complaints || []]) {
    for (const r of list) if (r.customer_id === oldId) r.customer_id = newId;
  }
  saveLocal();
  return { ok: true, id: newId, changed: true };
}

// ---- payments & renewals ---------------------------------------------------
export async function listPayments(customerId) {
  if (usePg) {
    const db = await getPool();
    const { rows } = await db.query(
      "SELECT * FROM payments WHERE customer_id = $1 ORDER BY paid_at DESC",
      [customerId]
    );
    return rows;
  }
  return loadLocal()
    .payments.filter((p) => p.customer_id === customerId)
    .sort((a, b) => String(b.paid_at).localeCompare(String(a.paid_at)));
}

async function addPayment({ customer_id, amount, method, package_mbps, note }) {
  const row = {
    id: crypto.randomUUID(),
    customer_id,
    amount: parseInt(amount, 10) || 0,
    method: method || "",
    package_mbps: package_mbps ? Number(package_mbps) : null,
    note: note || "",
    paid_at: new Date().toISOString(),
  };
  if (usePg) {
    const db = await getPool();
    await db.query(
      "INSERT INTO payments (id, customer_id, amount, method, package_mbps, note) VALUES ($1,$2,$3,$4,$5,$6)",
      [row.id, row.customer_id, row.amount, row.method, row.package_mbps, row.note]
    );
  } else {
    loadLocal().payments.push(row);
    saveLocal();
  }
  return row;
}

// Confirm a renewal: record payment, set package/fee, extend deadline 1 month
// from the current deadline if it is in the future, otherwise from today.
// Phase 2 (Safepay): a gateway webhook will call this same function after a
// verified online payment, with method "Safepay".
export async function applyRenewal(customerId, { mbps, amount, method, note }) {
  const customer = await getCustomer(customerId);
  if (!customer) return null;
  const pkg = packageByMbps(mbps || customer.package_mbps);
  const fee = amount ? parseInt(amount, 10) : pkg.fee;
  const newDeadline = extendedDeadline(customer.deadline_date);
  await addPayment({
    customer_id: customer.id,
    amount: fee,
    method: method || "Cash",
    package_mbps: pkg.mbps,
    note: note || "Package renewal",
  });
  return updateCustomer(customer.id, {
    ...customer,
    package_mbps: pkg.mbps,
    monthly_fee: pkg.fee,
    deadline_date: newDeadline,
    status: "Active",
  });
}

export async function createRenewalRequest(customerId, mbps, method) {
  const pkg = packageByMbps(mbps);
  const row = {
    id: crypto.randomUUID(),
    customer_id: customerId,
    package_mbps: pkg.mbps,
    amount: pkg.fee,
    method: method || "",
    status: "pending",
    created_at: new Date().toISOString(),
    confirmed_at: null,
  };
  if (usePg) {
    const db = await getPool();
    await db.query(
      "INSERT INTO renewal_requests (id, customer_id, package_mbps, amount, method) VALUES ($1,$2,$3,$4,$5)",
      [row.id, row.customer_id, row.package_mbps, row.amount, row.method]
    );
  } else {
    loadLocal().renewal_requests.push(row);
    saveLocal();
  }
  return row;
}

export async function listRenewalRequests(status = "") {
  let rows;
  if (usePg) {
    const db = await getPool();
    rows = (
      await db.query(
        `SELECT r.*, c.full_name, c.phone_whatsapp, c.deadline_date
         FROM renewal_requests r JOIN customers c ON c.id = r.customer_id
         ORDER BY r.created_at DESC`
      )
    ).rows;
  } else {
    const local = loadLocal();
    rows = local.renewal_requests
      .map((r) => {
        const c = local.customers.find((x) => x.id === r.customer_id) || {};
        return { ...r, full_name: c.full_name || "", phone_whatsapp: c.phone_whatsapp || "", deadline_date: c.deadline_date || "" };
      })
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }
  return status ? rows.filter((r) => r.status === status) : rows;
}

export async function decideRenewalRequest(id, decision, method) {
  let req;
  if (usePg) {
    const db = await getPool();
    req = (await db.query("SELECT * FROM renewal_requests WHERE id = $1", [id])).rows[0];
  } else {
    req = loadLocal().renewal_requests.find((r) => r.id === id);
  }
  if (!req || req.status !== "pending") return null;
  const newStatus = decision === "confirm" ? "confirmed" : "rejected";
  if (usePg) {
    const db = await getPool();
    await db.query(
      "UPDATE renewal_requests SET status = $2, confirmed_at = now() WHERE id = $1",
      [id, newStatus]
    );
  } else {
    req.status = newStatus;
    req.confirmed_at = new Date().toISOString();
    saveLocal();
  }
  if (decision === "confirm") {
    await applyRenewal(req.customer_id, {
      mbps: req.package_mbps,
      amount: req.amount,
      method: method || req.method || "Online transfer",
      note: "Renewal confirmed by admin",
    });
  }
  return req;
}

// ---- settings --------------------------------------------------------------
export const SETTING_KEYS = [
  "easypaisa_name", "easypaisa_number",
  "jazzcash_name", "jazzcash_number",
  "bank_name", "bank_title", "bank_account",
  "payment_note",
];
export async function getSettings() {
  const out = Object.fromEntries(SETTING_KEYS.map((k) => [k, ""]));
  if (usePg) {
    const db = await getPool();
    const { rows } = await db.query("SELECT key, value FROM settings");
    for (const r of rows) if (r.key in out) out[r.key] = r.value;
  } else {
    Object.assign(out, loadLocal().settings || {});
  }
  return out;
}
export async function saveSettings(values) {
  if (usePg) {
    const db = await getPool();
    for (const k of SETTING_KEYS) {
      await db.query(
        "INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = $2",
        [k, String(values[k] ?? "").trim()]
      );
    }
  } else {
    const local = loadLocal();
    local.settings = { ...local.settings };
    for (const k of SETTING_KEYS) local.settings[k] = String(values[k] ?? "").trim();
    saveLocal();
  }
}

// ---- stats & import --------------------------------------------------------
export async function dashboardStats() {
  const customers = await listCustomers();
  const pending = (await listRenewalRequests("pending")).length;
  const openComplaints = (await listComplaints("Open")).length;
  const byStatus = {};
  for (const c of customers) {
    const s = customerStatus(c);
    byStatus[s] = (byStatus[s] || 0) + 1;
  }
  return {
    total: customers.length,
    active: byStatus["Active"] || 0,
    expiringSoon: byStatus["Expiring soon"] || 0,
    expired: byStatus["Expired"] || 0,
    deadlineNotSet: byStatus["Deadline not set"] || 0,
    monthlyCollection: customers
      .filter((c) => customerStatus(c) !== "Inactive")
      .reduce((sum, c) => sum + c.monthly_fee, 0),
    pendingRenewals: pending,
    openComplaints,
    today: todayISO(),
  };
}

// rows: objects with the import CSV columns. Upserts by customer_id.
export async function importCustomers(rows) {
  let inserted = 0, updated = 0, skipped = 0;
  for (const r of rows) {
    const id = String(r.customer_id || "").trim().toUpperCase();
    const name = String(r.full_name || "").trim();
    if (!id || !name) { skipped++; continue; }
    const data = {
      full_name: name,
      phone_whatsapp: r.phone_whatsapp || "",
      location_address: r.location_address || "",
      router_place: r.router_place || "",
      package_mbps: r.package_mbps || 6,
      monthly_fee: r.monthly_fee || "",
      panel_price: r.panel_price || "",
      installation_date: r.installation_date || "",
      installation_charges: r.installation_charges || "",
      package_start_date: r.package_start_date || "",
      deadline_date: r.deadline_date || "",
      status: r.status || "Active",
      notes: r.notes || "",
    };
    const existing = await getCustomer(id);
    if (existing) {
      // Keep admin-entered deadline/phone/location if the CSV cell is empty.
      for (const f of ["phone_whatsapp", "location_address", "deadline_date", "package_start_date"]) {
        if (!data[f] && existing[f]) data[f] = existing[f];
      }
      await updateCustomer(id, data);
      updated++;
    } else {
      await createCustomer({ id, ...data });
      inserted++;
    }
  }
  return { inserted, updated, skipped };
}

// ---- complaints ------------------------------------------------------------
export const COMPLAINT_TYPES = [
  "No Internet",
  "Slow Speed",
  "Frequent Disconnection",
  "Billing",
  "Other",
];

export async function createComplaint({ customer_id, type, message, contact_phone }) {
  const row = {
    id: crypto.randomUUID(),
    customer_id,
    type: COMPLAINT_TYPES.includes(type) ? type : "Other",
    message: String(message || "").trim().slice(0, 2000),
    contact_phone: String(contact_phone || "").trim().slice(0, 30),
    status: "Open",
    created_at: new Date().toISOString(),
    resolved_at: null,
  };
  if (usePg) {
    const db = await getPool();
    await db.query(
      "INSERT INTO complaints (id, customer_id, type, message, contact_phone, status) VALUES ($1,$2,$3,$4,$5,$6)",
      [row.id, row.customer_id, row.type, row.message, row.contact_phone, row.status]
    );
  } else {
    const local = loadLocal();
    if (!Array.isArray(local.complaints)) local.complaints = [];
    local.complaints.push(row);
    saveLocal();
  }
  return row;
}

export async function listComplaints(status = "") {
  let rows;
  if (usePg) {
    const db = await getPool();
    rows = (
      await db.query(
        `SELECT cp.*, c.full_name, c.phone_whatsapp
         FROM complaints cp JOIN customers c ON c.id = cp.customer_id
         ORDER BY cp.created_at DESC`
      )
    ).rows;
  } else {
    const local = loadLocal();
    rows = (local.complaints || [])
      .map((cp) => {
        const c = local.customers.find((x) => x.id === cp.customer_id) || {};
        return { ...cp, full_name: c.full_name || "", phone_whatsapp: c.phone_whatsapp || "" };
      })
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }
  return status ? rows.filter((r) => r.status === status) : rows;
}

export async function setComplaintStatus(id, status) {
  const next = status === "Resolved" ? "Resolved" : "Open";
  if (usePg) {
    const db = await getPool();
    const { rows } = await db.query(
      "UPDATE complaints SET status = $2, resolved_at = CASE WHEN $2 = 'Resolved' THEN now() ELSE NULL END WHERE id = $1 RETURNING *",
      [id, next]
    );
    return rows[0] || null;
  }
  const local = loadLocal();
  const row = (local.complaints || []).find((cp) => cp.id === id);
  if (!row) return null;
  row.status = next;
  row.resolved_at = next === "Resolved" ? new Date().toISOString() : null;
  saveLocal();
  return row;
}
