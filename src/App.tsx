import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ScrollProgressBar } from './components/Reveal';
import { publicGet } from './lib/api';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { ReservationPage } from './pages/ReservationPage';
import { ServicesPage } from './pages/ServicesPage';
import { BootstrapData } from './types';

const FALLBACK_BOOTSTRAP: BootstrapData = {
  settings: {
    business_name: 'Bhairahawa Cafe & Thakali Restaurant',
    legal_name: 'Bhairahawa Cafe & Thakali Pvt Ltd',
    slogan: 'Authentic Taste. Warm Hospitality.',
    nepali_motto: 'अतिथि देवो भवः',
    announcement_text:
      'Authentic Thakali Khana & Specialty Coffee Daily · Buddha Chowk, Bhairahawa · +977-71-588555',
    hero_heading: 'A Taste of Tradition, A Place to Belong.',
    hero_subheading:
      'Where authentic Nepali Thakali culinary heritage meets modern specialty coffee culture at the heart of Buddha Chowk, Bhairahawa.',
    brand_intro:
      'Founded on January 15, 2023, Bhairahawa Cafe & Thakali Restaurant brings together traditional Thakali hospitality, freshly crafted momos, charcoal tandoori classics, and modern cafe culture.',
    about_story:
      'Inspired by Atithi Devo Bhava, our kitchen pairs slow-cooked Mustang Thakali platters with a lively contemporary cafe, bakery, and outdoor Astra Bar courtyard in Siddharthanagar.',
    address: 'Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal',
    landline: '+977-71-588555',
    mobile_whatsapp: '+977-9715188555',
    email: 'info@bhwcafe.com',
    facebook_url: 'https://www.facebook.com/bhwcafe',
    instagram_url: 'https://www.instagram.com/bhwcafethakali/',
    tiktok_url: 'https://www.tiktok.com/@bhwcafethakali',
    footer_note: 'All menu prices are in NPR and inclusive of 13% VAT.',
  },
  hours: [
    {
      id: 1,
      dayLabel: 'Sunday – Saturday (Daily)',
      cafeHours: '07:00 AM – 12:00 AM (Midnight)',
      thakaliHours: '11:00 AM – 10:00 PM',
      isOpen: true,
      note: 'Open 7 days a week.',
      sortOrder: 1,
    },
  ],
  categories: [],
  featuredItems: [],
  gallery: [],
  testimonials: [],
  services: [],
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [bootstrap, setBootstrap] = useState<BootstrapData>(FALLBACK_BOOTSTRAP);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const loadBootstrap = useCallback(() => {
    publicGet<BootstrapData>('/api/public/bootstrap')
      .then((res) => setBootstrap(res))
      .catch((err) => {
        console.error('Bootstrap load error:', err);
      });
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderPage = () => {
    if (currentPath.startsWith('/menu')) return <MenuPage />;
    if (currentPath.startsWith('/about'))
      return <AboutPage data={bootstrap} onNavigate={navigate} />;
    if (currentPath.startsWith('/services'))
      return <ServicesPage data={bootstrap} onNavigate={navigate} />;
    if (currentPath.startsWith('/gallery')) return <GalleryPage />;
    if (currentPath.startsWith('/reservation')) {
      return (
        <ReservationPage
          whatsapp={bootstrap.settings.mobile_whatsapp}
          landline={bootstrap.settings.landline}
        />
      );
    }
    if (currentPath.startsWith('/contact')) return <ContactPage data={bootstrap} />;
    if (currentPath.startsWith('/admin')) {
      return <AdminPage onDataUpdated={loadBootstrap} onNavigate={navigate} />;
    }
    return <HomePage data={bootstrap} onNavigate={navigate} />;
  };

  const prefersReduced = useReducedMotion();
  const isAdminRoute = currentPath.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F0E7] text-[#201B17]">
      <ScrollProgressBar />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!isAdminRoute && (
        <Navbar
          currentPath={currentPath}
          onNavigate={navigate}
          announcementText={bootstrap.settings.announcement_text}
          landline={bootstrap.settings.landline}
          whatsapp={bootstrap.settings.mobile_whatsapp}
        />
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {!isAdminRoute && (
        <Footer
          onNavigate={navigate}
          settings={bootstrap.settings}
          hours={bootstrap.hours}
        />
      )}
    </div>
  );
}
