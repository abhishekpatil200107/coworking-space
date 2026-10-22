import { Link } from "react-router-dom";
import { Building2, Mail, MapPin } from "lucide-react";

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-slate-950 text-slate-300">
      <div className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="public-brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-white"><Building2 size={20} /></span>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">SmartSpace</span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-slate-400">Discover, compare and request coworking spaces in one place. Built for freelancers, growing teams and the owners who host them.</p>
          </div>
          <nav aria-label="Footer navigation">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Explore</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/spaces" className="transition hover:text-white">Browse spaces</Link></li>
              <li><Link to="/#about" className="transition hover:text-white">About</Link></li>
              <li><Link to="/#contact" className="transition hover:text-white">Contact</Link></li>
            </ul>
          </nav>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Account</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/login" className="transition hover:text-white">Sign in</Link></li>
              <li><Link to="/register" className="transition hover:text-white">Create account</Link></li>
              <li><Link to="/forgot-password" className="transition hover:text-white">Reset password</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Platform</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2"><MapPin size={15} className="text-slate-500" /> Approved listings only</li>
              <li className="flex items-center gap-2"><Mail size={15} className="text-slate-500" /> Enquire via each listing</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SmartSpace. All rights reserved.</p>
          <p>Work smarter, from a space that fits.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
