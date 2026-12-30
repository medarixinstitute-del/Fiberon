import "./globals.css";
import Link from "next/link";
import { WHATSAPP_DISPLAY, waLink } from "../lib/constants";

export const viewport = { width: "device-width", initialScale: 1 };

export const metadata = {
  title: "Fiberon — Smooth. Secure. Speedy. | Unlimited Internet in Halah Pur",
  description:
    "Fiberon provides unlimited WiFi internet in Halah Pur. Monthly packages from Rs. 2,200. New connection ke liye WhatsApp karein: 0345-6872272.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="wrap nav">
            <Link href="/" className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Fiberon logo" className="mark" />
              <span>
                FIBER<span className="logo-on">ON</span>
                <small>SMOOTH. SECURE. SPEEDY.</small>
              </span>
            </Link>
            <nav className="navlinks">
              <Link href="/#packages">Packages</Link>
              <Link href="/customer">My Package</Link>
              <Link href="/complaint">Complaint</Link>
              <a href={waLink("Assalam o Alaikum, mujhe Fiberon new connection chahiye.")} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <Link href="/admin" className="btn btn-cyan btn-small">
                Admin Login
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap footer-grid">
            <div>
              <strong>FIBERON</strong> — Internet Service Provider
              <p>Smooth. Secure. Speedy. Unlimited internet in Halah Pur. Open 24 hours.</p>
              <p>WhatsApp / Call: {WHATSAPP_DISPLAY}</p>
            </div>
            <div className="footer-links">
              <Link href="/customer">My Package / Renew</Link>
              <Link href="/complaint">Complaint Portal</Link>
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/refund">Refund Policy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
