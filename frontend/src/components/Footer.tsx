import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#12081c] text-slate-300">
      <div className="kashi-container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src="/kashi-logo.png"
              alt="Kashi Service"
              className="h-9 w-auto rounded-lg bg-white p-1 object-contain"
            />
            <div>
              <p className="text-sm font-bold text-white">Kashi Service Ecosystem</p>
              <p className="text-[11px] text-[#f5b041]">Trusted Multi-Business Group</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Luxury bridal artistry, turnkey event productions, approved residential colonies, commercial floor leasing &amp; enterprise software engineering.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Our 5 Businesses</h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link href="/golden-beauty" className="hover:text-[#f5b041]">Golden Beauty Parlour &amp; Academy</Link></li>
            <li><Link href="/events" className="hover:text-[#f5b041]">Jay Gurudev Events &amp; Decor</Link></li>
            <li><Link href="/plotting" className="hover:text-[#f5b041]">Real Estate Plotting &amp; Colonies</Link></li>
            <li><Link href="/rent" className="hover:text-[#f5b041]">Office &amp; Commercial Rent</Link></li>
            <li><Link href="/software" className="hover:text-[#f5b041]">RB Software &amp; Tech Hub</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Dedicated Portals</h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link href="/admin/login" className="hover:text-white">Owner / Admin Login</Link></li>
            <li><Link href="/staff/login" className="hover:text-white">Staff Login (Parlour &amp; Software)</Link></li>
            <li><Link href="/student/login" className="hover:text-white">Student &amp; Intern Login</Link></li>
            <li><Link href="/live-queue" className="hover:text-white">Live Floor Queue Board</Link></li>
            <li><Link href="/superadmin/login" className="hover:text-white">Master SuperAdmin Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Head Office &amp; Branches</h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-[#f5b041]" /> +91 98765 43210 / +91 76519 72973</li>
            <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-[#f5b041]" /> hello@kashiservice.in</li>
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f5b041]" /> Naibazar Sathwa Road &amp; Lanka Complex, Varanasi</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Kashi Service Ecosystem. All rights reserved.
      </div>
    </footer>
  );
}
