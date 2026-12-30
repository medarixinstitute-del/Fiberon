import { notFound, redirect } from "next/navigation";
import { isAdmin } from "../../../../lib/auth";
import { getCustomer, listPayments } from "../../../../lib/db";
import { customerStatus, daysRemaining, fmtDate, money } from "../../../../lib/dates";
import { PACKAGES } from "../../../../lib/constants";
import AdminNav from "../../../../components/AdminNav";
import CustomerForm from "../../../../components/CustomerForm";
import StatusBadge from "../../../../components/StatusBadge";
import WhatsAppLink from "../../../../components/WhatsAppLink";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetail({ params, searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const sp = await searchParams;
  const c = await getCustomer(decodeURIComponent(id));
  if (!c) notFound();
  const payments = await listPayments(c.id);
  const status = customerStatus(c);
  const days = daysRemaining(c.deadline_date);

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin • {c.id}</p>
      <h2>{c.full_name} <StatusBadge status={status} /></h2>
      <AdminNav />
      {sp?.saved && <div className="success">Customer save ho gaya. ID: <strong>{c.id}</strong></div>}
      {sp?.renewed && (
        <div className="success">
          Renewal confirm ho gayi. Nayi deadline: <strong>{fmtDate(c.deadline_date)}</strong>
        </div>
      )}

      <div className="kv">
        <div><span>Package</span><b>{c.package_mbps} Mbps — {money(c.monthly_fee)}/mo</b></div>
        <div><span>Deadline</span><b>{fmtDate(c.deadline_date)}{days !== null ? ` (${days} din)` : ""}</b></div>
        <div><span>Phone / WhatsApp</span><b>{c.phone_whatsapp ? <WhatsAppLink phone={c.phone_whatsapp} text={`Assalam o Alaikum, Fiberon ki taraf se aap ke package (${c.id}) ke baray mein message hai.`} /> : "Not set"}</b></div>
        <div><span>Location</span><b>{c.location_address || "Not set"}</b></div>
      </div>

      <div className="panel panel-wide" style={{ marginBottom: 24 }}>
        <h3 style={{ color: "var(--navy)", marginBottom: 14 }}>Renew / Payment Confirm Karein</h3>
        <p className="muted" style={{ marginBottom: 16 }}>
          Payment milne par ye dabayein: payment record ho jayegi aur deadline
          ek month barh jayegi (current deadline se, agar wo guzar chuki hai to aaj se).
        </p>
        <form action="/api/admin/renewals" method="post" className="toolbar" style={{ marginBottom: 0 }}>
          <input type="hidden" name="action" value="direct" />
          <input type="hidden" name="customer_id" value={c.id} />
          <select name="mbps" defaultValue={c.package_mbps}>
            {PACKAGES.map((p) => (
              <option key={p.mbps} value={p.mbps}>{p.mbps} Mbps — Rs. {p.fee}</option>
            ))}
          </select>
          <select name="method" defaultValue="Easypaisa">
            <option>Easypaisa</option>
            <option>JazzCash</option>
            <option>Bank Transfer</option>
            <option>Cash</option>
          </select>
          <input name="amount" type="number" min="0" placeholder="Amount (khaali = package fee)" />
          <button className="btn btn-green btn-small" type="submit">Confirm Renewal</button>
        </form>
      </div>

      <div className="panel panel-wide" style={{ marginBottom: 24 }}>
        <h3 style={{ color: "var(--navy)", marginBottom: 14 }}>Edit Customer</h3>
        <CustomerForm customer={c} submitLabel="Save Changes" />
      </div>

      <h3 style={{ color: "var(--navy)", margin: "10px 0 14px" }}>Payment History</h3>
      {payments.length === 0 ? (
        <p className="muted">Abhi tak koi payment record nahi.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Package</th><th>Amount</th><th>Method</th><th>Note</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{fmtDate(p.paid_at)}</td>
                  <td>{p.package_mbps ? `${p.package_mbps} Mbps` : "—"}</td>
                  <td>{money(p.amount)}</td>
                  <td>{p.method || "—"}</td>
                  <td>{p.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
