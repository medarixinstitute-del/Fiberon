import Link from "next/link";
import { PACKAGES, WHATSAPP_DISPLAY, waLink } from "../lib/constants";
import { money } from "../lib/dates";

export default function HomePage() {
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <span className="tag">UNLIMITED INTERNET • HALAH PUR</span>
          <h1>
            Fast, Unlimited WiFi for <span>Your Home &amp; Shop</span>
          </h1>
          <p>
            Fiberon, your Internet Service Provider, brings unlimited internet to
            Halah Pur with simple monthly packages — no data limit, no tension.
            Open 24 hours.
          </p>
          <div className="hero-cta">
            <a
              className="btn btn-green"
              href={waLink("Assalam o Alaikum, mujhe Fiberon new connection chahiye.")}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
            <Link className="btn btn-outline" href="/customer">
              My Package / Renew
            </Link>
            <Link className="btn btn-outline" href="/complaint">
              Complaint Karein
            </Link>
          </div>
        </div>
      </div>

      <div className="wrap">
        <div className="stats">
          <div className="stat"><b>Unlimited</b><span>No data limit</span></div>
          <div className="stat"><b>24 Hours</b><span>Open every day</span></div>
          <div className="stat"><b>Halah Pur</b><span>Service area</span></div>
          <div className="stat"><b>From Rs. 2,200</b><span>Per month</span></div>
        </div>

        <section className="showcase" aria-label="Fiberon network">
          <figure className="showcase-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/router.jpg" alt="Modern WiFi router for fast home internet" loading="lazy" />
            <figcaption>
              <strong>Strong WiFi, Har Kamray Mein</strong>
              <span>Modern router ke saath ghar aur shop mein smooth, unlimited internet.</span>
            </figcaption>
          </figure>
          <figure className="showcase-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/tower.jpg" alt="Fiberon internet tower with antennas against the sky" loading="lazy" />
            <figcaption>
              <strong>Apna Local Network</strong>
              <span>Halah Pur ke liye Fiberon ka apna network, 24 hours support ke saath.</span>
            </figcaption>
          </figure>
        </section>

        <section className="coming-soon" aria-label="Coming soon">
          <span className="tag">COMING SOON</span>
          <h2>Updated Jerry Network — Coming Soon</h2>
          <p>
            Fiberon apna network aur behtar bana raha hai. Updated Jerry Network ke
            saath faster, more reliable internet jald aa raha hai.
          </p>
        </section>

        <section id="packages">
          <p className="kicker">Monthly Packages</p>
          <h2>Choose Your Speed</h2>
          <p className="lead">Teeno packages unlimited hain. Apni zaroorat ke hisaab se speed chunein.</p>
          <div className="packages">
            {PACKAGES.map((p) => (
              <div key={p.mbps} className={"pkg" + (p.popular ? " popular" : "")}>
                {p.popular && <span className="badge">POPULAR</span>}
                <h3>{p.name} Package</h3>
                <div className="speed">{p.mbps} <small>Mbps</small></div>
                <div className="price">{money(p.fee)} <span>/ month • Unlimited</span></div>
                <ul>
                  <li>Unlimited internet, no data limit</li>
                  <li>Home aur shop dono ke liye</li>
                  <li>WhatsApp par support, 24 hours</li>
                </ul>
                <a
                  className="btn btn-cyan"
                  href={waLink(`Assalam o Alaikum, mujhe Fiberon ${p.mbps} Mbps package (${money(p.fee)}/month) chahiye.`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp Par Order Karein
                </a>
              </div>
            ))}
          </div>
          <p className="note">
            Installation charges: Rs. 8,000 se Rs. 12,000 tak — wire ki lambai aur
            location par depend karta hai. Exact amount location check ke baad confirm hoga.
          </p>
        </section>

        <section className="referral" aria-label="Referral offer">
          <p className="kicker">Refer &amp; Earn</p>
          <h2>Get 1 Month <span className="gold-text">FREE</span></h2>
          <p className="lead">
            Share Fiberon with your friends and neighbours. When they get a new
            WiFi setup installed through your referral, we reward you with a
            free or half-price month of internet.
          </p>
          <div className="referral-grid">
            <div className="referral-card referral-best">
              <span className="badge">BEST OFFER</span>
              <div className="referral-count">2 <small>Referrals</small></div>
              <h3>One Month Completely Free</h3>
              <p>
                Refer <strong>two new customers</strong> for a new WiFi setup
                and enjoy <strong>one month of free internet</strong> on us.
              </p>
            </div>
            <div className="referral-card">
              <div className="referral-count">1 <small>Referral</small></div>
              <h3>One Month at Half Price</h3>
              <p>
                Refer <strong>one new customer</strong> for a new WiFi setup
                and get your next month at <strong>half payment</strong>.
              </p>
            </div>
          </div>
          <p className="mt referral-cta">
            <a
              className="btn btn-gold"
              href={waLink("Assalam o Alaikum, I would like to claim the Fiberon Refer & Earn offer (1 month free). I have a referral for a new WiFi setup.")}
              target="_blank"
              rel="noreferrer"
            >
              Claim This Offer on WhatsApp: {WHATSAPP_DISPLAY}
            </a>
          </p>
        </section>

        <section>
          <p className="kicker">Why Fiberon</p>
          <h2>Smooth. Secure. Speedy.</h2>
          <div className="grid3">
            <div className="card">
              <h3>Unlimited Data</h3>
              <p>Poora month bina data limit ke internet. Video, classes aur kaam, sab aaram se.</p>
            </div>
            <div className="card">
              <h3>Simple Monthly Packages</h3>
              <p>Koi chhupa charge nahi. Package, deadline aur renew sab apni Customer ID se online dekhein.</p>
            </div>
            <div className="card">
              <h3>Local Support</h3>
              <p>Halah Pur ki apni service. Masla ho to WhatsApp karein, hum 24 hours available hain.</p>
            </div>
          </div>
        </section>

        <section>
          <p className="kicker">New Connection</p>
          <h2>Connection Kaise Milega?</h2>
          <div className="grid3">
            <div className="card"><h3>1. WhatsApp Karein</h3><p>{WHATSAPP_DISPLAY} par message karein aur apna area batayein.</p></div>
            <div className="card"><h3>2. Location Check</h3><p>Hum wire aur location check karke installation charges confirm karenge.</p></div>
            <div className="card"><h3>3. Internet Start</h3><p>Installation ke baad aap ko Customer ID milegi, jis se deadline aur renew online hoga.</p></div>
          </div>
          <p className="mt">
            <Link className="btn btn-navy" href="/customer">Already a customer? Apna package dekhein</Link>
          </p>
        </section>
      </div>
    </>
  );
}
