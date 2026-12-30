import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import { listRenewalRequests } from "../../../lib/db";
import { fmtDate, money } from "../../../lib/dates";
import AdminNav from "../../../components/AdminNav";
import WhatsAppLink from "../../../components/WhatsAppLink";

export const dynamic = "force-dynamic";

export default async function AdminRenewalsPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const pending = await listRenewalRequests("pending");
  const recent = (await listRenewalRequests()).filter((r) => r.status !== "pending").slice(0, 20);

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Renewal Requests ({pending.length} pending)</h2>
      <AdminNav />
      {params?.done && (
        <div className="success">
          Ho gaya. Confirm ki gayi renewal par customer ki deadline ek month barh gayi hai.
        </div>
      )}
      <p className="muted" style={{ marginBottom: 18 }}>
        Customer payment karke WhatsApp par screenshot bhejega. Screenshot dekh kar
        yahan <strong>Confirm</strong> dabayein — payment record ho jayegi aur deadline
        ek month barh jayegi.
      </p>

      {pending.length === 0 ? (
        <p className="muted">Koi pending renewal request nahi hai.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Customer</th><th>Package</th><th>Amount</th><th>Method</th><th>Request Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {pending.map((r) => (
                <tr key={r.id}>
                  <td data-label="Customer">
                    <Link href={`/admin/customers/${r.customer_id}`}><strong>{r.full_name}</strong></Link>
                    <br /><span className="muted">{r.customer_id}</span>
                    {r.phone_whatsapp ? <><br /><WhatsAppLink phone={r.phone_whatsapp} text={`Assalam o Alaikum, Fiberon renewal (${r.customer_id}) ke baray mein message hai.`} /></> : null}
                    <br /><span className="muted">Current deadline: {fmtDate(r.deadline_date)}</span>
                  </td>
                  <td data-label="Package">{r.package_mbps} Mbps</td>
                  <td data-label="Amount">{money(r.amount)}</td>
                  <td data-label="Method">{r.method || "—"}</td>
                  <td data-label="Request Date">{fmtDate(r.created_at)}</td>
                  <td data-label="Action">
                    <form action="/api/admin/renewals" method="post" style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="action" value="confirm" />
                      <button className="btn btn-green btn-small" type="submit">Confirm Payment</button>
                    </form>{" "}
                    <form action="/api/admin/renewals" method="post" style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="action" value="reject" />
                      <button className="btn btn-danger btn-small" type="submit">Reject</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {recent.length > 0 && (
        <>
          <h3 style={{ color: "var(--navy)", margin: "30px 0 14px" }}>Recent Decisions</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Customer</th><th>Package</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Customer"><strong>{r.full_name}</strong><br /><span className="muted">{r.customer_id}</span></td>
                    <td data-label="Package">{r.package_mbps} Mbps</td>
                    <td data-label="Amount">{money(r.amount)}</td>
                    <td data-label="Status">{r.status}</td>
                    <td data-label="Date">{fmtDate(r.confirmed_at || r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
