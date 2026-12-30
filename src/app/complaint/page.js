import Link from "next/link";
import { COMPLAINT_TYPES } from "../../lib/db";
import { WHATSAPP_DISPLAY, waLink } from "../../lib/constants";

export const dynamic = "force-dynamic";

export default async function ComplaintPage({ searchParams }) {
  const params = await searchParams;
  return (
    <div className="wrap page">
      <div className="panel">
        <p className="kicker">Complaint Portal</p>
        <h2>Apni Complaint Darj Karein</h2>
        <p className="lead" style={{ marginBottom: 22 }}>
          Internet ka koi masla hai? Apni Customer ID ke saath complaint bhej dein,
          Fiberon team jald rabta karegi.
        </p>

        {params?.sent ? (
          <div className="success">
            <strong>Complaint mil gayi hai.</strong> Shukriya, hum jald aap se rabta
            karenge. Zaroorat ho to WhatsApp par bhi message kar sakte hain:{" "}
            <a href={waLink("Assalam o Alaikum, maine Fiberon website par complaint darj ki hai.")} target="_blank" rel="noreferrer" style={{ fontWeight: 800 }}>
              {WHATSAPP_DISPLAY}
            </a>
            <p className="mt">
              <Link className="btn btn-navy btn-small" href="/customer">Apna Package Dekhein</Link>{" "}
              <Link className="btn btn-cyan btn-small" href="/">Home</Link>
            </p>
          </div>
        ) : (
          <>
            {params?.error && (
              <div className="error">
                Customer ID sahi nahi lagi, ya complaint mukammal nahi thi. ID dobara
                check karke bhejein, jaise <strong>FIB101</strong>.
              </div>
            )}
            {params?.busy && (
              <div className="error">Bohat zyada koshishein ho gayi hain. Kuch minute baad dobara try karein.</div>
            )}
            <form action="/api/complaint" method="post">
              <div className="field">
                <label htmlFor="customer_id">Customer ID *</label>
                <input id="customer_id" name="customer_id" placeholder="FIB101" required autoComplete="off" />
              </div>
              <div className="field">
                <label htmlFor="type">Maslay ki qisam *</label>
                <select id="type" name="type" required defaultValue="No Internet">
                  {COMPLAINT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="message">Tafseel *</label>
                <textarea id="message" name="message" rows="4" required maxLength="2000" placeholder="Masla kab se hai, kya ho raha hai…" />
              </div>
              <div className="field">
                <label htmlFor="contact_phone">Rabta number (optional)</label>
                <input id="contact_phone" name="contact_phone" placeholder="03xx-xxxxxxx" autoComplete="tel" />
              </div>
              <button className="btn btn-cyan" type="submit" style={{ width: "100%" }}>
                Complaint Bhejein
              </button>
            </form>
            <p className="muted mt">
              Fori madad ke liye WhatsApp karein:{" "}
              <a href={waLink("Assalam o Alaikum, mujhe Fiberon internet mein masla hai.")} target="_blank" rel="noreferrer" style={{ fontWeight: 800 }}>
                {WHATSAPP_DISPLAY}
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
