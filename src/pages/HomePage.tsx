import {
  ArrowRight,
  Clock,
  Coffee,
  Compass,
  Flame,
  HeartHandshake,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { BootstrapData } from '../types';

interface HomePageProps {
  data: BootstrapData;
  onNavigate: (path: string) => void;
}

const IMAGES = {
  thakali: '/src/assets/images/hero_thakali_platter_1796649753564.jpg',
  interior: '/src/assets/images/dining_interior_bhairahawa_1796649761434.jpg',
  momo: '/src/assets/images/dish_momo_platter_1796649753663.jpg',
  tandoori: '/src/assets/images/dish_tandoori_curry_1796649754570.jpg',
  cafe: '/src/assets/images/cafe_coffee_bakery_1796649754834.jpg',
  drinksIceCream: '/src/assets/images/dessert_ice_cream_drinks_1796649754669.jpg',
};

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  tagEn: string;
  tagNe: string;
  titleEn: string;
  titleNe: string;
  fromScale: number;
  toScale: number;
  fromX: string;
  toX: string;
  fromY: string;
  toY: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'thakali',
    image: IMAGES.thakali,
    alt: 'Authentic Nepali Thakali Khana Set served with brass bowls and ghee',
    tagEn: 'Signature Platter · Thakali Kitchen',
    tagNe: 'विशेष परिकार · थकाली भान्छा',
    titleEn: 'Traditional Brass Thali with Mustang Spices & Pure Ghee',
    titleNe: 'मुस्ताङ्गी मसला र शुद्ध घिउ सहितको मौलिक काँसको थकाली थाली',
    fromScale: 1.02,
    toScale: 1.12,
    fromX: '0%',
    toX: '-1.5%',
    fromY: '0%',
    toY: '-1%',
  },
  {
    id: 'interior',
    image: IMAGES.interior,
    alt: 'Warm dining interior and espresso bar at Bhairahawa Cafe',
    tagEn: 'Buddha Chowk Ambience · Est. 2023',
    tagNe: 'बुद्ध चोक परिवेश · स्थापना २०२३',
    titleEn: 'Warm Timber Dining Hall, Espresso Counter & Courtyard Seating',
    titleNe: 'परिवार र साथीभाइका लागि न्यानो डाइनिङ हल र एस्प्रेसो बार',
    fromScale: 1.1,
    toScale: 1.02,
    fromX: '-1.5%',
    toX: '1.2%',
    fromY: '-0.8%',
    toY: '0.5%',
  },
  {
    id: 'momo',
    image: IMAGES.momo,
    alt: 'Steamed and pan-seared kothey momo platter with spicy tomato jhol',
    tagEn: 'Fresh Daily Kitchen · Mo:Mo & Snacks',
    tagNe: 'दैनिक ताजा भान्छा · मःम र खाजा',
    titleEn: 'Hand-Folded Steamed & Kothey Mo:Mo with Roasted Tomato Jhol',
    titleNe: 'ताजा स्टिम र कोथे मःम साथमा पोलेको गोलभेडाको झोल अचार',
    fromScale: 1.03,
    toScale: 1.13,
    fromX: '1%',
    toX: '-1%',
    fromY: '0.8%',
    toY: '-0.8%',
  },
  {
    id: 'tandoori',
    image: IMAGES.tandoori,
    alt: 'Clay-oven tandoori chicken, copper-bowl mutton curry, and butter garlic naan',
    tagEn: 'Charcoal & Copper · Tandoori & Curries',
    tagNe: 'माटोको तन्दुर · तन्दुरी र करी',
    titleEn: 'Smoky Clay-Oven Tandoori, Butter Garlic Naan & Slow Curries',
    titleNe: 'माटोको चुलोमा पकाइएको तन्दुरी, गार्लिक नान र मटन करी',
    fromScale: 1.11,
    toScale: 1.03,
    fromX: '1.2%',
    toX: '-1.2%',
    fromY: '0%',
    toY: '0.6%',
  },
  {
    id: 'cafe',
    image: IMAGES.cafe,
    alt: 'Specialty espresso coffee and fresh bakery treats at Bhairahawa Cafe',
    tagEn: 'Coffee, Bakery & Astra Bar',
    tagNe: 'कफी, बेकरी र एस्ट्रा बार',
    titleEn: 'Hand-Pulled Espresso, Flaky Pastries & Late-Evening Hangouts',
    titleNe: 'ताजा एस्प्रेसो कफी, बेकरी परिकार र साँझको रमाइलो भेटघाट',
    fromScale: 1.02,
    toScale: 1.12,
    fromX: '-1%',
    toX: '1%',
    fromY: '-0.6%',
    toY: '0.6%',
  },
  {
    id: 'drinks',
    image: IMAGES.drinksIceCream,
    alt: 'Refreshing mocktails, cold coffees, and Cream Bell ice cream desserts',
    tagEn: 'Coolers & Cream Bell Desserts',
    tagNe: 'मोक्टेल र आइसक्रिम मिष्ठान्न',
    titleEn: 'House Mocktails, Cold Brews & Cream Bell Ice Cream Scoops',
    titleNe: 'ताजा मोक्टेल, कोल्ड कफी र क्रिम बेल आइसक्रिमका स्वादहरू',
    fromScale: 1.1,
    toScale: 1.02,
    fromX: '0.8%',
    toX: '-1%',
    fromY: '-0.5%',
    toY: '0.5%',
  },
];

