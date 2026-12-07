import { Menu, Phone, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  announcementText?: string;
  landline?: string;
  whatsapp?: string;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Menu', path: '/menu' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar({
  currentPath,
  onNavigate,
  announcementText = 'Authentic Thakali Khana & Specialty Coffee Daily · Buddha Chowk, Bhairahawa',
  landline = '+977-71-588555',
  whatsapp = '+977-9715188555',
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  const whatsappDigits = whatsapp.replace(/\D/g, '');

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-[#201B17] text-[#F6F0E7] text-xs border-b border-[#C9A66B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <p className="truncate tracking-wide text-[#F6F0E7]/90">{announcementText}</p>
          <div className="hidden md:flex items-center gap-5 shrink-0 font-mono text-[11px] tracking-wider">
            <a
              href={`tel:${landline.replace(/\s+/g, '')}`}
              className="hover:text-[#C9A66B] transition-colors inline-flex items-center gap-1.5"
            >
              <Phone className="w-3 h-3 text-[#C9A66B]" />
              {landline}
            </a>
            <span className="text-[#C9A66B]/40">|</span>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#C9A66B] transition-colors"
            >
              WhatsApp {whatsapp}
            </a>
          </div>
        </div>
      </div>

      <nav
        aria-label="Primary Navigation"
        className="bg-[#F6F0E7]/95 backdrop-blur-md border-b border-[#201B17]/12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => go('/')}
            className="text-left group cursor-pointer shrink-0 focus:outline-none"
          >
            <span className="block font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#201B17] group-hover:text-[#B96B3D] transition-colors">
              Bhairahawa Cafe
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-[#B96B3D] font-medium">
              &amp; Thakali Restaurant
            </span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const active =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`relative py-2 text-sm tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#B96B3D] font-semibold'
                      : 'text-[#201B17]/80 hover:text-[#201B17] font-medium'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#B96B3D]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => go('/reservation')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#B96B3D] hover:bg-[#9A552D] text-white text-xs sm:text-sm font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap"
            >
              Reserve a Table
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 text-[#201B17] hover:bg-[#201B17]/5 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-[#F6F0E7] border-t border-[#201B17]/10 px-4 py-5 space-y-2">
            {NAV_LINKS.map((item) => {
              const active =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className={`block w-full text-left px-3 py-2.5 text-base font-medium border-b border-[#201B17]/8 ${
                    active ? 'text-[#B96B3D]' : 'text-[#201B17]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => go('/reservation')}
                className="w-full py-3 bg-[#B96B3D] text-white text-sm font-medium tracking-wide cursor-pointer"
              >
                Reserve a Table
              </button>
              <button
                type="button"
                onClick={() => go('/admin')}
                className="w-full py-2.5 border border-[#201B17]/20 text-[#201B17]/80 text-xs uppercase tracking-widest cursor-pointer"
              >
                Staff &amp; Admin Portal
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
