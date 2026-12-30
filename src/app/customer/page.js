export const dynamic = "force-dynamic";

export default async function CustomerLookupPage({ searchParams }) {
  const params = await searchParams;
  return (
    <div className="wrap page">
      <div className="panel">
        <p className="kicker">Customer Portal</p>
        <h2>Apna Package Dekhein</h2>
        <p className="lead">
          Apni Customer ID likhein, jaise <strong>FIB-1234</strong>. Aap ko apna
          package, deadline aur renew options nazar ayenge.
        </p>
        {params?.error && (
          <div className="error mt">
            Ye Customer ID nahi mili. ID dobara check karke likhein, ya WhatsApp par hum se pooch lein.
          </div>
        )}
        {params?.busy && (
          <div className="error mt">Bohat zyada koshishen ho gayi hain. Kuch minutes baad dobara try karein.</div>
        )}
        <form action="/api/customer/lookup" method="post" className="mt">
          <div className="field">
            <label htmlFor="customer_id">Customer ID</label>
            <input
              id="customer_id"
              name="customer_id"
              placeholder="FIB-1234"
              autoComplete="off"
              required
              style={{ textTransform: "uppercase" }}
            />
          </div>
          <button className="btn btn-cyan" type="submit" style={{ width: "100%" }}>
            Package Dekhein
          </button>
        </form>
        <p className="muted mt">
          ID bhool gaye hain? WhatsApp karein: <strong>0345-6872272</strong>
        </p>
      </div>
    </div>
  );
}
