import Link from "next/link";
import { redirect } from "next/navigation";
import { currentCustomerId } from "../../../lib/auth";
import { getCustomer, listPayments } from "../../../lib/db";
import { customerStatus, daysRemaining, fmtDate, money } from "../../../lib/dates";
import { PACKAGES, waLink } from "../../../lib/constants";
import StatusBadge from "../../../components/StatusBadge";

export const dynamic = "force-dynamic";

// Customer page shows ONLY: greeting name, package, fee, deadline, days left,
// status, renew options and own payment history. Location, phone and panel
// price are admin-only and are never rendered here.
export default async function CustomerDashboard() {
  const id = await currentCustomerId();
  if (!id) redirect("/customer");
  const c = await getCustomer(id);
  if (!c) redirect("/customer?error=1");
  const payments = await listPayments(c.id);
  const status = customerStatus(c);
  const days = daysRemaining(c.deadline_date);

  return (
    <div className="wrap page">
      <div className="panel panel-wide">
        <p className="kicker">Assalam o Alaikum</p>
        <h2>{c.full_name}</h2>
        <p className="muted">Customer ID: <strong>{c.id}</strong> &nbsp; <StatusBadge status={status} /></p>

        <div className="kv">
          <div><span>Package</span><b>{c.package_mbps} Mbps Unlimited</b></div>
          <div><span>Monthly Fee</span><b>{money(c.monthly_fee)}</b></div>
          <div>
            <span>Package Deadline</span>
            <b className="big-deadline" style={{ fontSize: 24 }}>{fmtDate(c.deadline_date)}</b>
          </div>
          <div>
            <span>Days Remaining</span>
            <b>
              {days === null
                ? "Deadline admin se confirm karein"
                : days < 0
                  ? `Expired ${Math.abs(days)} din pehle`
                  : `${days} din baqi`}
            </b>
          </div>
        </div>

        {(status === "Expired" || status === "Expiring soon") && (
          <div className="error">
            {status === "Expired"
              ? "Aap ka package expire ho chuka hai. Internet jari rakhne ke liye abhi renew karein."
              : "Aap ka package jald expire honay wala hai. Waqt par renew kar lein taake internet band na ho."}
          </div>
        )}

        <h3 style={{ color: "var(--navy)", margin: "10px 0" }}>Renew / Upgrade Karein</h3>
        <div className="packages" style={{ marginTop: 16 }}>
          {PACKAGES.map((p) => (
            <div key={p.mbps} className={"pkg" + (p.mbps === c.package_mbps ? " popular" : "")}>
              {p.mbps === c.package_mbps && <span className="badge">CURRENT PACKAGE</span>}
              <h3>{p.name}</h3>
              <div className="speed">{p.mbps} <small>Mbps</small></div>
              <div className="price">{money(p.fee)} <span>/ month</span></div>
              <Link className="btn btn-cyan" href={`/customer/renew?mbps=${p.mbps}`}>
                {p.mbps === c.package_mbps ? "Renew Karein" : p.mbps > c.package_mbps ? "Upgrade Karein" : "Ye Package Lein"}
              </Link>
            </div>
          ))}
        </div>

        {payments.length > 0 && (
          <>
            <h3 style={{ color: "var(--navy)", margin: "30px 0 12px" }}>Payment History</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Package</th><th>Amount</th><th>Method</th></tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td data-label="Date">{fmtDate(p.paid_at)}</td>
                      <td data-label="Package">{p.package_mbps ? `${p.package_mbps} Mbps` : "—"}</td>
                      <td data-label="Amount">{money(p.amount)}</td>
                      <td data-label="Method">{p.method || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <p className="mt" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a className="btn btn-green" href={waLink(`Assalam o Alaikum, main Fiberon customer ${c.id} hoon. Mujhe madad chahiye.`)} target="_blank" rel="noreferrer">
            WhatsApp Support
          </a>
          <Link className="btn btn-outline-dark" href="/complaint">
            Complaint Karein
          </Link>
          <form action="/api/customer/logout" method="post">
            <button className="btn btn-navy" type="submit">Logout</button>
          </form>
        </p>
      </div>
    </div>
  );
}
