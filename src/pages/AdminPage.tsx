import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ConciergeBell,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { adminFetch } from '../lib/api';
import { auth, googleAuthProvider } from '../lib/firebase';
import {
  AdminRecord,
  BusinessHour,
  ContactMessage,
  GalleryImage,
  MenuCategory,
  MenuItem,
  Reservation,
  RestaurantService,
  Testimonial,
} from '../types';

type AdminTab =
  | 'overview'
  | 'menu'
  | 'services'
  | 'reservations'
  | 'gallery'
  | 'content'
  | 'messages'
  | 'settings';

interface AdminPageProps {
  onDataUpdated: () => void;
  onNavigate: (path: string) => void;
}

const PRESET_IMAGES = [
  { label: 'Thakali Platter', url: '/src/assets/images/hero_thakali_platter_1796649753564.jpg' },
  { label: 'Dining Interior', url: '/src/assets/images/dining_interior_bhairahawa_1796649761434.jpg' },
  { label: 'Mo:Mo Platter', url: '/src/assets/images/dish_momo_platter_1796649753663.jpg' },
  { label: 'Tandoori & Curry', url: '/src/assets/images/dish_tandoori_curry_1796649754570.jpg' },
  { label: 'Coffee & Bakery', url: '/src/assets/images/cafe_coffee_bakery_1796649754834.jpg' },
  { label: 'Drinks & Ice Cream', url: '/src/assets/images/dessert_ice_cream_drinks_1796649754669.jpg' },
];

const GALLERY_CATEGORIES = [
  'Food & Specialties',
  'Thakali Khana',
  'Cafe & Coffee',
  'Restaurant Interior',
  'Restaurant Ambience',
  'Events & Celebrations',
];

