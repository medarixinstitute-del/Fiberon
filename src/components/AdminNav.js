import Link from "next/link";
import { usingLocalFallback } from "../lib/db";

export default function AdminNav() {
  return (
    <>
      <div className="admin-nav">
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/customers">Customers</Link>
        <Link href="/admin/customers/new">Add Customer</Link>
        <Link href="/admin/renewals">Renewals</Link>
        <Link href="/admin/complaints">Complaints</Link>
        <Link href="/admin/import">Import CSV</Link>
        <Link href="/admin/settings">Payment Settings</Link>
        <form action="/api/admin/logout" method="post">
          <button type="submit">Logout</button>
        </form>
      </div>
      {usingLocalFallback() && (
        <div className="error">
          Local demo mode: DATABASE_URL is not set, so fake demo data is being used.
          Set DATABASE_URL (Neon/Supabase) before real use.
        </div>
      )}
    </>
  );
}
