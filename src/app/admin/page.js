import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/auth";
import { dashboardStats, listCustomers } from "../../lib/db";
import { customerStatus, daysRemaining, fmtDate, money } from "../../lib/dates";
import AdminNav from "../../components/AdminNav";
import StatusBadge from "../../components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const stats = await dashboardStats();
  const customers = await listCustomers();
  const attention = customers
    .filter((c) => ["Expired", "Expiring soon", "Deadline not set"].includes(customerStatus(c)))
    .sort((a, b) => (daysRemaining(a.deadline_date) ?? 9999) - (daysRemaining(b.deadline_date) ?? 9999));

  const cards = [
    ["Total Customers", stats.total],
    ["Active", stats.active],
    ["Expiring in 7 Days", stats.expiringSoon],
    ["Expired", stats.expired],
    ["Deadline Not Set", stats.deadlineNotSet],
    ["Monthly Collection", money(stats.monthlyCollection)],
    ["Pending Renewals", stats.pendingRenewals],
  ];

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Dashboard</h2>
      <AdminNav />
      <div className="dash-grid">
        {cards.map(([label, value]) => (
          <div className="stat" key={label}><b>{value}</b><span>{label}</span></div>
        ))}
      </div>

      {stats.pendingRenewals > 0 && (
        <div className="success">
          {stats.pendingRenewals} renewal request(s) confirm honay ke intezaar mein hain.{" "}
          <Link href="/admin/renewals" style={{ fontWeight: 800 }}>Abhi dekhein →</Link>
        </div>
      )}

      <h3 style={{ color: "var(--navy)", margin: "26px 0 14px" }}>
        Attention Needed — expired / expiring / deadline missing
      </h3>
      {attention.length === 0 ? (
        <p className="muted">Sab theek hai. Koi customer expire honay wala nahi.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Customer</th><th>ID</th><th>Package</th><th>Deadline</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {attention.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.full_name}</strong>{c.phone_whatsapp ? <><br /><span className="muted">{c.phone_whatsapp}</span></> : null}</td>
                  <td>{c.id}</td>
                  <td>{c.package_mbps} Mbps<br />{money(c.monthly_fee)}</td>
                  <td>{fmtDate(c.deadline_date)}</td>
                  <td><StatusBadge status={customerStatus(c)} /></td>
                  <td><Link className="btn btn-navy btn-small" href={`/admin/customers/${c.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
