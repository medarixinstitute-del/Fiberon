import { PACKAGES } from "../lib/constants";

// Shared add/edit customer form. Posts to /api/admin/customers.
export default function CustomerForm({ customer = {}, submitLabel = "Save Customer" }) {
  const c = customer;
  return (
    <form action="/api/admin/customers" method="post">
      {c.id && <input type="hidden" name="id" value={c.id} />}
      <div className="form-grid">
        <div className="field">
          <label>Full Name *</label>
          <input name="full_name" defaultValue={c.full_name || ""} required />
        </div>
        <div className="field">
          <label>Phone / WhatsApp</label>
          <input name="phone_whatsapp" defaultValue={c.phone_whatsapp || ""} placeholder="03xx-xxxxxxx" />
        </div>
        <div className="field">
          <label>Location / Address</label>
          <input name="location_address" defaultValue={c.location_address || ""} placeholder="Mohalla, street, Halah Pur" />
        </div>
        <div className="field">
          <label>Router Place</label>
          <select name="router_place" defaultValue={c.router_place || ""}>
            <option value="">—</option>
            <option>Home</option>
            <option>Shop</option>
          </select>
        </div>
        <div className="field">
          <label>Package (Mbps)</label>
          <select name="package_mbps" defaultValue={c.package_mbps || 6}>
            {PACKAGES.map((p) => (
              <option key={p.mbps} value={p.mbps}>{p.mbps} Mbps — Rs. {p.fee}/month</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Monthly Fee (Rs.)</label>
          <input name="monthly_fee" type="number" min="0" defaultValue={c.monthly_fee ?? ""} placeholder="Package ke hisaab se khud set ho jayega agar khaali chhoda" />
        </div>
        <div className="field">
          <label>Panel Price (Rs., admin only)</label>
          <input name="panel_price" type="number" min="0" defaultValue={c.panel_price ?? ""} />
        </div>
        <div className="field">
          <label>Status</label>
          <select name="status" defaultValue={c.status || "Active"}>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
        <div className="field">
          <label>Installation Date</label>
          <input name="installation_date" type="date" defaultValue={c.installation_date || ""} />
        </div>
        <div className="field">
          <label>Installation Charges (Rs.)</label>
          <input name="installation_charges" type="number" min="0" defaultValue={c.installation_charges ?? ""} />
        </div>
        <div className="field">
          <label>Package Start Date</label>
          <input name="package_start_date" type="date" defaultValue={c.package_start_date || ""} />
        </div>
        <div className="field">
          <label>Deadline / Expiry Date</label>
          <input name="deadline_date" type="date" defaultValue={c.deadline_date || ""} />
        </div>
      </div>
      <div className="field">
        <label>Notes (admin only)</label>
        <textarea name="notes" rows="3" defaultValue={c.notes || ""} />
      </div>
      <button className="btn btn-cyan" type="submit">{submitLabel}</button>
    </form>
  );
}
