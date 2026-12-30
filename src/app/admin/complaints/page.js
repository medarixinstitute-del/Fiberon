import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import { listComplaints } from "../../../lib/db";
import { fmtDate } from "../../../lib/dates";
import AdminNav from "../../../components/AdminNav";
import WhatsAppLink from "../../../components/WhatsAppLink";

export const dynamic = "force-dynamic";

export default async function AdminComplaintsPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const complaints = await listComplaints();
  const open = complaints.filter((c) => c.status === "Open");

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Complaints ({open.length} open)</h2>
      <AdminNav />
      {params?.done && <div className="success">Complaint ki halat update ho gayi hai.</div>}

      {complaints.length === 0 ? (
        <p className="muted">Abhi tak koi complaint nahi aayi.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Customer</th><th>Qisam</th><th>Tafseel</th><th>Date</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {complaints.map((cp) => (
                <tr key={cp.id}>
                  <td data-label="Customer">
                    <Link href={`/admin/customers/${cp.customer_id}`}><strong>{cp.full_name}</strong></Link>
                    <br /><span className="muted">{cp.customer_id}</span>
                    {(cp.contact_phone || cp.phone_whatsapp) && (
                      <><br /><WhatsAppLink phone={cp.contact_phone || cp.phone_whatsapp} text={`Assalam o Alaikum, Fiberon ki taraf se aap ki complaint (${cp.type}) ke baray mein rabta kar rahe hain.`} /></>
                    )}
                  </td>
                  <td data-label="Qisam">{cp.type}</td>
                  <td data-label="Tafseel" style={{ maxWidth: 340 }}>{cp.message}</td>
                  <td data-label="Date">{fmtDate(cp.created_at)}</td>
                  <td data-label="Status">
                    <span className={"status " + (cp.status === "Open" ? "status-Expired" : "status-Active")}>
                      {cp.status}
                    </span>
                  </td>
                  <td data-label="Action">
                    <form action="/api/admin/complaints" method="post">
                      <input type="hidden" name="id" value={cp.id} />
                      <input type="hidden" name="status" value={cp.status === "Open" ? "Resolved" : "Open"} />
                      <button className={"btn btn-small " + (cp.status === "Open" ? "btn-green" : "btn-navy")} type="submit">
                        {cp.status === "Open" ? "Mark Resolved" : "Reopen"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
