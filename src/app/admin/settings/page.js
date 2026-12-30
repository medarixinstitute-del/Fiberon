import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import { getSettings } from "../../../lib/db";
import AdminNav from "../../../components/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const s = await getSettings();

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Payment Settings</h2>
      <AdminNav />
      {params?.saved && <div className="success">Payment details save ho gayi hain. Ab ye customer ko renew page par nazar ayengi.</div>}
      <div className="panel panel-wide">
        <p className="muted" style={{ marginBottom: 18 }}>
          Ye numbers customer ko renew page par dikhte hain. Jo method use nahi
          karna, us ka number khaali chhor dein.
        </p>
        <form action="/api/admin/settings" method="post">
          <div className="form-grid">
            <div className="field">
              <label>Easypaisa Number</label>
              <input name="easypaisa_number" defaultValue={s.easypaisa_number} placeholder="03xx-xxxxxxx" />
            </div>
            <div className="field">
              <label>Easypaisa Account Name</label>
              <input name="easypaisa_name" defaultValue={s.easypaisa_name} />
            </div>
            <div className="field">
              <label>JazzCash Number</label>
              <input name="jazzcash_number" defaultValue={s.jazzcash_number} placeholder="03xx-xxxxxxx" />
            </div>
            <div className="field">
              <label>JazzCash Account Name</label>
              <input name="jazzcash_name" defaultValue={s.jazzcash_name} />
            </div>
            <div className="field">
              <label>Bank Name</label>
              <input name="bank_name" defaultValue={s.bank_name} placeholder="e.g. Meezan Bank" />
            </div>
            <div className="field">
              <label>Bank Account Title</label>
              <input name="bank_title" defaultValue={s.bank_title} />
            </div>
            <div className="field">
              <label>Bank Account / IBAN</label>
              <input name="bank_account" defaultValue={s.bank_account} />
            </div>
          </div>
          <div className="field">
            <label>Payment Note (customer ko dikhega)</label>
            <textarea
              name="payment_note"
              rows="2"
              defaultValue={s.payment_note}
              placeholder="e.g. Payment ke baad screenshot WhatsApp par lazmi bhejein."
            />
          </div>
          <button className="btn btn-cyan" type="submit">Save Payment Details</button>
        </form>
      </div>
    </div>
  );
}
