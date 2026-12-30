import { redirect } from "next/navigation";
import { isAdmin } from "../../../../lib/auth";
import AdminNav from "../../../../components/AdminNav";
import CustomerForm from "../../../../components/CustomerForm";

export const dynamic = "force-dynamic";

export default async function NewCustomerPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <div className="wrap page">
      <p className="kicker">Fiberon Admin</p>
      <h2>Add New Customer</h2>
      <AdminNav />
      <div className="panel panel-wide">
        <p className="muted" style={{ marginBottom: 18 }}>
          Customer ID khud banegi, FIB100 se agay number barhta jayega (jaise FIB101). Save karne ke baad ID
          customer ko WhatsApp par bhej dein.
        </p>
        <CustomerForm submitLabel="Add Customer" />
      </div>
    </div>
  );
}
