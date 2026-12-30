# Fiberon Website + Admin Panel + Customer Portal

Fiberon (WiFi/internet, Halah Pur) ka complete system:

- **Public website** — packages (6 Mbps Rs. 2,200 / 10 Mbps Rs. 3,200 /
  15 Mbps Rs. 4,700, unlimited), installation Rs. 8,000–12,000, WhatsApp order.
- **Customer portal** — customer sirf apni **Customer ID** (jaise `FIB-4821`,
  koi PIN nahi) daal kar apna package, deadline, din baqi aur renew options
  dekhta hai. Location, phone aur panel price customer ko kabhi nazar nahi aate.
- **Renew (Phase 1)** — customer package choose karke Easypaisa / JazzCash /
  bank transfer se payment karta hai, screenshot WhatsApp par bhejta hai,
  admin panel mein confirm karta hai aur deadline ek month barh jati hai.
  Payment history record hoti hai. Phase 2 mein Safepay gateway isi flow par
  jud sakta hai (code mein `applyRenewal` function gateway webhook ke liye ready hai).
- **Admin panel** (sirf owner) — dashboard, customer list/search/filter,
  add/edit customer (auto random ID), renewal confirm, payment history,
  payment settings, CSV import.

Tech: Next.js (App Router) + Postgres (`DATABASE_URL`, Neon/Supabase free tier).
Koi host-specific API use nahi hui — **Netlify aur Vercel dono par chalta hai.**

## Hosting: Netlify (recommended) ya Vercel?

**Netlify Free recommended hai is business ke liye**, kyunke:

- **Vercel Hobby plan sirf non-commercial use ke liye hai.** Fiberon ek
  business hai, is liye Vercel Hobby par ye site chalana un ki terms ke
  khilaf hoga. Vercel use karna hai to paid Pro plan lena parega.
- **Netlify Free commercial use allow karta hai** aur **300 credits/month**
  deta hai, jo is chhoti si site (18+ customers) ke liye kaafi se zyada hai.

Database dono soorat mein external Postgres (Neon/Supabase) rahega, is liye
baad mein host change karna asaan hai — sirf `DATABASE_URL` wahi rahega.

---

## Local run (apne computer par test)

```bash
cd app
npm install
cp .env.example .env.local   # phir .env.local mein values bharein
npm run dev                  # http://localhost:3000
```

- Agar `DATABASE_URL` khaali hai to app **local demo mode** mein chalti hai:
  ek `.local-data.json` file (gitignored) mein **3 fake demo customers**
  (`FIB-1111`, `FIB-2222`, `FIB-3333`) seed ho jate hain. Ye sirf testing
  ke liye hai — real customers is mode mein kabhi na daalein.
- Admin login ke liye `.env.local` mein `ADMIN_PASSWORD_HASH` (recommended)
  ya `ADMIN_PASSWORD` set karein, warna admin login band rahega.

### Admin password set karna

Hash banayein (password apna rakhein, kisi ko na batayein):

```bash
node -e "console.log(require('crypto').createHash('sha256').update('YOUR_PASSWORD').digest('hex'))"
```

Output ko `ADMIN_PASSWORD_HASH` mein daal dein. Saath `SESSION_SECRET` ke liye:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Deploy — Option A: Netlify (recommended, free)

1. **Database banayein:** [neon.tech](https://neon.tech) (ya Supabase) par
   free account bana kar ek Postgres database banayein. Connection string
   copy karein — yehi `DATABASE_URL` hai. Tables app khud bana leti hai.
2. **GitHub par code push karein:** is `app/` folder ko ek GitHub repository
   mein push karein. ⚠️ Customer data wali CSV, `.env` files aur
   `.local-data.json` kabhi push na karein (`.gitignore` inhein rokta hai).
3. **Netlify par site banayein:** [netlify.com](https://netlify.com) → Add new
   site → Import from GitHub → apni repository select karein. `netlify.toml`
   pehle se maujood hai, build settings khud set ho jayengi
   (`npm run build`, Next.js plugin).
4. **Environment variables set karein:** Netlify → Site configuration →
   Environment variables:
   - `DATABASE_URL` = Neon/Supabase connection string
   - `ADMIN_PASSWORD_HASH` = upar banaya gaya hash
   - `SESSION_SECRET` = random string
5. **Deploy karein.** Site live ho jayegi, jaise `fiberon.netlify.app`.
   Baad mein apna domain bhi Netlify se free connect ho sakta hai.

## Deploy — Option B: Vercel (paid plan chahiye business ke liye)

1. Database Neon/Supabase par banayein (upar wala step 1).
2. Code GitHub par push karein (customer CSV kabhi nahi).
3. [vercel.com](https://vercel.com) → Add New Project → repository import
   karein. Framework Next.js khud detect ho jayega.
4. Settings → Environment Variables mein `DATABASE_URL`,
   `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` set karein.
5. Deploy karein. Yaad rahe: **Vercel Hobby non-commercial hai** — business
   site ke liye Pro plan lena hoga, is liye Netlify behtar free option hai.

---

## Existing 18 customers import karna

Do tareeqay hain, dono mein customer data repo mein nahi jata:

**Tareeqa 1 — Admin panel se (asaan):**
Site live honay ke baad `/admin` login karein → **Import CSV** → apni
customers CSV file upload karein. Result screen par dikhega kitne add/update hue.

**Tareeqa 2 — Script se:**
```bash
DATABASE_URL="postgres://..." npm run import:customers -- /path/to/customers-import-ready.csv
```

CSV columns:
`customer_id, full_name, phone_whatsapp, location_address, router_place,
package_mbps, monthly_fee, panel_price, installation_date,
installation_charges, package_start_date, deadline_date, status, notes`

Dobara import karne par same Customer ID wala customer update ho jata hai;
khaali phone/location/deadline purani value ko nahi mitati.

Import ke baad admin panel mein har customer ki **deadline date, phone aur
location** daal dein (jo list mein missing thay), phir har customer ko us ki
Customer ID WhatsApp par bhej dein.

## Payment numbers set karna

Admin panel → **Payment Settings** mein Easypaisa / JazzCash / bank details
daal dein. Yehi numbers customer ko renew page par nazar ayenge. Jab tak
numbers set nahi, renew page customer ko WhatsApp par rabta karne ko kehta hai.

## Security notes

- Customer IDs random hain (`FIB-xxxx`), seedhi numbering nahi, taake andaza
  lagana mushkil ho. Customer page par sirf package/deadline/status dikhta hai.
- Customer ID lookup aur admin login dono rate-limited hain.
- Admin session signed httpOnly cookie mein hai; password env mein hash ki
  soorat mein rakha jata hai.
- `.env`, `.local-data.json` aur CSV files `.gitignore` mein hain.
  **Real customer data kabhi code, GitHub ya screenshot mein na daalein.**

## Routes

| Route | Kaam |
|---|---|
| `/` | Public home + packages |
| `/customer` | Customer ID se login |
| `/customer/dashboard` | Apna package, deadline, renew options |
| `/customer/renew` | Payment instructions + renew request |
| `/admin/login` | Admin login |
| `/admin` | Dashboard (total/active/expired/expiring/collection/pending) |
| `/admin/customers` | Customer list, search/filter |
| `/admin/customers/new` | Naya customer (auto random ID) |
| `/admin/customers/[id]` | Edit, renew confirm, payment history |
| `/admin/renewals` | Pending renewal requests confirm/reject |
| `/admin/import` | CSV import |
| `/admin/settings` | Easypaisa/JazzCash/bank payment details |
| `/privacy`, `/refund`, `/terms` | Policy pages (gateway approval ke liye) |
