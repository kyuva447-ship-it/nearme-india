import Link from 'next/link';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <BrandLogo className="mb-4 grayscale opacity-70" />
            <p className="text-sm mt-2 font-medium text-slate-300">
              NearMe India — Autonomous Bill Audit &amp; Wholesale Procurement Platform
            </p>
            <p className="text-xs mt-1">
              Built in Bengaluru, Karnataka, India
            </p>
            <div className="mt-4 text-xs space-y-1">
              <p>
                Helpline &amp; WhatsApp:{' '}
                <a href="tel:+918247831885" className="text-emerald-400 hover:text-emerald-300 font-mono font-bold">
                  +91 82478 31885
                </a>{' '}
                ·{' '}
                <a
                  href="https://wa.me/918247831885"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  WhatsApp Chat
                </a>
              </p>
              <p>Platform Support: support@nearme-india.org (On-Site 24/7 Self-Support Desk)</p>
              <p>Headquarters: Bengaluru, Karnataka, India</p>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Company</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-emerald-400 transition-colors">About Us</Link></li>
              <li><Link href="/pricing" className="hover:text-emerald-400 transition-colors">Pricing</Link></li>
              <li><Link href="/contact" className="hover:text-emerald-400 transition-colors">24/7 Self-Support</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-200 mb-4 uppercase tracking-wider">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="hover:text-emerald-400 transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/privacy" className="hover:text-emerald-400 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refund-policy" className="hover:text-emerald-400 transition-colors">Cancellation &amp; Refund Policy</Link></li>
              <li><Link href="/shipping-policy" className="hover:text-emerald-400 transition-colors">Shipping &amp; Delivery Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-center">
          &copy; {new Date().getFullYear()} NearMe India · Built in Bengaluru, Karnataka.
        </div>
      </div>
    </footer>
  );
}
