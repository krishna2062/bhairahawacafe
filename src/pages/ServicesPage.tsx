import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Reveal } from '../components/Reveal';
import { BootstrapData } from '../types';

interface ServicesPageProps {
  data: BootstrapData;
  onNavigate: (path: string) => void;
}

export function ServicesPage({ data, onNavigate }: ServicesPageProps) {
  const { settings, services, hours } = data;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const whatsapp = settings.mobile_whatsapp || '+977-9715188555';
  const landline = settings.landline || '+977-71-588555';
  const primaryHour = hours[0];

  const categories = ['All', ...Array.from(new Set(services.map((s) => s.categoryLabel)))];
  const visibleServices =
    selectedCategory === 'All'
      ? services
      : services.filter((s) => s.categoryLabel === selectedCategory);

  return (
    <div className="bg-[#F6F0E7] text-[#201B17] min-h-screen">
      {/* Editorial Hero Header */}
      <section className="bg-[#201B17] text-[#F6F0E7] border-b border-[#C9A66B]/20">
        <Reveal immediate className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <p className="text-xs uppercase tracking-[0.24em] text-[#C9A66B]">
            Services &amp; Hospitality · सेवा र आतिथ्य
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white mt-3 max-w-4xl leading-tight">
            {settings.services_heading || 'Crafted Hospitality for Every Table & Occasion.'}
          </h1>
          <p className="text-base sm:text-lg text-[#F6F0E7]/82 max-w-2xl mt-5 leading-relaxed">
            {settings.services_subheading ||
              'From authentic Mustang-style Thakali family meals and all-day specialty coffee to private celebrations, Lumbini tour group dining, and fresh takeaway orders at Buddha Chowk.'}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/reservation')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#B96B3D] hover:bg-[#9A552D] text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
            >
              Reserve Table or Group Event
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#C9A66B]/50 hover:bg-[#F6F0E7] hover:text-[#201B17] text-[#F6F0E7] text-sm font-medium tracking-wide transition-colors cursor-pointer"
            >
              Explore Complete Menu
            </button>
          </div>
        </Reveal>
      </section>

      {/* Filter Strip */}
      {categories.length > 2 && (
        <section className="bg-white border-b border-[#201B17]/12 sticky top-[100px] md:top-[116px] z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#201B17] text-white border-[#201B17] font-semibold'
                      : 'bg-[#F6F0E7]/60 text-[#3B332C] border-[#201B17]/15 hover:border-[#B96B3D]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Services Editorial List */}
      <section className="py-16 md:py-24 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {visibleServices.length === 0 ? (
            <div className="bg-white border border-[#201B17]/12 p-12 text-center text-[#3B332C]">
              No active services found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {visibleServices.map((service, index) => {
                const bulletList = (service.highlights || '')
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean);

                return (
                  <Reveal
                    key={service.id}
                    delay={(index % 2) * 0.08}
                    className="bg-white border border-[#201B17]/12 flex flex-col overflow-hidden group"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-[#201B17]">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 bg-[#201B17]/85 backdrop-blur-sm text-[#C9A66B] px-3 py-1 font-mono text-xs tracking-[0.18em] tabular-nums">
                        {String(index + 1).padStart(2, '0')} · {service.categoryLabel}
                      </div>
                      {service.isFeatured && (
                        <div className="absolute top-4 right-4 bg-[#B96B3D] text-white px-3 py-1 text-[10px] uppercase tracking-[0.18em] font-semibold">
                          Signature
                        </div>
                      )}
                    </div>

                    <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <div>
                          {service.nepaliSubtitle && (
                            <p className="text-xs font-medium text-[#B96B3D]">
                              {service.nepaliSubtitle}
                            </p>
                          )}
                          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17] mt-1">
                            {service.title}
                          </h2>
                        </div>

                        <p className="text-sm sm:text-base text-[#3B332C] leading-relaxed">
                          {service.description}
                        </p>

                        {bulletList.length > 0 && (
                          <ul className="space-y-2 pt-2 border-t border-[#201B17]/10">
                            {bulletList.map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2.5 text-sm text-[#3B332C]"
                              >
                                <Check className="w-4 h-4 text-[#B96B3D] shrink-0 mt-0.5" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="pt-5 border-t border-[#201B17]/12 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#3B332C]">
                          {service.timingOrCapacity && (
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#B96B3D]" />
                              {service.timingOrCapacity}
                            </span>
                          )}
                          {service.priceNote && (
                            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#B96B3D]">
                              <Sparkles className="w-3.5 h-3.5" />
                              {service.priceNote}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onNavigate('/reservation')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#201B17] hover:bg-[#B96B3D] text-white text-xs uppercase tracking-[0.14em] font-medium transition-colors cursor-pointer"
                          >
                            Book This Experience
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <a
                            href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                              `Namaste Bhairahawa Cafe & Thakali! I would like to inquire about: ${service.title}`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#201B17]/20 hover:border-[#B96B3D] text-xs uppercase tracking-[0.14em] text-[#201B17] transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-[#B96B3D]" />
                            WhatsApp Desk
                          </a>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Group Dining & Direct Coordination CTA */}
      <section className="py-16 md:py-20 bg-white border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
                Tailored Arrangements · Buddha Chowk
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17]">
                Planning a Family Feast, Birthday, or Lumbini Group Stop?
              </h2>
              <p className="text-sm sm:text-base text-[#3B332C] leading-relaxed max-w-2xl">
                Our hospitality team coordinates seating, pre-selected Thakali platters, snack
                trays, and celebration arrangements for families, college groups, and corporate
                visitors across Bhairahawa and Siddharthanagar.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#201B17]/10 text-xs text-[#3B332C]">
                <div className="flex items-start gap-2">
                  <Users className="w-4 h-4 text-[#B96B3D] shrink-0 mt-0.5" />
                  <span>Tables for 2 to 40 guests</span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#B96B3D] shrink-0 mt-0.5" />
                  <span>{primaryHour?.cafeHours || '07:00 AM – 12:00 AM'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#B96B3D] shrink-0 mt-0.5" />
                  <span>Buddha Chowk Landmark</span>
                </div>
              </div>
            </Reveal>

            <Reveal
              delay={0.08}
              className="lg:col-span-5 bg-[#201B17] text-[#F6F0E7] p-8 sm:p-10 space-y-6"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#C9A66B]">
                  Direct Hospitality Desk
                </p>
                <p className="font-serif text-2xl text-white mt-1">
                  Speak With Our Team
                </p>
              </div>

              <div className="space-y-2 text-sm tabular-nums">
                <p>Landline: {landline}</p>
                <p>WhatsApp / Mobile: {whatsapp}</p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/reservation')}
                  className="px-5 py-3 bg-[#B96B3D] hover:bg-[#9A552D] text-white text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer"
                >
                  Request Reservation
                </button>
                <a
                  href={`tel:${landline.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#C9A66B]/40 hover:border-[#C9A66B] text-[#F6F0E7] text-xs uppercase tracking-wider transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C9A66B]" /> Call Now
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="px-4 py-3 text-xs uppercase tracking-wider text-[#C9A66B] hover:text-white underline cursor-pointer"
                >
                  Send Message
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
