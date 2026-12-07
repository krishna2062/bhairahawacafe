import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Reveal } from './Reveal';
import { BusinessHour } from '../types';

interface FooterProps {
  onNavigate: (path: string) => void;
  settings: Record<string, string>;
  hours: BusinessHour[];
}

export function Footer({ onNavigate, settings, hours }: FooterProps) {
  const landline = settings.landline || '+977-71-588555';
  const whatsapp = settings.mobile_whatsapp || '+977-9715188555';
  const email = settings.email || 'info@bhwcafe.com';
  const address = settings.address || 'Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal';
  const slogan = settings.slogan || 'Authentic Taste. Warm Hospitality.';
  const nepaliMotto = settings.nepali_motto || 'अतिथि देवो भवः';
  const facebookUrl = settings.facebook_url || 'https://www.facebook.com/bhwcafe';
  const instagramUrl = settings.instagram_url || 'https://www.instagram.com/bhwcafethakali/';
  const tiktokUrl = settings.tiktok_url || 'https://www.tiktok.com/@bhwcafethakali';
  const primaryHour = hours[0];

  return (
    <footer className="bg-[#201B17] text-[#F6F0E7] border-t border-[#C9A66B]/20">
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#F6F0E7]/12">
          <div className="space-y-4">
            <div>
              <p className="font-serif text-2xl font-semibold text-white">
                Bhairahawa Cafe
              </p>
              <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B] mt-1">
                &amp; Thakali Restaurant
              </p>
            </div>
            <p className="text-sm text-[#F6F0E7]/75 leading-relaxed">
              {slogan} Serving traditional Nepali Thakali platters, handcrafted momos,
              charcoal tandoori, and freshly brewed coffee since January 15, 2023.
            </p>
            <p className="text-sm text-[#C9A66B] font-medium">{nepaliMotto}</p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#C9A66B] font-sans font-semibold mb-5">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F6F0E7]/80">
              {[
                { label: 'Home', path: '/' },
                { label: 'Our Heritage & Story', path: '/about' },
                { label: 'Our Services', path: '/services' },
                { label: 'Digital Menu', path: '/menu' },
                { label: 'Photo Gallery', path: '/gallery' },
                { label: 'Reserve a Table', path: '/reservation' },
                { label: 'Contact & Directions', path: '/contact' },
                { label: 'Admin Portal', path: '/admin' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="hover:text-[#C9A66B] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#C9A66B] font-sans font-semibold mb-5">
              Visit &amp; Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#F6F0E7]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B96B3D] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B96B3D] shrink-0" />
                <a href={`tel:${landline.replace(/\s+/g, '')}`} className="hover:text-white">
                  {landline}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#B96B3D] shrink-0" />
                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: {whatsapp}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B96B3D] shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white">
                  {email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#C9A66B] font-sans font-semibold mb-5">
              Opening Hours
            </h3>
            <div className="space-y-3 text-sm text-[#F6F0E7]/80">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#B96B3D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-medium">
                    {primaryHour?.dayLabel || 'Sunday – Saturday (Daily)'}
                  </p>
                  <p className="text-xs text-[#F6F0E7]/70 mt-1">
                    Cafe &amp; Dining: {primaryHour?.cafeHours || '07:00 AM – 12:00 AM'}
                  </p>
                  <p className="text-xs text-[#F6F0E7]/70">
                    Thakali Kitchen: {primaryHour?.thakaliHours || '11:00 AM – 10:00 PM'}
                  </p>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap gap-4 text-xs uppercase tracking-wider">
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C9A66B] hover:text-white"
                >
                  Facebook <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C9A66B] hover:text-white"
                >
                  Instagram <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C9A66B] hover:text-white"
                >
                  TikTok <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F6F0E7]/60">
          <p>
            © {new Date().getFullYear()} {settings.legal_name || 'Bhairahawa Cafe & Thakali Pvt Ltd'}. All rights reserved.
          </p>
          <p>{settings.footer_note || 'All menu prices are in NPR and inclusive of 13% VAT.'}</p>
        </div>
      </Reveal>
    </footer>
  );
}
