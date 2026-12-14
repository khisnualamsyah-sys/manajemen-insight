import { Menu, PlusCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSite } from '../../context/SiteContext';
import { DemoBanner, LogoPlaceholder } from '../ui/Common';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/knowledge', label: 'Knowledge' },
  { to: '/study-club', label: 'Study Club' },
  { to: '/webinar', label: 'Webinar' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/about', label: 'About' },
];

export function Navbar({ onOpenSubmit }: { onOpenSubmit: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDemoMode } = useSite();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E7EAF0]">
      {isDemoMode && <DemoBanner />}
      <div className="editorial-container flex h-16 items-center justify-between gap-4">
        <Link to="/" onClick={() => setMobileOpen(false)} aria-label="MANAJEMEN INSIGHT Home">
          <LogoPlaceholder />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-md text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#14243A] bg-[#F7F8FA] font-semibold'
                    : 'text-[#737D8B] hover:text-[#14243A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSubmit}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E7EAF0] bg-white px-3.5 py-2 text-xs font-semibold text-[#14243A] hover:border-[#14243A] transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5 text-[#7D263C]" />
            Kirim Informasi
          </button>
          <Link
            to="/opportunities"
            className="inline-flex items-center rounded-md bg-[#14243A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3452] transition-colors"
          >
            Explore Opportunities
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden rounded-md border border-[#E7EAF0] p-2 text-[#14243A]"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7EAF0] bg-white px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-md text-sm font-medium ${
                  isActive ? 'bg-[#F7F8FA] text-[#14243A] font-semibold' : 'text-[#202833]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-3 border-t border-[#E7EAF0] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSubmit();
              }}
              className="w-full rounded-md border border-[#E7EAF0] px-4 py-2.5 text-xs font-semibold text-[#14243A]"
            >
              Kirim Informasi Peluang
            </button>
            <Link
              to="/opportunities"
              onClick={() => setMobileOpen(false)}
              className="w-full text-center rounded-md bg-[#14243A] px-4 py-2.5 text-xs font-semibold text-white"
            >
              Explore Opportunities
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}