export function AdminPage({ onDataUpdated, onNavigate }: AdminPageProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminRecord | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Data states
  const [stats, setStats] = useState({
    categoryCount: 0,
    menuItemCount: 0,
    reservationCount: 0,
    pendingReservationCount: 0,
    galleryCount: 0,
    unreadMessageCount: 0,
    serviceCount: 0,
  });
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [servicesList, setServicesList] = useState<RestaurantService[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [adminsList, setAdminsList] = useState<AdminRecord[]>([]);

  // Filters & forms
  const [resFilter, setResFilter] = useState<string>('all');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState<number | 'all'>('all');

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryNepali, setNewCategoryNepali] = useState('');
  const [newCategoryGroup, setNewCategoryGroup] = useState('kitchen');

  const [itemForm, setItemForm] = useState({
    id: 0,
    categoryId: 0,
    name: '',
    nepaliName: '',
    description: '',
    priceNpr: '',
    priceDisplay: '',
    dietary: 'unspecified',
    itemType: 'food',
    imageUrl: PRESET_IMAGES[0].url,
    isFeatured: false,
    isAvailable: true,
  });

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    caption: '',
    category: 'Food & Specialties',
    imageUrl: PRESET_IMAGES[0].url,
    isFeatured: false,
  });

  const [testimonialForm, setTestimonialForm] = useState({
    authorName: '',
    sourceLabel: 'Verified Guest',
    rating: '5',
    quote: '',
  });

  const [serviceForm, setServiceForm] = useState({
    id: 0,
    title: '',
    nepaliSubtitle: '',
    categoryLabel: 'Dining Experience',
    description: '',
    highlights: '',
    timingOrCapacity: '',
    priceNote: '',
    imageUrl: PRESET_IMAGES[1].url,
    isFeatured: false,
    isActive: true,
    sortOrder: '0',
  });

  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [uploading, setUploading] = useState(false);

  const notify = (msg: string) => {
    setErrorNotice(null);
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const fail = (err: unknown) => {
    setErrorNotice(err instanceof Error ? err.message : 'Operation failed.');
  };

  const loadAllAdminData = useCallback(async () => {
    try {
      const [ov, cats, items, svcs, resv, gal, tests, msgs, cfg] = await Promise.all([
        adminFetch<{ stats: typeof stats }>('/api/admin/overview'),
        adminFetch<{ categories: MenuCategory[] }>('/api/admin/categories'),
        adminFetch<{ items: MenuItem[] }>('/api/admin/menu-items'),
        adminFetch<{ services: RestaurantService[] }>('/api/admin/services'),
        adminFetch<{ reservations: Reservation[] }>('/api/admin/reservations'),
        adminFetch<{ images: GalleryImage[] }>('/api/admin/gallery'),
        adminFetch<{ testimonials: Testimonial[] }>('/api/admin/testimonials'),
        adminFetch<{ messages: ContactMessage[] }>('/api/admin/messages'),
        adminFetch<{
          settings: Record<string, string>;
          hours: BusinessHour[];
          admins: AdminRecord[];
        }>('/api/admin/settings'),
      ]);

      setStats(ov.stats);
      setCategories(cats.categories);
      setMenuItems(items.items);
      setServicesList(svcs.services);
      setReservations(resv.reservations);
      setGallery(gal.images);
      setTestimonials(tests.testimonials);
      setMessages(msgs.messages);
      setSettings(cfg.settings);
      setHours(cfg.hours);
      setAdminsList(cfg.admins);

      if (cats.categories.length > 0) {
        setItemForm((prev) =>
          prev.categoryId === 0 ? { ...prev, categoryId: cats.categories[0].id } : prev
        );
      }
    } catch (err) {
      fail(err);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (!user) {
        setAdminProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const res = await adminFetch<{ admin: AdminRecord }>('/api/admin/me');
        setAdminProfile(res.admin);
        await loadAllAdminData();
      } catch (err) {
        setAdminProfile(null);
        setAuthError(
          err instanceof Error ? err.message : 'This account is not authorized as an admin.'
        );
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [loadAllAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAdminProfile(null);
  };

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    onUrl: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrorNotice('Please choose an image smaller than 4 MB.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await adminFetch<{ imageUrl: string }>('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      });
      onUrl(res.imageUrl);
      notify('Image uploaded successfully.');
    } catch (err) {
      fail(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: newCategoryName,
          nepaliName: newCategoryNepali,
          sectionGroup: newCategoryGroup,
          sortOrder: categories.length + 1,
        }),
      });
      setNewCategoryName('');
      setNewCategoryNepali('');
      await loadAllAdminData();
      onDataUpdated();
      notify('Category created.');
    } catch (err) {
      fail(err);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await adminFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      onDataUpdated();
      notify('Category deleted.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveMenuItem = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        categoryId: itemForm.categoryId,
        name: itemForm.name,
        nepaliName: itemForm.nepaliName,
        description: itemForm.description,
        priceNpr: itemForm.priceNpr ? Number.parseInt(itemForm.priceNpr, 10) : null,
        priceDisplay:
          itemForm.priceDisplay ||
          (itemForm.priceNpr ? `Rs. ${itemForm.priceNpr}` : 'In-Cafe Menu'),
        dietary: itemForm.dietary,
        itemType: itemForm.itemType,
        imageUrl: itemForm.imageUrl,
        isFeatured: itemForm.isFeatured,
        isAvailable: itemForm.isAvailable,
      };
      if (itemForm.id > 0) {
        await adminFetch(`/api/admin/menu-items/${itemForm.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify('Menu item updated.');
      } else {
        await adminFetch('/api/admin/menu-items', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('Menu item added.');
      }
      setItemForm({
        id: 0,
        categoryId: categories[0]?.id || 0,
        name: '',
        nepaliName: '',
        description: '',
        priceNpr: '',
        priceDisplay: '',
        dietary: 'unspecified',
        itemType: 'food',
        imageUrl: PRESET_IMAGES[0].url,
        isFeatured: false,
        isAvailable: true,
      });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const toggleMenuItemField = async (
    item: MenuItem,
    field: 'isAvailable' | 'isFeatured'
  ) => {
    try {
      await adminFetch(`/api/admin/menu-items/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !item[field] }),
      });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const deleteMenuItem = async (id: number) => {
    try {
      await adminFetch(`/api/admin/menu-items/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      onDataUpdated();
      notify('Menu item deleted.');
    } catch (err) {
      fail(err);
    }
  };

  const updateReservationStatus = async (
    id: number,
    updates: Partial<Reservation>
  ) => {
    try {
      await adminFetch(`/api/admin/reservations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      await loadAllAdminData();
      notify('Reservation updated.');
    } catch (err) {
      fail(err);
    }
  };

  const deleteReservation = async (id: number) => {
    try {
      await adminFetch(`/api/admin/reservations/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      notify('Reservation removed.');
    } catch (err) {
      fail(err);
    }
  };

  const handleAddGallery = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify(galleryForm),
      });
      setGalleryForm({
        title: '',
        caption: '',
        category: 'Food & Specialties',
        imageUrl: PRESET_IMAGES[0].url,
        isFeatured: false,
      });
      await loadAllAdminData();
      onDataUpdated();
      notify('Photo added to gallery.');
    } catch (err) {
      fail(err);
    }
  };

  const handleDeleteGallery = async (id: number) => {
    try {
      await adminFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      onDataUpdated();
      notify('Photo deleted.');
    } catch (err) {
      fail(err);
    }
  };

  const handleToggleGalleryFeatured = async (img: GalleryImage) => {
    try {
      await adminFetch(`/api/admin/gallery/${img.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isFeatured: !img.isFeatured }),
      });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings }),
      });
      onDataUpdated();
      notify('Website content saved.');
    } catch (err) {
      fail(err);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: serviceForm.title,
        nepaliSubtitle: serviceForm.nepaliSubtitle,
        categoryLabel: serviceForm.categoryLabel,
        description: serviceForm.description,
        highlights: serviceForm.highlights,
        timingOrCapacity: serviceForm.timingOrCapacity,
        priceNote: serviceForm.priceNote,
        imageUrl: serviceForm.imageUrl,
        isFeatured: serviceForm.isFeatured,
        isActive: serviceForm.isActive,
        sortOrder: Number.parseInt(serviceForm.sortOrder || '0', 10) || 0,
      };
      if (serviceForm.id > 0) {
        await adminFetch(`/api/admin/services/${serviceForm.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify('Service updated.');
      } else {
        await adminFetch('/api/admin/services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('Service added.');
      }
      setServiceForm({
        id: 0,
        title: '',
        nepaliSubtitle: '',
        categoryLabel: 'Dining Experience',
        description: '',
        highlights: '',
        timingOrCapacity: '',
        priceNote: '',
        imageUrl: PRESET_IMAGES[1].url,
        isFeatured: false,
        isActive: true,
        sortOrder: String(servicesList.length + 1),
      });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const toggleServiceField = async (
    service: RestaurantService,
    field: 'isActive' | 'isFeatured'
  ) => {
    try {
      await adminFetch(`/api/admin/services/${service.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !service[field] }),
      });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const deleteService = async (id: number) => {
    try {
      await adminFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      onDataUpdated();
      notify('Service deleted.');
    } catch (err) {
      fail(err);
    }
  };

  const handleAddTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/api/admin/testimonials', {
        method: 'POST',
        body: JSON.stringify(testimonialForm),
      });
      setTestimonialForm({
        authorName: '',
        sourceLabel: 'Verified Guest',
        rating: '5',
        quote: '',
      });
      await loadAllAdminData();
      onDataUpdated();
      notify('Testimonial added.');
    } catch (err) {
      fail(err);
    }
  };

  const handleToggleTestimonial = async (t: Testimonial) => {
    try {
      await adminFetch(`/api/admin/testimonials/${t.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isVisible: !t.isVisible }),
      });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const handleDeleteTestimonial = async (id: number) => {
    try {
      await adminFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      onDataUpdated();
    } catch (err) {
      fail(err);
    }
  };

  const handleMessageUpdate = async (
    id: number,
    updates: { isRead?: boolean; adminReply?: string }
  ) => {
    try {
      await adminFetch(`/api/admin/messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      await loadAllAdminData();
    } catch (err) {
      fail(err);
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      await adminFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      notify('Message deleted.');
    } catch (err) {
      fail(err);
    }
  };

  const handleUpdateHours = async (hour: BusinessHour) => {
    try {
      await adminFetch(`/api/admin/hours/${hour.id}`, {
        method: 'PATCH',
        body: JSON.stringify(hour),
      });
      onDataUpdated();
      notify('Opening hours updated.');
    } catch (err) {
      fail(err);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/api/admin/admins', {
        method: 'POST',
        body: JSON.stringify({ email: newAdminEmail, name: newAdminName }),
      });
      setNewAdminEmail('');
      setNewAdminName('');
      await loadAllAdminData();
      notify('Admin access granted.');
    } catch (err) {
      fail(err);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F0E7] flex items-center justify-center text-sm text-[#3B332C]">
        Checking admin session...
      </div>
    );
  }

  if (!firebaseUser || !adminProfile) {
    return (
      <div className="min-h-screen bg-[#F6F0E7] flex items-center justify-center px-4 py-16">
        <Reveal immediate className="max-w-md w-full bg-white border border-[#201B17]/15 p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#B96B3D] font-semibold">
              <Shield className="w-4 h-4" /> Staff &amp; Management Portal
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#201B17]">
              Bhairahawa Cafe Admin
            </h1>
            <p className="text-sm text-[#3B332C] leading-relaxed">
              Sign in with your authorized Google Workspace / Gmail account to manage reservations,
              digital menu pricing, gallery photos, and website content.
            </p>
          </div>

          {authError && (
            <div className="p-4 bg-red-50 border border-red-300 text-red-900 text-sm space-y-2">
              <p>{authError}</p>
              {firebaseUser && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs underline font-semibold cursor-pointer"
                >
                  Sign out ({firebaseUser.email}) and switch account
                </button>
              )}
            </div>
          )}

          {!firebaseUser && (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 bg-[#201B17] hover:bg-[#B96B3D] text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
          )}

          <div className="pt-2 border-t border-[#201B17]/10">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#3B332C] hover:text-[#B96B3D] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Restaurant Website
            </button>
          </div>
        </Reveal>
      </div>
    );
  }

  const filteredMenuItems = menuItems.filter((item) => {
    if (menuCatFilter !== 'all' && item.categoryId !== menuCatFilter) return false;
    if (menuSearch.trim()) {
      const q = menuSearch.toLowerCase();
      if (!`${item.name} ${item.description || ''}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const filteredReservations = reservations.filter((r) =>
    resFilter === 'all' ? true : r.status === resFilter
  );

  const tabs: {
    id: AdminTab;
    label: string;
    subtitle: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Overview',
      subtitle: 'Live operations summary across bookings, menu, and guest inquiries.',
      icon: LayoutDashboard,
    },
    {
      id: 'reservations',
      label: 'Reservations',
      subtitle: 'Review pending requests, confirm tables, and contact guests via WhatsApp.',
      icon: CalendarCheck,
      badge: stats.pendingReservationCount,
    },
    {
      id: 'menu',
      label: 'Menu & Prices',
      subtitle: 'Manage categories, NPR pricing, dish availability, and photography.',
      icon: UtensilsCrossed,
      badge: stats.menuItemCount,
    },
    {
      id: 'services',
      label: 'Services',
      subtitle: 'Manage dining halls, cafe services, group events, and takeaway offerings.',
      icon: ConciergeBell,
      badge: stats.serviceCount,
    },
    {
      id: 'gallery',
      label: 'Gallery',
      subtitle: 'Upload and curate restaurant ambience, Thakali platters, and cafe photos.',
      icon: ImageIcon,
    },
    {
      id: 'content',
      label: 'Website Copy',
      subtitle: 'Update hero headlines, brand story, contact details, and guest voices.',
      icon: FileText,
    },
    {
      id: 'messages',
      label: 'Messages',
      subtitle: 'Read and respond to contact inquiries from website visitors.',
      icon: Mail,
      badge: stats.unreadMessageCount,
    },
    {
      id: 'settings',
      label: 'Hours & Access',
      subtitle: 'Adjust opening schedules and authorize staff Google accounts.',
      icon: Settings,
    },
  ];

  const activeTabMeta = tabs.find((t) => t.id === activeTab) || tabs[0];

  const renderSidebarInner = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="px-6 py-6 border-b border-[#F6F0E7]/10 flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A66B]">
              Management Console
            </p>
            <p className="font-serif text-xl font-semibold text-white mt-0.5">
              Bhairahawa Cafe
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#F6F0E7]/55">
              &amp; Thakali Restaurant
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-[#F6F0E7]/75 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Admin Sidebar Navigation" className="py-4 px-3 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer border-l-2 ${
                  active
                    ? 'bg-[#B96B3D]/18 border-[#B96B3D] text-white font-semibold'
                    : 'border-transparent text-[#F6F0E7]/75 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-[#C9A66B]' : 'text-[#F6F0E7]/60'}`} />
                  {tab.label}
                </span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#C9A66B]' : 'text-[#F6F0E7]/55'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[#F6F0E7]/10 space-y-3 bg-[#1A1512]">
        <div className="px-2">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C9A66B]">
            Signed in as ({adminProfile.role})
          </p>
          <p className="text-xs text-[#F6F0E7]/90 truncate mt-0.5">{adminProfile.email}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="w-full flex items-center justify-between px-3 py-2.5 border border-[#C9A66B]/30 hover:border-[#C9A66B] text-xs uppercase tracking-wider text-[#F6F0E7] transition-colors cursor-pointer"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#C9A66B]" />
        </button>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-white/5 hover:bg-red-900/40 text-xs uppercase tracking-wider text-[#F6F0E7]/85 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F0E7] text-[#201B17]">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-[#201B17] text-[#F6F0E7] border-b border-[#C9A66B]/20 px-4 h-14 flex items-center justify-between sticky top-0 z-40">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex items-center gap-2.5 text-sm font-medium text-white cursor-pointer"
        >
          <Menu className="w-5 h-5 text-[#C9A66B]" />
          <span className="font-serif text-base">Admin · {activeTabMeta.label}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="text-xs uppercase tracking-wider text-[#C9A66B] hover:text-white cursor-pointer"
        >
          Public Site
        </button>
      </div>

      {/* Mobile Left Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#201B17] text-[#F6F0E7] h-full z-10 overflow-y-auto">
            {renderSidebarInner()}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-[#201B17] text-[#F6F0E7] border-r border-[#C9A66B]/20 lg:sticky lg:top-0 lg:h-screen overflow-y-auto">
        {renderSidebarInner()}
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white/90 backdrop-blur-md border-b border-[#201B17]/12 px-5 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-14 lg:top-0 z-20">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B96B3D] font-semibold">
              Bhairahawa Cafe &amp; Thakali · Admin
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17] mt-0.5">
              {activeTabMeta.label}
            </h1>
            <p className="text-xs sm:text-sm text-[#3B332C] mt-0.5">{activeTabMeta.subtitle}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => loadAllAdminData()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#201B17]/20 hover:border-[#201B17] text-xs uppercase tracking-wider text-[#201B17] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </header>

        <Reveal
          key={activeTab}
          immediate
          yOffset={12}
          className="px-5 sm:px-8 py-8 max-w-6xl w-full space-y-6"
        >
          {statusNotice && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm">
              {statusNotice}
            </div>
          )}
          {errorNotice && (
            <div className="p-3.5 bg-red-50 border border-red-300 text-red-900 text-sm">
              {errorNotice}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
              {[
                { label: 'Pending Bookings', value: stats.pendingReservationCount },
                { label: 'Total Reservations', value: stats.reservationCount },
                { label: 'Menu Items', value: stats.menuItemCount },
                { label: 'Services', value: stats.serviceCount },
                { label: 'Gallery Photos', value: stats.galleryCount },
                { label: 'Unread Messages', value: stats.unreadMessageCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-[#201B17]/12 p-5 space-y-1"
                >
                  <p className="text-[11px] uppercase tracking-wider text-[#3B332C]/70">
                    {stat.label}
                  </p>
                  <p className="font-serif text-3xl font-semibold text-[#201B17] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#201B17]/12 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#201B17]/10 pb-3">
                  <h2 className="font-serif text-xl font-semibold">Recent Reservations</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reservations')}
                    className="text-xs text-[#B96B3D] font-semibold cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                {reservations.length === 0 ? (
                  <p className="text-sm text-[#3B332C]">No reservation requests yet.</p>
                ) : (
                  <div className="divide-y divide-[#201B17]/10">
                    {reservations.slice(0, 5).map((r) => (
                      <div key={r.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#201B17]">
                            {r.customerName} · {r.guestCount} Guests
                          </p>
                          <p className="text-xs text-[#3B332C] tabular-nums">
                            {r.reservationDate} at {r.reservationTime} ({r.bookingRef})
                          </p>
                        </div>
                        <span className="text-xs uppercase font-semibold tracking-wider text-[#B96B3D]">
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#201B17]/12 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#201B17]/10 pb-3">
                  <h2 className="font-serif text-xl font-semibold">Recent Guest Inquiries</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className="text-xs text-[#B96B3D] font-semibold cursor-pointer"
                  >
                    View Inbox
                  </button>
                </div>
                {messages.length === 0 ? (
                  <p className="text-sm text-[#3B332C]">No messages received yet.</p>
                ) : (
                  <div className="divide-y divide-[#201B17]/10">
                    {messages.slice(0, 5).map((m) => (
                      <div key={m.id} className="py-3 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-semibold text-[#201B17]">{m.name}</span>
                          <span className="text-xs text-[#B96B3D]">
                            {m.isRead ? 'Read' : 'Unread'}
                          </span>
                        </div>
                        <p className="text-xs text-[#3B332C] line-clamp-1">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RESERVATIONS */}
        {activeTab === 'reservations' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-semibold">Table Reservations</h2>
              <div className="flex flex-wrap gap-2 text-xs">
                {['all', 'pending', 'accepted', 'rejected', 'completed', 'cancelled'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setResFilter(s)}
                    className={`px-3.5 py-1.5 uppercase tracking-wider border cursor-pointer ${
                      resFilter === s
                        ? 'bg-[#201B17] text-white border-[#201B17]'
                        : 'bg-white text-[#201B17] border-[#201B17]/15'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {filteredReservations.length === 0 ? (
              <div className="bg-white border border-[#201B17]/12 p-10 text-center text-sm text-[#3B332C]">
                No reservations in this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white border border-[#201B17]/12 p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-mono text-xs text-[#B96B3D] font-semibold">
                            {r.bookingRef}
                          </span>
                          <span className="font-serif text-xl font-semibold text-[#201B17]">
                            {r.customerName}
                          </span>
                          <span className="text-xs uppercase tracking-wider font-semibold px-2 py-0.5 bg-[#F6F0E7] border border-[#201B17]/15">
                            {r.status}
                          </span>
                        </div>
                        <p className="text-sm text-[#3B332C] tabular-nums">
                          {r.reservationDate} at {r.reservationTime} · {r.guestCount} Guests ·{' '}
                          {r.diningPreference}
                        </p>
                        <p className="text-xs text-[#3B332C]">
                          Phone: {r.phone} {r.email ? `· ${r.email}` : ''}
                        </p>
                        {r.specialRequests && (
                          <p className="text-xs text-[#201B17] bg-[#F6F0E7] p-2.5 mt-2">
                            Request: {r.specialRequests}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateReservationStatus(r.id, { status: 'accepted' })}
                          className="inline-flex items-center gap-1 px-3 py-2 bg-emerald-800 text-white text-xs font-medium cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => updateReservationStatus(r.id, { status: 'rejected' })}
                          className="inline-flex items-center gap-1 px-3 py-2 bg-red-800 text-white text-xs font-medium cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => updateReservationStatus(r.id, { status: 'completed' })}
                          className="px-3 py-2 border border-[#201B17]/20 text-xs font-medium cursor-pointer"
                        >
                          Mark Completed
                        </button>
                        <a
                          href={`https://wa.me/${r.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                            `Namaste ${r.customerName}! Your table reservation (${r.bookingRef}) at Bhairahawa Cafe & Thakali Restaurant for ${r.guestCount} guests on ${r.reservationDate} at ${r.reservationTime} is confirmed.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-2 bg-[#201B17] text-white text-xs font-medium"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Guest
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteReservation(r.id)}
                          aria-label="Delete reservation"
                          className="p-2 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#201B17]/10 text-xs">
                      <input
                        type="date"
                        defaultValue={r.reservationDate}
                        onBlur={(e) => {
                          if (e.target.value && e.target.value !== r.reservationDate) {
                            updateReservationStatus(r.id, { reservationDate: e.target.value });
                          }
                        }}
                        className="px-2.5 py-1.5 border border-[#201B17]/15"
                      />
                      <input
                        type="text"
                        defaultValue={r.reservationTime}
                        onBlur={(e) => {
                          if (e.target.value && e.target.value !== r.reservationTime) {
                            updateReservationStatus(r.id, { reservationTime: e.target.value });
                          }
                        }}
                        className="px-2.5 py-1.5 border border-[#201B17]/15"
                      />
                      <input
                        type="text"
                        defaultValue={r.adminNotes || ''}
                        placeholder="Internal table/staff notes (blur to save)"
                        onBlur={(e) => {
                          if (e.target.value !== (r.adminNotes || '')) {
                            updateReservationStatus(r.id, { adminNotes: e.target.value });
                          }
                        }}
                        className="px-2.5 py-1.5 border border-[#201B17]/15"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MENU MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-6">
              <form
                onSubmit={handleSaveMenuItem}
                className="bg-white border border-[#201B17]/12 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold">
                    {itemForm.id > 0 ? 'Edit Dish' : 'Add New Menu Item'}
                  </h2>
                  {itemForm.id > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setItemForm({
                          id: 0,
                          categoryId: categories[0]?.id || 0,
                          name: '',
                          nepaliName: '',
                          description: '',
                          priceNpr: '',
                          priceDisplay: '',
                          dietary: 'unspecified',
                          itemType: 'food',
                          imageUrl: PRESET_IMAGES[0].url,
                          isFeatured: false,
                          isAvailable: true,
                        })
                      }
                      className="text-xs text-[#B96B3D] underline cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold mb-1">Category *</label>
                  <select
                    value={itemForm.categoryId}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, categoryId: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-semibold mb-1">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={itemForm.name}
                      onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold mb-1">
                      Nepali Name
                    </label>
                    <input
                      type="text"
                      value={itemForm.nepaliName}
                      onChange={(e) => setItemForm({ ...itemForm, nepaliName: e.target.value })}
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-semibold mb-1">
                      Numeric Price (NPR)
                    </label>
                    <input
                      type="number"
                      value={itemForm.priceNpr}
                      onChange={(e) => setItemForm({ ...itemForm, priceNpr: e.target.value })}
                      placeholder="e.g. 450"
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold mb-1">
                      Display Price *
                    </label>
                    <input
                      type="text"
                      value={itemForm.priceDisplay}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, priceDisplay: e.target.value })
                      }
                      placeholder="Rs. 450"
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase font-semibold mb-1">Dietary</label>
                    <select
                      value={itemForm.dietary}
                      onChange={(e) => setItemForm({ ...itemForm, dietary: e.target.value })}
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    >
                      <option value="unspecified">Unspecified</option>
                      <option value="veg">Veg</option>
                      <option value="non-veg">Non-Veg</option>
                      <option value="egg">Egg</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold mb-1">Type</label>
                    <select
                      value={itemForm.itemType}
                      onChange={(e) => setItemForm({ ...itemForm, itemType: e.target.value })}
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    >
                      <option value="food">Food</option>
                      <option value="beverage">Beverage</option>
                      <option value="dessert">Dessert</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={itemForm.description}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs uppercase font-semibold">Dish Photography</label>
                  <select
                    value={itemForm.imageUrl}
                    onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  >
                    {PRESET_IMAGES.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-[#201B17]/20 text-xs cursor-pointer hover:bg-[#F6F0E7]">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Or Upload Custom Food Image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => setItemForm((f) => ({ ...f, imageUrl: url })))
                      }
                    />
                  </label>
                </div>

                <div className="flex items-center gap-6 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={itemForm.isFeatured}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, isFeatured: e.target.checked })
                      }
                    />
                    Featured on Home
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={itemForm.isAvailable}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, isAvailable: e.target.checked })
                      }
                    />
                    Available Today
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#B96B3D] text-white text-sm font-medium cursor-pointer"
                >
                  {itemForm.id > 0 ? 'Update Menu Item' : 'Add Menu Item'}
                </button>
              </form>

              <form
                onSubmit={handleSaveCategory}
                className="bg-white border border-[#201B17]/12 p-6 space-y-3"
              >
                <h3 className="font-serif text-lg font-semibold">Add Category</h3>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Category name (e.g. Bakery & Cakes)"
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <input
                  type="text"
                  value={newCategoryNepali}
                  onChange={(e) => setNewCategoryNepali(e.target.value)}
                  placeholder="Nepali subtitle (optional)"
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <select
                  value={newCategoryGroup}
                  onChange={(e) => setNewCategoryGroup(e.target.value)}
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                >
                  <option value="thakali">Thakali Kitchen</option>
                  <option value="kitchen">Snacks &amp; Kitchen</option>
                  <option value="cafe">Cafe &amp; Bakery</option>
                  <option value="beverages">Drinks &amp; Ice Cream</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#201B17] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Category
                </button>
                <div className="pt-3 border-t border-[#201B17]/10 space-y-1.5 max-h-56 overflow-y-auto">
                  {categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs py-1">
                      <span>{c.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(c.id)}
                        className="text-red-700 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white border border-[#201B17]/12 p-4 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search menu items..."
                  className="flex-1 px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <select
                  value={menuCatFilter}
                  onChange={(e) =>
                    setMenuCatFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="px-3 py-2 border border-[#201B17]/20 text-sm"
                >
                  <option value="all">All Categories ({menuItems.length})</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white border border-[#201B17]/12 divide-y divide-[#201B17]/10">
                {filteredMenuItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-16 h-12 object-cover border border-[#201B17]/10 shrink-0"
                      />
                      <div>
                        <p className="font-serif font-semibold text-base text-[#201B17]">
                          {item.name}
                        </p>
                        <p className="text-xs font-mono text-[#B96B3D] tabular-nums">
                          {item.priceDisplay} · {item.dietary} · {item.itemType}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleMenuItemField(item, 'isFeatured')}
                        className={`px-2.5 py-1 border cursor-pointer ${
                          item.isFeatured
                            ? 'bg-[#B96B3D] text-white border-[#B96B3D]'
                            : 'border-[#201B17]/20'
                        }`}
                      >
                        {item.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleMenuItemField(item, 'isAvailable')}
                        className={`px-2.5 py-1 border cursor-pointer ${
                          item.isAvailable
                            ? 'bg-emerald-800 text-white border-emerald-800'
                            : 'bg-red-50 text-red-800 border-red-300'
                        }`}
                      >
                        {item.isAvailable ? 'Available' : 'Sold Out'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setItemForm({
                            id: item.id,
                            categoryId: item.categoryId,
                            name: item.name,
                            nepaliName: item.nepaliName || '',
                            description: item.description || '',
                            priceNpr: item.priceNpr ? String(item.priceNpr) : '',
                            priceDisplay: item.priceDisplay,
                            dietary: item.dietary,
                            itemType: item.itemType,
                            imageUrl: item.imageUrl,
                            isFeatured: item.isFeatured,
                            isAvailable: item.isAvailable,
                          })
                        }
                        className="px-2.5 py-1 border border-[#201B17]/20 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMenuItem(item.id)}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SERVICES MANAGEMENT */}
        {activeTab === 'services' && (
          <div className="space-y-8">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#201B17]/12 p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#201B17]/10 pb-3">
                <div>
                  <h2 className="font-serif text-xl font-semibold">Services Page Header Copy</h2>
                  <p className="text-xs text-[#3B332C]">
                    Displayed at the top of the public /services page.
                  </p>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#201B17] hover:bg-[#B96B3D] text-white text-xs uppercase tracking-wider font-medium cursor-pointer"
                >
                  Save Header Copy
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Services Page Headline
                  </label>
                  <input
                    type="text"
                    value={settings.services_heading || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, services_heading: e.target.value })
                    }
                    placeholder="Crafted Hospitality for Every Table & Occasion."
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Services Page Subheading
                  </label>
                  <textarea
                    rows={2}
                    value={settings.services_subheading || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, services_subheading: e.target.value })
                    }
                    placeholder="Short description under the Services heading..."
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  />
                </div>
              </div>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleSaveService}
                className="lg:col-span-5 bg-white border border-[#201B17]/12 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold">
                    {serviceForm.id > 0 ? 'Edit Service' : 'Add New Service'}
                  </h2>
                  {serviceForm.id > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setServiceForm({
                          id: 0,
                          title: '',
                          nepaliSubtitle: '',
                          categoryLabel: 'Dining Experience',
                          description: '',
                          highlights: '',
                          timingOrCapacity: '',
                          priceNote: '',
                          imageUrl: PRESET_IMAGES[1].url,
                          isFeatured: false,
                          isActive: true,
                          sortOrder: String(servicesList.length + 1),
                        })
                      }
                      className="text-xs underline text-[#B96B3D] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                    placeholder="e.g., Authentic Thakali Family Dining"
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                      Nepali Subtitle
                    </label>
                    <input
                      type="text"
                      value={serviceForm.nepaliSubtitle}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, nepaliSubtitle: e.target.value })
                      }
                      placeholder="मौलिक थकाली सेवा"
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                      Category Label
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceForm.categoryLabel}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, categoryLabel: e.target.value })
                      }
                      placeholder="Thakali Kitchen / Events"
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                      Timing or Capacity
                    </label>
                    <input
                      type="text"
                      value={serviceForm.timingOrCapacity}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, timingOrCapacity: e.target.value })
                      }
                      placeholder="11:00 AM – 10:00 PM · Up to 40 Guests"
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                      Price Note
                    </label>
                    <input
                      type="text"
                      value={serviceForm.priceNote}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, priceNote: e.target.value })
                      }
                      placeholder="From Rs. 290 / Custom Quote"
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={serviceForm.description}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, description: e.target.value })
                    }
                    placeholder="Describe what guests experience with this service..."
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    Key Highlights (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={serviceForm.highlights}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, highlights: e.target.value })
                    }
                    placeholder={
                      'Freshly prepared to order\nReserved family seating\nDirect WhatsApp coordination'
                    }
                    className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                      Service Photo
                    </label>
                    <select
                      value={serviceForm.imageUrl}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, imageUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    >
                      {PRESET_IMAGES.map((p) => (
                        <option key={p.url} value={p.url}>
                          {p.label}
                        </option>
                      ))}
                      {!PRESET_IMAGES.some((p) => p.url === serviceForm.imageUrl) && (
                        <option value={serviceForm.imageUrl}>Uploaded Custom Image</option>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                      Order
                    </label>
                    <input
                      type="number"
                      value={serviceForm.sortOrder}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, sortOrder: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-[#201B17]/20 text-xs cursor-pointer hover:border-[#B96B3D]">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) =>
                          setServiceForm((prev) => ({ ...prev, imageUrl: url }))
                        )
                      }
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={serviceForm.isFeatured}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, isFeatured: e.target.checked })
                      }
                    />
                    Signature Badge
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={serviceForm.isActive}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, isActive: e.target.checked })
                      }
                    />
                    Visible on Site
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#B96B3D] hover:bg-[#9A552D] text-white text-sm font-medium cursor-pointer"
                >
                  {serviceForm.id > 0 ? 'Update Service' : 'Add Service'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#201B17]/12 divide-y divide-[#201B17]/10">
                {servicesList.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#3B332C]">
                    No services configured yet. Add your first service on the left.
                  </div>
                ) : (
                  servicesList.map((svc) => (
                    <div
                      key={svc.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={svc.imageUrl}
                          alt={svc.title}
                          className="w-20 h-14 object-cover border border-[#201B17]/12 shrink-0"
                        />
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[#B96B3D] font-semibold">
                            #{svc.sortOrder} · {svc.categoryLabel}
                          </p>
                          <p className="font-serif font-semibold text-base text-[#201B17]">
                            {svc.title}
                          </p>
                          {svc.timingOrCapacity && (
                            <p className="text-xs text-[#3B332C]/80">
                              {svc.timingOrCapacity}
                              {svc.priceNote ? ` · ${svc.priceNote}` : ''}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleServiceField(svc, 'isFeatured')}
                          className={`px-2.5 py-1 border cursor-pointer ${
                            svc.isFeatured
                              ? 'bg-[#B96B3D] text-white border-[#B96B3D]'
                              : 'border-[#201B17]/20'
                          }`}
                        >
                          {svc.isFeatured ? 'Signature' : 'Mark Signature'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleServiceField(svc, 'isActive')}
                          className={`px-2.5 py-1 border cursor-pointer ${
                            svc.isActive
                              ? 'bg-emerald-800 text-white border-emerald-800'
                              : 'bg-red-50 text-red-800 border-red-300'
                          }`}
                        >
                          {svc.isActive ? 'Visible' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setServiceForm({
                              id: svc.id,
                              title: svc.title,
                              nepaliSubtitle: svc.nepaliSubtitle || '',
                              categoryLabel: svc.categoryLabel,
                              description: svc.description,
                              highlights: svc.highlights || '',
                              timingOrCapacity: svc.timingOrCapacity || '',
                              priceNote: svc.priceNote || '',
                              imageUrl: svc.imageUrl,
                              isFeatured: svc.isFeatured,
                              isActive: svc.isActive,
                              sortOrder: String(svc.sortOrder),
                            })
                          }
                          className="px-2.5 py-1 border border-[#201B17]/20 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteService(svc.id)}
                          aria-label={`Delete ${svc.title}`}
                          className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* GALLERY */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddGallery}
              className="lg:col-span-4 bg-white border border-[#201B17]/12 p-6 space-y-4"
            >
              <h2 className="font-serif text-xl font-semibold">Add Gallery Photo</h2>
              <input
                type="text"
                required
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                placeholder="Photo title"
                className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
              />
              <textarea
                rows={2}
                value={galleryForm.caption}
                onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                placeholder="Caption"
                className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
              />
              <select
                value={galleryForm.category}
                onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={galleryForm.imageUrl}
                onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
              >
                {PRESET_IMAGES.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 px-3 py-2 border border-[#201B17]/20 text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Photo File'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e, (url) => setGalleryForm((g) => ({ ...g, imageUrl: url })))
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={galleryForm.isFeatured}
                  onChange={(e) =>
                    setGalleryForm({ ...galleryForm, isFeatured: e.target.checked })
                  }
                />
                Feature on Home Page
              </label>
              <button
                type="submit"
                className="w-full py-3 bg-[#B96B3D] text-white text-sm font-medium cursor-pointer"
              >
                Add to Gallery
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gallery.map((img) => (
                <div key={img.id} className="bg-white border border-[#201B17]/12 overflow-hidden">
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    className="w-full aspect-[16/10] object-cover"
                  />
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[#B96B3D]">
                        {img.category}
                      </p>
                      <p className="font-serif font-semibold text-base">{img.title}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleGalleryFeatured(img)}
                        className={`px-2 py-1 border cursor-pointer ${
                          img.isFeatured ? 'bg-[#201B17] text-white' : 'border-[#201B17]/20'
                        }`}
                      >
                        {img.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(img.id)}
                        className="p-1.5 text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEBSITE CONTENT & TESTIMONIALS */}
        {activeTab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-7 bg-white border border-[#201B17]/12 p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold">Website Content &amp; Branding</h2>
              {[
                { key: 'announcement_text', label: 'Top Announcement Bar' },
                { key: 'hero_heading', label: 'Hero Headline' },
                { key: 'hero_subheading', label: 'Hero Subheading', textarea: true },
                { key: 'slogan', label: 'Brand Slogan' },
                { key: 'nepali_motto', label: 'Nepali Motto' },
                { key: 'brand_intro', label: 'Home Brand Introduction', textarea: true },
                { key: 'about_story', label: 'About Us Narrative', textarea: true },
                { key: 'address', label: 'Address' },
                { key: 'landline', label: 'Landline Phone' },
                { key: 'mobile_whatsapp', label: 'Mobile / WhatsApp' },
                { key: 'email', label: 'Contact Email' },
                { key: 'facebook_url', label: 'Facebook URL' },
                { key: 'instagram_url', label: 'Instagram URL' },
                { key: 'tiktok_url', label: 'TikTok URL' },
                { key: 'footer_note', label: 'Footer VAT / Legal Note' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                    {field.label}
                  </label>
                  {field.textarea ? (
                    <textarea
                      rows={3}
                      value={settings[field.key] || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, [field.key]: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  ) : (
                    <input
                      type="text"
                      value={settings[field.key] || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, [field.key]: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                    />
                  )}
                </div>
              ))}
              <button
                type="submit"
                className="px-6 py-3 bg-[#B96B3D] text-white text-sm font-medium cursor-pointer"
              >
                Save Website Content
              </button>
            </form>

            <div className="lg:col-span-5 space-y-6">
              <form
                onSubmit={handleAddTestimonial}
                className="bg-white border border-[#201B17]/12 p-6 space-y-3"
              >
                <h3 className="font-serif text-xl font-semibold">Add Verified Guest Review</h3>
                <input
                  type="text"
                  required
                  value={testimonialForm.authorName}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, authorName: e.target.value })
                  }
                  placeholder="Guest Name"
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <input
                  type="text"
                  value={testimonialForm.sourceLabel}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, sourceLabel: e.target.value })
                  }
                  placeholder="Source (e.g. Google Review / In-House Guestbook)"
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  value={testimonialForm.quote}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, quote: e.target.value })
                  }
                  placeholder="Verified quote..."
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#201B17] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Add Verified Review
                </button>
              </form>

              <div className="bg-white border border-[#201B17]/12 p-6 space-y-3">
                <h3 className="font-serif text-xl font-semibold">Published Guest Voices</h3>
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="p-3.5 bg-[#F6F0E7] border border-[#201B17]/10 space-y-2"
                  >
                    <p className="text-sm italic">“{t.quote}”</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">
                        {t.authorName} · {t.sourceLabel}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleTestimonial(t)}
                          className="underline cursor-pointer"
                        >
                          {t.isVisible ? 'Hide' : 'Show'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTestimonial(t.id)}
                          className="text-red-700 underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CONTACT MESSAGES */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold">Guest Messages Inbox</h2>
            {messages.length === 0 ? (
              <div className="bg-white border border-[#201B17]/12 p-10 text-center text-sm text-[#3B332C]">
                No guest messages received yet.
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="bg-white border border-[#201B17]/12 p-6 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-serif text-lg font-semibold text-[#201B17]">
                        {m.subject} — {m.name}
                      </p>
                      <p className="text-xs text-[#3B332C]">
                        {m.phone || 'No phone'} {m.email ? `· ${m.email}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleMessageUpdate(m.id, { isRead: !m.isRead })}
                        className="px-3 py-1.5 border border-[#201B17]/20 cursor-pointer"
                      >
                        {m.isRead ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      {m.phone && (
                        <a
                          href={`https://wa.me/${m.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-[#201B17] text-white"
                        >
                          Reply WhatsApp
                        </a>
                      )}
                      {m.email && (
                        <a
                          href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                          className="px-3 py-1.5 bg-[#B96B3D] text-white"
                        >
                          Reply Email
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(m.id)}
                        className="p-1.5 text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#201B17] bg-[#F6F0E7] p-3.5">{m.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* HOURS & ADMIN ACCESS */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-[#201B17]/12 p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold">Opening Hours Schedule</h2>
              {hours.map((h) => (
                <div
                  key={h.id}
                  className="p-4 bg-[#F6F0E7] border border-[#201B17]/10 space-y-3"
                >
                  <input
                    type="text"
                    value={h.dayLabel}
                    onChange={(e) =>
                      setHours((prev) =>
                        prev.map((row) =>
                          row.id === h.id ? { ...row, dayLabel: e.target.value } : row
                        )
                      )
                    }
                    className="w-full px-3 py-2 bg-white border border-[#201B17]/20 text-sm font-medium"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={h.cafeHours}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((row) =>
                            row.id === h.id ? { ...row, cafeHours: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Cafe Hours"
                      className="px-3 py-2 bg-white border border-[#201B17]/20 text-sm"
                    />
                    <input
                      type="text"
                      value={h.thakaliHours}
                      onChange={(e) =>
                        setHours((prev) =>
                          prev.map((row) =>
                            row.id === h.id ? { ...row, thakaliHours: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Thakali Kitchen Hours"
                      className="px-3 py-2 bg-white border border-[#201B17]/20 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUpdateHours(h)}
                    className="px-4 py-2 bg-[#201B17] text-white text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Save Hours
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#201B17]/12 p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold">Authorized Admin Accounts</h2>
              <form onSubmit={handleAddAdmin} className="space-y-3">
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Staff Google Email"
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="Staff Name"
                  className="w-full px-3 py-2 border border-[#201B17]/20 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B96B3D] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Grant Admin Access
                </button>
              </form>

              <div className="divide-y divide-[#201B17]/10 pt-2">
                {adminsList.map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-[#201B17]">{a.email}</p>
                      <p className="text-xs text-[#3B332C]">
                        {a.name || 'Admin'} · {a.role}
                      </p>
                    </div>
                    {a.role !== 'owner' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await adminFetch(`/api/admin/admins/${a.id}`, { method: 'DELETE' });
                          await loadAllAdminData();
                        }}
                        className="text-xs text-red-700 underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        </Reveal>
      </div>
    </div>
  );
}