const SLIDE_DURATION_MS = 5500;
const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomePage({ data, onNavigate }: HomePageProps) {
  const { settings, hours, featuredItems, gallery, testimonials } = data;
  const whatsapp = settings.mobile_whatsapp || '+977-9715188555';
  const landline = settings.landline || '+977-71-588555';
  const address =
    settings.address || 'Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal';
  const primaryHour = hours[0];

  const popularDishes = featuredItems.slice(0, 6);
  const previewGallery = gallery.slice(0, 6);

  const prefersReduced = useReducedMotion();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  const currentSlide = HERO_SLIDES[activeSlideIndex];
  const heroLang: 'en' | 'ne' = !prefersReduced && activeSlideIndex % 2 === 1 ? 'ne' : 'en';

  const heroCopy =
    heroLang === 'en'
      ? {
          location: 'Buddha Chowk, Bhairahawa',
          est: 'Est. Jan 15, 2023',
          heading: settings.hero_heading || 'A Taste of Tradition, A Place to Belong.',
          subheading:
            settings.hero_subheading ||
            'Where authentic Nepali Thakali culinary heritage meets modern specialty coffee culture at the heart of Buddha Chowk, Bhairahawa.',
          intro: settings.brand_intro,
          primaryCta: 'Explore Menu',
          secondaryCta: 'Reserve a Table',
          stat1Label: 'Philosophy',
          stat1Value: settings.nepali_motto || 'अतिथि देवो भवः',
          stat2Label: 'Thakali Sets',
          stat2Value: 'From Rs. 290',
          stat3Label: 'Cafe Hours',
          stat3Value: '07:00 – 00:00',
          sceneTag: currentSlide.tagEn,
          sceneTitle: currentSlide.titleEn,
        }
      : {
          location: 'बुद्ध चोक, भैरहवा',
          est: 'स्थापना: माघ १, २०७९',
          heading: 'परम्पराको स्वाद, आत्मीयताको थलो।',
          subheading:
            'भैरहवाको बुद्ध चोकमा मौलिक नेपाली थकाली पाककला र आधुनिक कफी संस्कृतिको अनुपम संगम।',
          intro:
            'जनवरी १५, २०२३ मा स्थापित भैरहवा क्याफे एण्ड थकाली रेस्टुरेन्टले मौलिक थकाली आतिथ्य, ताजा मःम, तन्दुरी परिकार र आधुनिक क्याफे अनुभवलाई एउटै छानामुनि प्रस्तुत गर्दछ।',
          primaryCta: 'मेनु हेर्नुहोस्',
          secondaryCta: 'टेबल बुक गर्नुहोस्',
          stat1Label: 'हाम्रो मूल मन्त्र',
          stat1Value: settings.nepali_motto || 'अतिथि देवो भवः',
          stat2Label: 'थकाली खाना सेट',
          stat2Value: 'रु. २९० बाट सुरु',
          stat3Label: 'खुल्ने समय',
          stat3Value: 'बिहान ७ – राति १२',
          sceneTag: currentSlide.tagNe,
          sceneTitle: currentSlide.titleNe,
        };

  return (
    <div className="bg-[#F6F0E7] text-[#201B17]">
      {/* Automatic Living Background & Bilingual Animated Hero Section */}
      <section className="relative bg-[#201B17] text-[#F6F0E7] border-b border-[#C9A66B]/25 overflow-hidden min-h-[640px] lg:min-h-[calc(100vh-116px)] lg:max-h-[860px] flex flex-col justify-between">
        {/* Continuous Ambient Background Image Reel (Auto-Playing) */}
        <div className="absolute inset-0 overflow-hidden bg-[#201B17]">
          <AnimatePresence initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: currentSlide.fromScale,
                      x: currentSlide.fromX,
                      y: currentSlide.fromY,
                    }
              }
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : {
                      opacity: 1,
                      scale: currentSlide.toScale,
                      x: currentSlide.toX,
                      y: currentSlide.toY,
                    }
              }
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.25, ease: 'easeInOut' },
                scale: { duration: 6.8, ease: 'linear' },
                x: { duration: 6.8, ease: 'linear' },
                y: { duration: 6.8, ease: 'linear' },
              }}
              className="absolute inset-0 will-change-transform"
            >
              <img
                src={currentSlide.image}
                alt={currentSlide.alt}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </AnimatePresence>

          {/* Editorial gradient scrims */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#201B17]/95 via-[#201B17]/82 to-[#201B17]/55 lg:via-[#201B17]/74 lg:to-[#201B17]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#201B17]/90 via-transparent to-[#201B17]/40"
          />
        </div>

        {/* Main Hero Foreground with Smooth English ↔ Nepali Text Animation */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 md:pt-16 md:pb-10 lg:pt-20 flex-1 flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end w-full">
            <div className="lg:col-span-7 space-y-6">
              {/* Language & Location Overline */}
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] font-semibold">
                <span className="w-7 h-px bg-[#C9A66B]" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`loc-${heroLang}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: HERO_EASE }}
                    className="inline-flex items-center gap-2.5 text-[#C9A66B]"
                  >
                    <span>{heroCopy.location}</span>
                    <span className="text-[#C9A66B]/50">·</span>
                    <span>{heroCopy.est}</span>
                  </motion.span>
                </AnimatePresence>
                <span className="ml-auto sm:ml-2 font-mono text-[10px] tracking-[0.18em] text-[#F6F0E7]/65 border border-[#C9A66B]/30 px-2 py-0.5">
                  <span className={heroLang === 'en' ? 'text-[#C9A66B]' : ''}>EN</span>
                  {' / '}
                  <span className={heroLang === 'ne' ? 'text-[#C9A66B]' : ''}>नेपाली</span>
                </span>
              </div>

              {/* Animated Bilingual Headline & Intro */}
              <div className="min-h-[250px] sm:min-h-[265px] lg:min-h-[280px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`copy-${heroLang}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -14 }}
                    transition={{ duration: 0.6, ease: HERO_EASE }}
                    className="space-y-5"
                  >
                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.9rem] leading-[1.1] font-semibold tracking-tight text-white drop-shadow-sm">
                      {heroCopy.heading}
                    </h1>

                    <p className="text-base sm:text-lg text-[#F6F0E7]/92 leading-relaxed max-w-xl">
                      {heroCopy.subheading}
                    </p>

                    <p className="text-sm text-[#F6F0E7]/78 leading-relaxed max-w-xl border-t border-[#F6F0E7]/15 pt-4">
                      {heroCopy.intro}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Animated Bilingual CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#B96B3D] hover:bg-[#9A552D] text-white text-sm font-medium tracking-wide transition-colors cursor-pointer min-w-[180px] justify-center"
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`cta1-${heroLang}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.35, ease: HERO_EASE }}
                      className="inline-flex items-center gap-2.5"
                    >
                      {heroCopy.primaryCta}
                      <ArrowRight className="w-4 h-4 text-[#F6F0E7]" />
                    </motion.span>
                  </AnimatePresence>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/reservation')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#C9A66B]/60 bg-[#201B17]/45 hover:bg-[#F6F0E7] hover:text-[#201B17] text-[#F6F0E7] text-sm font-medium tracking-wide backdrop-blur-sm transition-colors cursor-pointer min-w-[180px] justify-center"
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`cta2-${heroLang}`}
                      initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.35, ease: HERO_EASE }}
                    >
                      {heroCopy.secondaryCta}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>

              {/* Animated Bilingual Key Highlights */}
              <div className="pt-5 border-t border-[#F6F0E7]/15 max-w-lg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`stats-${heroLang}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: HERO_EASE }}
                    className="grid grid-cols-3 gap-6"
                  >
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#C9A66B]">
                        {heroCopy.stat1Label}
                      </p>
                      <p className="text-sm font-medium text-white mt-1">{heroCopy.stat1Value}</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#C9A66B]">
                        {heroCopy.stat2Label}
                      </p>
                      <p className="text-sm font-medium text-white mt-1 tabular-nums">
                        {heroCopy.stat2Value}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#C9A66B]">
                        {heroCopy.stat3Label}
                      </p>
                      <p className="text-sm font-medium text-white mt-1 tabular-nums">
                        {heroCopy.stat3Value}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Ambient Non-Interactive Scene Caption */}
            <div className="lg:col-span-5 flex flex-col lg:items-end justify-end">
              <div className="w-full max-w-sm bg-[#201B17]/72 backdrop-blur-md border-l-2 border-[#C9A66B] px-5 py-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentSlide.id}-${heroLang}`}
                    initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.5, ease: HERO_EASE }}
                  >
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A66B]">
                      {heroCopy.sceneTag}
                    </p>
                    <p className="font-serif text-base sm:text-lg text-white mt-1 leading-snug">
                      {heroCopy.sceneTitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Ambient Progress Hairline (Non-Interactive) */}
        <div
          aria-hidden="true"
          className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-5"
        >
          <div className="grid grid-cols-6 gap-2">
            {HERO_SLIDES.map((slide, idx) => {
              const isPast = idx < activeSlideIndex;
              const isActive = idx === activeSlideIndex;
              return (
                <div key={slide.id} className="h-[2px] w-full bg-white/18 overflow-hidden">
                  {isPast && <div className="h-full w-full bg-[#C9A66B]" />}
                  {isActive &&
                    (prefersReduced ? (
                      <div className="h-full w-full bg-[#B96B3D]" />
                    ) : (
                      <motion.div
                        key={`${slide.id}-${activeSlideIndex}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: SLIDE_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                        className="h-full w-full bg-[#B96B3D] origin-left"
                      />
                    ))}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Food Specialties Strip */}
      <section className="bg-[#201B17] text-[#F6F0E7] border-b border-[#C9A66B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
                Kitchen Highlights
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white mt-2">
                Crafted Daily for Bhairahawa
              </h2>
            </div>
            <p className="text-sm text-[#F6F0E7]/75 max-w-md">
              From slow-simmered black lentils and freshly ground timur achar to hand-pulled
              espresso and crispy kothey momos.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Thakali Parikar Sets',
                subtitle: 'थकाली खाना सेट · Rs. 290 – Rs. 550',
                desc: 'Local starchy rice, black dal, seasonal vegetables, saag, aloo fry, tomato chutney, curd, and your choice of Veg, Paneer, Chicken, Fish, or Mutton.',
                img: IMAGES.thakali,
              },
              {
                title: 'Handcrafted Mo:Mo & Snacks',
                subtitle: 'Steam · Kothey · Jhol · Choila',
                desc: 'Folded fresh daily in-house alongside sizzling Chicken & Mutton Tass, Mustang Aloo, and spicy Sadheko plates.',
                img: IMAGES.momo,
              },
              {
                title: 'Coffee, Bakery & Astra Bar',
                subtitle: 'Espresso · Pastries · Cream Bell',
                desc: 'Relaxed cafe seating, specialty coffee pours, house mocktails, wood-baked style pizzas, and refreshing ice cream desserts.',
                img: IMAGES.cafe,
              },
            ].map((card, idx) => (
              <Reveal
                key={card.title}
                delay={idx * 0.08}
                className="bg-[#2B241F] border border-[#C9A66B]/20 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={card.img}
                    alt={card.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#C9A66B]">
                      {card.subtitle}
                    </p>
                    <h3 className="font-serif text-2xl text-white mt-2">{card.title}</h3>
                    <p className="text-sm text-[#F6F0E7]/75 mt-3 leading-relaxed">{card.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/menu')}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#C9A66B] hover:text-white transition-colors cursor-pointer pt-2"
                  >
                    View Dishes <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Experience: Thakali Dining vs Modern Cafe */}
      <section className="py-16 md:py-24 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
              Two Worlds Under One Roof
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17] mt-2">
              Traditional Thakali Heritage &amp; Contemporary Cafe Culture
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Reveal className="bg-white border border-[#201B17]/12 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#201B17]/10 pb-4 mb-6">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#B96B3D] font-semibold">
                    01 · The Thakali Kitchen
                  </span>
                  <Utensils className="w-5 h-5 text-[#B96B3D]" />
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
                  Authentic Brass-Platter Dining
                </h3>
                <p className="text-sm sm:text-base text-[#3B332C] leading-relaxed mt-4">
                  Expanded in May 2026 to honour Mustang culinary traditions in Siddharthanagar.
                  Our Thakali hall welcomes families, local gatherings, and Lumbini pilgrims with
                  unhurried warmth and generous refills of dal, seasonal vegetables, and aromatic
                  curry.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4 text-sm border-t border-[#201B17]/10 pt-5">
                  <div>
                    <p className="font-semibold text-[#201B17]">Thakali Kitchen Hours</p>
                    <p className="text-[#3B332C] mt-0.5 tabular-nums">11:00 AM – 10:00 PM</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#201B17]">Highlights</p>
                    <p className="text-[#3B332C] mt-0.5">
                      Mutton Thakali · Clay Tandoor · Biryani
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#B96B3D] hover:text-[#201B17] transition-colors cursor-pointer"
                >
                  Explore Thakali &amp; Curry Menu <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="bg-white border border-[#201B17]/12 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#201B17]/10 pb-4 mb-6">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#B96B3D] font-semibold">
                    02 · Coffee, Bakery &amp; Astra Bar
                  </span>
                  <Coffee className="w-5 h-5 text-[#B96B3D]" />
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
                  Modern Hangout &amp; All-Day Espresso
                </h3>
                <p className="text-sm sm:text-base text-[#3B332C] leading-relaxed mt-4">
                  Rooted in our January 2023 founding and 2024 cafe expansion, our lounge and
                  outdoor Astra Bar courtyard serve espresso classics, flaky bakery bakes,
                  handcrafted momos, pizza, pasta, burgers, and Cream Bell ice cream until midnight.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4 text-sm border-t border-[#201B17]/10 pt-5">
                  <div>
                    <p className="font-semibold text-[#201B17]">Cafe &amp; Bar Hours</p>
                    <p className="text-[#3B332C] mt-0.5 tabular-nums">07:00 AM – 12:00 AM</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#201B17]">Highlights</p>
                    <p className="text-[#3B332C] mt-0.5">
                      Espresso · Kothey Mo:Mo · Pizzas · Coolers
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#B96B3D] hover:text-[#201B17] transition-colors cursor-pointer"
                >
                  Explore Cafe, Pizza &amp; Snacks <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Popular Dishes with Real Verified NPR Prices */}
      <section className="py-16 md:py-24 bg-[#EFE7DB]/60 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
                Guest Favourites
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17] mt-2">
                Popular Dishes &amp; Transparent NPR Pricing
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#201B17] hover:text-[#B96B3D] transition-colors cursor-pointer"
            >
              See Full Menu ({data.categories.length} Categories) <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularDishes.map((dish, idx) => (
              <Reveal
                key={dish.id}
                delay={(idx % 3) * 0.06}
                className="bg-white border border-[#201B17]/12 overflow-hidden group flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#201B17]">
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-xl font-semibold text-[#201B17]">
                        {dish.name}
                      </h3>
                      <span className="font-mono text-sm font-semibold text-[#B96B3D] shrink-0 tabular-nums">
                        {dish.priceDisplay}
                      </span>
                    </div>
                    {dish.nepaliName && (
                      <p className="text-xs text-[#3B332C]/70 mt-1">{dish.nepaliName}</p>
                    )}
                    {dish.description && (
                      <p className="text-sm text-[#3B332C] mt-3 leading-relaxed line-clamp-2">
                        {dish.description}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#201B17]/10 flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-[#3B332C]/75">
                    <span>
                      {dish.dietary === 'veg'
                        ? 'Vegetarian'
                        : dish.dietary === 'non-veg'
                        ? 'Non-Vegetarian'
                        : 'House Special'}
                    </span>
                    <span className="text-[#B96B3D]">13% VAT Incl.</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-16 md:py-24 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden border border-[#201B17]/15 bg-[#201B17]">
                <img
                  src={IMAGES.tandoori}
                  alt="Clay-oven tandoori chicken, copper-bowl mutton curry, and butter garlic naan"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-6 space-y-6">
              <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
                Our Story · Heritage — Flavour — Hospitality
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17]">
                {settings.slogan || 'Authentic Taste. Warm Hospitality.'}
              </h2>
              <p className="text-base text-[#3B332C] leading-relaxed">
                {settings.about_story}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#201B17]/12">
                {[
                  { yr: '2023', lbl: 'Founded Jan 15' },
                  { yr: '2024', lbl: '24/7 Cafe Identity' },
                  { yr: '2025', lbl: 'City Hangout Hub' },
                  { yr: '2026', lbl: 'Thakali Expansion' },
                ].map((m) => (
                  <div key={m.yr}>
                    <p className="font-serif text-2xl font-semibold text-[#B96B3D] tabular-nums">
                      {m.yr}
                    </p>
                    <p className="text-xs text-[#3B332C] mt-1">{m.lbl}</p>
                  </div>
                ))}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#201B17] text-[#201B17] hover:bg-[#201B17] hover:text-[#F6F0E7] text-sm font-medium transition-colors cursor-pointer"
                >
                  Read Full Timeline <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why Choose Bhairahawa Cafe */}
      <section className="py-16 md:py-20 bg-white border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
              Why Dine With Us
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17] mt-2">
              Built Around Genuine Rupandehi Hospitality
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Flame,
                title: 'Authentic Thakali Recipe',
                text: 'Local starchy rice, black lentils, jimbu seasoning, and house-prepared tomato & timur pickles served in traditional brassware.',
              },
              {
                icon: Sparkles,
                title: 'Fresh Kitchen & Bakery',
                text: 'Every momo, tandoori naan, pasta sauce, and espresso pour is prepared fresh upon order with zero shortcuts.',
              },
              {
                icon: HeartHandshake,
                title: 'Family & Friends Friendly',
                text: 'Thoughtfully zoned spaces across Coffee & Bakery, Thakali Kitchen, and our Astra Bar courtyard for every occasion.',
              },
              {
                icon: Compass,
                title: 'Buddha Chowk Landmark',
                text: 'Conveniently situated at Buddha Chowk, Bhairahawa — a welcoming stop for local residents and visitors travelling to Lumbini.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  delay={idx * 0.06}
                  className="space-y-3 border-t border-[#201B17]/15 pt-5"
                >
                  <Icon className="w-5 h-5 text-[#B96B3D]" />
                  <h3 className="font-serif text-xl font-semibold text-[#201B17]">{item.title}</h3>
                  <p className="text-sm text-[#3B332C] leading-relaxed">{item.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Restaurant Gallery Preview */}
      <section className="py-16 md:py-24 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
                Inside Bhairahawa Cafe &amp; Thakali
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#201B17] mt-2">
                Atmosphere, Craft &amp; Table Moments
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#201B17] hover:text-[#B96B3D] transition-colors cursor-pointer"
            >
              Open Full Gallery <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>

          <Reveal delay={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {previewGallery.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onNavigate('/gallery')}
                className="group relative aspect-[4/3] overflow-hidden border border-[#201B17]/15 bg-[#201B17] text-left cursor-pointer"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#201B17]/90 via-[#201B17]/30 to-transparent p-4 text-white">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A66B]">
                    {photo.category}
                  </p>
                  <p className="font-serif text-base font-medium mt-0.5">{photo.title}</p>
                </div>
              </button>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Verified Testimonials / Brand Guestbook */}
      {testimonials.length > 0 && (
        <section className="py-16 bg-[#EFE7DB]/70 border-b border-[#201B17]/12">
          <Reveal className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B96B3D] font-semibold">
              Hospitality Promise &amp; Guest Voices
            </p>
            <div className="grid grid-cols-1 gap-6">
              {testimonials.slice(0, 3).map((t) => (
                <blockquote
                  key={t.id}
                  className="bg-white border border-[#201B17]/12 p-8 sm:p-10 space-y-4"
                >
                  <p className="font-serif italic text-xl sm:text-2xl text-[#201B17] leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="text-xs uppercase tracking-[0.18em] text-[#B96B3D] font-medium">
                    {t.authorName} · {t.sourceLabel}
                  </footer>
                </blockquote>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* Location, Opening Hours & Social */}
      <section className="py-16 md:py-20 border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-[#201B17] text-[#F6F0E7] p-8 sm:p-12 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
                  Find Us in Siddharthanagar
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                  Visit Buddha Chowk, Bhairahawa
                </h2>
                <p className="text-sm sm:text-base text-[#F6F0E7]/80 max-w-xl leading-relaxed">
                  {address}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#F6F0E7]/15 pt-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C9A66B]">
                    <Clock className="w-4 h-4" /> Opening Hours
                  </div>
                  <p className="text-sm text-white font-medium">
                    {primaryHour?.dayLabel || 'Sunday – Saturday'}
                  </p>
                  <p className="text-xs text-[#F6F0E7]/75">
                    Cafe: {primaryHour?.cafeHours || '07:00 AM – 12:00 AM'}
                  </p>
                  <p className="text-xs text-[#F6F0E7]/75">
                    Thakali Kitchen: {primaryHour?.thakaliHours || '11:00 AM – 10:00 PM'}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#C9A66B]">
                    <Phone className="w-4 h-4" /> Direct Desk
                  </div>
                  <p className="text-sm text-white tabular-nums">Landline: {landline}</p>
                  <p className="text-sm text-white tabular-nums">WhatsApp: {whatsapp}</p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href={`tel:${landline.replace(/\s+/g, '')}`}
                      className="px-3.5 py-2 bg-[#B96B3D] text-white text-xs font-medium hover:bg-[#9A552D] transition-colors"
                    >
                      Call Now
                    </a>
                    <a
                      href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C9A66B]/40 text-[#F6F0E7] text-xs font-medium hover:border-[#C9A66B] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#201B17]/12 p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#B96B3D] font-semibold">
                  <Instagram className="w-4 h-4" /> Follow @bhwcafethakali
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
                  Daily Kitchen Stories &amp; Seasonal Specials
                </h3>
                <p className="text-sm text-[#3B332C] leading-relaxed">
                  Stay connected with our daily Thakali platters, barista pours, evening acoustic
                  vibes, and community celebrations across Bhairahawa.
                </p>
              </div>

              <div className="aspect-[16/9] overflow-hidden border border-[#201B17]/12">
                <img
                  src={IMAGES.drinksIceCream}
                  alt="Artisan ice cream and cold coffee coolers from Bhairahawa Cafe"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={settings.instagram_url || 'https://www.instagram.com/bhwcafethakali/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-[#201B17] text-white text-xs font-medium tracking-wide hover:bg-[#B96B3D] transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={settings.facebook_url || 'https://www.facebook.com/bhwcafe'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 border border-[#201B17]/20 text-[#201B17] text-xs font-medium tracking-wide hover:border-[#201B17] transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={settings.tiktok_url || 'https://www.tiktok.com/@bhwcafethakali'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 border border-[#201B17]/20 text-[#201B17] text-xs font-medium tracking-wide hover:border-[#201B17] transition-colors"
                >
                  TikTok
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[#B96B3D] text-xs font-semibold hover:underline cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" /> Interactive Map
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Final Reservation CTA */}
      <section className="py-16 md:py-20 bg-[#B96B3D] text-white">
        <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs uppercase tracking-[0.24em] text-white/85">
            Family Dining · Group Celebrations · Cafe Tables
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight">
            Planning Lunch, Coffee, or Dinner at Buddha Chowk?
          </h2>
          <p className="text-base text-white/90 max-w-2xl mx-auto">
            Request a table online in seconds. Our hospitality desk reviews every booking and
            confirms your table directly by phone or WhatsApp.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/reservation')}
              className="px-8 py-4 bg-[#201B17] hover:bg-black text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
            >
              Request Table Reservation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/menu')}
              className="px-8 py-4 border border-white/50 hover:bg-white/10 text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
            >
              Browse Complete Menu
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
