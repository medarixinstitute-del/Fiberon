import { redirect } from "next/navigation";
import { isAdmin } from "../../../lib/auth";
import AdminNav from "../../../components/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminImportPage({ searchParams }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const hasResult = params && ("inserted" in params || "updated" in params);

  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Import Customers (CSV)</h2>
      <AdminNav />
      {hasResult && (
        <div className="success">
          Import complete: <strong>{params.inserted || 0}</strong> naye customers add hue,{" "}
          <strong>{params.updated || 0}</strong> update hue,{" "}
          <strong>{params.skipped || 0}</strong> skip hue.
        </div>
      )}
      {params?.error === "empty" && <div className="error">CSV file ya text khaali hai.</div>}
      {params?.error === "format" && (
        <div className="error">
          CSV format sahi nahi. Pehli row mein kam az kam <code>customer_id</code> aur{" "}
          <code>full_name</code> columns honay chahiyein.
        </div>
      )}
      <div className="panel panel-wide">
        <p className="muted" style={{ marginBottom: 14 }}>
          Existing customers ki CSV file upload karein, ya CSV text paste kar dein.
          Agar Customer ID pehle se maujood hai to wo customer update ho jayega,
          warna naya add ho jayega. Khaali phone/location/deadline purani value ko
          nahi mitayegi.
        </p>
        <p className="muted" style={{ marginBottom: 18 }}>
          Columns: <code>customer_id, full_name, phone_whatsapp, location_address,
          router_place, package_mbps, monthly_fee, panel_price, installation_date,
          installation_charges, package_start_date, deadline_date, status, notes</code>
        </p>
        <form action="/api/admin/import" method="post" encType="multipart/form-data">
          <div className="field">
            <label>CSV File</label>
            <input type="file" name="csv_file" accept=".csv,text/csv" />
          </div>
          <div className="field">
            <label>Ya CSV Text Paste Karein</label>
            <textarea name="csv_text" rows="8" placeholder="customer_id,full_name,package_mbps,monthly_fee,status" />
          </div>
          <button className="btn btn-cyan" type="submit">Import Karein</button>
        </form>
        <p className="muted mt">
          Note: Customer data wali CSV kabhi GitHub par upload na karein. Sirf is
          admin page se import karein.
        </p>
      </div>
    </div>
  );
}
