import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../lib/auth";
import { dashboardStats, listCustomers } from "../../lib/db";
import { customerStatus, daysRemaining, fmtDate, money } from "../../lib/dates";
import AdminNav from "../../components/AdminNav";
import StatusBadge from "../../components/StatusBadge";
import WhatsAppLink from "../../components/WhatsAppLink";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const stats = await dashboardStats();
  const customers = await listCustomers();
  const attention = customers
    .filter((c) => ["Expired", "Expiring soon", "Deadline not set"].includes(customerStatus(c)))
    .sort((a, b) => (daysRemaining(a.deadline_date) ?? 9999) - (daysRemaining(b.deadline_date) ?? 9999));

  const cards = [
    ["Total Customers", stats.total, "/admin/customers"],
    ["Active", stats.active, "/admin/customers?status=Active"],
    ["Expiring in 7 Days", stats.expiringSoon, "/admin/customers?status=Expiring+soon"],
    ["Expired", stats.expired, "/admin/customers?status=Expired"],
    ["Deadline Not Set", stats.deadlineNotSet, "/admin/customers?status=Deadline+not+set"],
    ["Monthly Collection", money(stats.monthlyCollection), "/admin/customers"],
    ["Pending Renewals", stats.pendingRenewals, "/admin/renewals"],
    ["Open Complaints", stats.openComplaints ?? 0, "/admin/complaints"],
  ];

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Dashboard</h2>
      <AdminNav />
      <div className="dash-grid">
        {cards.map(([label, value, href]) => (
          <Link className="stat stat-link" key={label} href={href} aria-label={`${label}: ${value}. Tafseel dekhein`}>
            <b>{value}</b><span>{label}</span><small className="stat-cta">Dekhein →</small>
          </Link>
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
                  <td data-label="Customer"><strong>{c.full_name}</strong>{c.phone_whatsapp ? <><br /><WhatsAppLink phone={c.phone_whatsapp} text={`Assalam o Alaikum, Fiberon ki taraf se aap ke package (${c.id}) ke baray mein message hai.`} /></> : null}</td>
                  <td data-label="ID">{c.id}</td>
                  <td data-label="Package">{c.package_mbps} Mbps<br />{money(c.monthly_fee)}</td>
                  <td data-label="Deadline">{fmtDate(c.deadline_date)}</td>
                  <td data-label="Status"><StatusBadge status={customerStatus(c)} /></td>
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
