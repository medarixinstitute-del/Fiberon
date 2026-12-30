import Link from "next/link";
import { redirect } from "next/navigation";
import { currentCustomerId } from "../../../lib/auth";
import { getCustomer, getSettings } from "../../../lib/db";
import { fmtDate, money } from "../../../lib/dates";
import { packageByMbps, waLink } from "../../../lib/constants";

export const dynamic = "force-dynamic";

export default async function RenewPage({ searchParams }) {
  const params = await searchParams;
  const id = await currentCustomerId();
  if (!id) redirect("/customer");
  const c = await getCustomer(id);
  if (!c) redirect("/customer?error=1");
  const pkg = packageByMbps(params?.mbps || c.package_mbps);
  const settings = await getSettings();
  const done = params?.done === "1";

  const waText =
    `Assalam o Alaikum, main Fiberon customer ${c.id} hoon. ` +
    `Maine ${pkg.mbps} Mbps package (${money(pkg.fee)}) ke liye payment kar di hai. ` +
    `Screenshot bhej raha hoon, please confirm karke deadline barha dein.`;

  const methods = [
    { key: "Easypaisa", name: settings.easypaisa_name, number: settings.easypaisa_number },
    { key: "JazzCash", name: settings.jazzcash_name, number: settings.jazzcash_number },
    { key: "Bank Transfer", name: [settings.bank_name, settings.bank_title].filter(Boolean).join(" — "), number: settings.bank_account },
  ].filter((m) => m.number);

  return (
    <div className="wrap page">
      <div className="panel">
        <p className="kicker">Package Renew</p>
        <h2>{pkg.mbps} Mbps — {money(pkg.fee)}/month</h2>
        <p className="lead">
          Customer ID: <strong>{c.id}</strong>
          {c.deadline_date ? <> • Current deadline: <strong>{fmtDate(c.deadline_date)}</strong></> : null}
        </p>

        {done ? (
          <>
            <div className="success mt">
              Aap ki renew request mil gayi hai. Ab payment ka screenshot WhatsApp par
              bhej dein. Confirm hotay hi aap ki deadline ek month barh jayegi.
            </div>
            <a className="btn btn-green" style={{ width: "100%" }} href={waLink(waText)} target="_blank" rel="noreferrer">
              WhatsApp Par Screenshot Bhejein
            </a>
            <p className="mt"><Link href="/customer/dashboard">← Wapas apne package par</Link></p>
          </>
        ) : (
          <>
            <div className="pay-box">
              <h3>Payment Kaise Karein?</h3>
              {methods.length ? (
                methods.map((m) => (
                  <p key={m.key} style={{ marginBottom: 10 }}>
                    <strong>{m.key}:</strong> {m.number}
                    {m.name ? <> ({m.name})</> : null}
                  </p>
                ))
              ) : (
                <p>
                  Payment number ke liye WhatsApp par rabta karein: <strong>0345-6872272</strong>.
                  Easypaisa, JazzCash ya bank transfer se payment ho sakti hai.
                </p>
              )}
              {settings.payment_note && <p className="muted">{settings.payment_note}</p>}
              <p className="muted">
                Payment ke baad screenshot WhatsApp par bhejein. Hum confirm karke
                deadline ek month barha dein ge.
              </p>
            </div>

            <form action="/api/customer/renew-request" method="post">
              <input type="hidden" name="mbps" value={pkg.mbps} />
              <div className="field">
                <label htmlFor="method">Payment method</label>
                <select id="method" name="method">
                  <option>Easypaisa</option>
                  <option>JazzCash</option>
                  <option>Bank Transfer</option>
                  <option>Cash</option>
                </select>
              </div>
              <button className="btn btn-cyan" type="submit" style={{ width: "100%" }}>
                Maine Payment Kar Di Hai / Karne Laga Hoon
              </button>
            </form>
            <p className="mt">
              <a href={waLink(waText)} target="_blank" rel="noreferrer">
                Ya seedha WhatsApp par message karein →
              </a>
            </p>
            <p className="mt"><Link href="/customer/dashboard">← Wapas</Link></p>
          </>
        )}
      </div>
    </div>
  );
}
