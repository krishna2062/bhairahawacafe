import { ArrowRight, Calendar } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { BootstrapData, TimelineMilestone } from '../types';

interface AboutPageProps {
  data: BootstrapData;
  onNavigate: (path: string) => void;
}

const FALLBACK_TIMELINE: TimelineMilestone[] = [
  {
    year: 'Jan 15, 2023',
    title: 'The Beginning at Buddha Chowk',
    summary:
      'Opened our doors in Bhairahawa as a welcoming neighbourhood cafe dedicated to fresh coffee, handcrafted momos, and warm conversation.',
  },
  {
    year: '2024',
    title: 'Expanded 24/7 Cafe Identity',
    summary:
      'Introduced round-the-clock cafe hospitality and expanded our Coffee & Bakery counter for late-night travellers and local regulars.',
  },
  {
    year: '2025',
    title: 'A Beloved Gathering Destination',
    summary:
      'Grew into one of Rupandehi’s favourite hangouts for families, students, and Lumbini visitors with Astra Bar & courtyard dining.',
  },
  {
    year: 'May 2026',
    title: 'Thakali Restaurant Expansion',
    summary:
      'Launched our larger dedicated Thakali Dining Hall celebrating traditional brass-platter Thakali Parikar Sets and clay-oven cuisine.',
  },
];

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { settings } = data;
  let timeline = FALLBACK_TIMELINE;
  try {
    if (settings.about_timeline) {
      const parsed = JSON.parse(settings.about_timeline);
      if (Array.isArray(parsed) && parsed.length > 0) timeline = parsed;
    }
  } catch {
    timeline = FALLBACK_TIMELINE;
  }

  return (
    <div className="bg-[#F6F0E7] text-[#201B17]">
      <section className="bg-[#201B17] text-[#F6F0E7] py-16 md:py-24 border-b border-[#C9A66B]/20">
        <Reveal immediate className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
              Established January 15, 2023 · Buddha Chowk, Bhairahawa
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight">
              {settings.slogan || 'Authentic Taste. Warm Hospitality.'}
            </h1>
            <p className="text-base sm:text-lg text-[#F6F0E7]/80 leading-relaxed">
              {settings.about_story}
            </p>
            <p className="text-sm text-[#C9A66B] font-medium pt-2">
              {settings.nepali_motto || 'अतिथि देवो भवः'} — स्वाद, परम्परा र आत्मीय सेवाको संगम।
            </p>
          </div>
        </Reveal>
      </section>

      <section className="py-16 md:py-24 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
              Brand Philosophy
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17]">
              Rooted in Mustang Culinary Heritage, Designed for Today’s Bhairahawa
            </h2>
            <p className="text-base text-[#3B332C] leading-relaxed">
              {settings.brand_intro}
            </p>
            <p className="text-base text-[#3B332C] leading-relaxed">
              Whether a local family gathers around brass Thakali platters for Sunday lunch, friends
              meet over masala tea and pan-seared kothey momos, or travellers heading to Lumbini
              stop for espresso at sunrise, our doors open with the same sincere Nepali warmth.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="aspect-[3/4] overflow-hidden border border-[#201B17]/15">
              <img
                src="/src/assets/images/dining_interior_bhairahawa_1796649761434.jpg"
                alt="Restaurant dining interior in Bhairahawa"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="aspect-[3/4] overflow-hidden border border-[#201B17]/15 mt-8">
              <img
                src="/src/assets/images/hero_thakali_platter_1796649753564.jpg"
                alt="Traditional Thakali Khana Set"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Visual Timeline */}
      <section className="py-16 md:py-24 bg-white border-b border-[#201B17]/12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
              Our Journey
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17] mt-2">
              Milestones From 2023 to May 2026
            </h2>
          </Reveal>

          <div className="space-y-0 border-l border-[#201B17]/20 ml-3 sm:ml-4">
            {timeline.map((step, index) => (
              <Reveal key={step.year} delay={index * 0.07} className="relative pl-8 sm:pl-12 pb-12 last:pb-0">
                <span className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 bg-[#B96B3D] border-2 border-[#F6F0E7]" />
                <div className="bg-[#F6F0E7] border border-[#201B17]/12 p-6 sm:p-8">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#B96B3D] font-semibold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      0{index + 1} · {step.year}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#201B17] mt-2">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#3B332C] mt-3 leading-relaxed">
                    {step.summary}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Three Distinct Venue Experiences */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-10">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
              Our Spaces
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17] mt-2">
              Three Experiences at Buddha Chowk
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Coffee & Bakery',
                desc: 'Morning espresso, latte art, iced coffees, fresh bakery treats, and relaxed tables for work or conversation.',
                img: '/src/assets/images/cafe_coffee_bakery_1796649754834.jpg',
              },
              {
                name: 'Thakali Kitchen',
                desc: 'Full traditional Thakali Parikar sets, clay-oven tandoori, fragrant biryanis, and homestyle family dining.',
                img: '/src/assets/images/hero_thakali_platter_1796649753564.jpg',
              },
              {
                name: 'Astra Bar & Courtyard',
                desc: 'Evening hangout destination for sizzlers, Nepali Choila & Tass platters, refreshing coolers, and celebrations.',
                img: '/src/assets/images/dining_interior_bhairahawa_1796649761434.jpg',
              },
            ].map((space, idx) => (
              <Reveal key={space.name} delay={idx * 0.08} className="bg-white border border-[#201B17]/12 overflow-hidden">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={space.img}
                    alt={space.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#201B17]">{space.name}</h3>
                  <p className="text-sm text-[#3B332C] leading-relaxed">{space.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/reservation')}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#B96B3D] text-white text-sm font-medium hover:bg-[#9A552D] transition-colors cursor-pointer"
            >
              Reserve Your Table <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#201B17] text-[#201B17] text-sm font-medium hover:bg-[#201B17] hover:text-white transition-colors cursor-pointer"
            >
              Explore Full Menu
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
