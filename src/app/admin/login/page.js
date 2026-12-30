import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }) {
  if (await isAdmin()) redirect("/admin");
  const params = await searchParams;
  return (
    <div className="wrap page">
      <div className="panel">
        <p className="kicker">Fiberon Admin</p>
        <h2>Admin Login</h2>
        {!adminConfigured() && (
          <div className="error mt">
            Admin password abhi set nahi hai. Server par ADMIN_PASSWORD_HASH ya
            ADMIN_PASSWORD environment variable set karein (README dekhein), phir login hoga.
          </div>
        )}
        {params?.error && <div className="error mt">Password ghalat hai. Dobara try karein.</div>}
        {params?.busy && (
          <div className="error mt">Bohat zyada koshishen ho gayi hain. 15 minute baad dobara try karein.</div>
        )}
        <form action="/api/admin/login" method="post" className="mt">
          <div className="field">
            <label htmlFor="password">Admin Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          <button className="btn btn-cyan" type="submit" style={{ width: "100%" }}>Login</button>
        </form>
      </div>
    </div>
  );
}
