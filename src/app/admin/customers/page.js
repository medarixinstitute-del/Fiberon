import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import { listCustomers } from "../../../lib/db";
import { customerStatus, fmtDate, money } from "../../../lib/dates";
import AdminNav from "../../../components/AdminNav";
import StatusBadge from "../../../components/StatusBadge";
import WhatsAppLink from "../../../components/WhatsAppLink";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const q = params?.q || "";
  const status = params?.status || "";
  const mbps = params?.mbps || "";
  const customers = await listCustomers({ q, status, mbps });

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Customers ({customers.length})</h2>
      <AdminNav />
      <form className="toolbar" method="get">
        <input name="q" defaultValue={q} placeholder="Search ID, name, phone, location…" style={{ flex: 1, minWidth: 220 }} />
        <select name="status" defaultValue={status}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Expiring soon</option>
          <option>Expired</option>
          <option>Deadline not set</option>
          <option>Inactive</option>
        </select>
        <select name="mbps" defaultValue={mbps}>
          <option value="">All packages</option>
          <option value="6">6 Mbps</option>
          <option value="10">10 Mbps</option>
          <option value="15">15 Mbps</option>
        </select>
        <button className="btn btn-navy btn-small" type="submit">Search</button>
        <Link className="btn btn-cyan btn-small" href="/admin/customers/new">+ Add Customer</Link>
      </form>

      {customers.length === 0 ? (
        <p className="muted">Koi customer nahi mila. Search change karke dekhein, ya naya customer add karein.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Customer</th><th>ID</th><th>Package</th><th>Deadline</th><th>Status</th><th>Location</th><th></th></tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td data-label="Customer">
                    <strong>{c.full_name}</strong>
                    {c.phone_whatsapp ? <><br /><WhatsAppLink phone={c.phone_whatsapp} text={`Assalam o Alaikum, Fiberon ki taraf se aap ke package (${c.id}) ke baray mein message hai.`} /></> : null}
                    {c.router_place ? <><br /><span className="muted">Router: {c.router_place}</span></> : null}
                  </td>
                  <td data-label="ID">{c.id}</td>
                  <td data-label="Package">{c.package_mbps} Mbps<br />{money(c.monthly_fee)}/mo</td>
                  <td data-label="Deadline">{fmtDate(c.deadline_date)}</td>
                  <td data-label="Status"><StatusBadge status={customerStatus(c)} /></td>
                  <td data-label="Location">{c.location_address || <span className="muted">Not set</span>}</td>
                  <td data-label=""><Link className="btn btn-navy btn-small" href={`/admin/customers/${c.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
