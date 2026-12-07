export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  nepaliName: string | null;
  sectionGroup: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: number;
  categoryId: number;
  name: string;
  nepaliName: string | null;
  description: string | null;
  priceNpr: number | null;
  priceDisplay: string;
  dietary: 'veg' | 'non-veg' | 'egg' | 'unspecified' | string;
  itemType: 'food' | 'beverage' | 'dessert' | string;
  imageUrl: string;
  isFeatured: boolean;
  isAvailable: boolean;
  isVerifiedOriginal: boolean;
  sortOrder: number;
}

export interface GalleryImage {
  id: number;
  title: string;
  caption: string | null;
  category: string;
  imageUrl: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface Testimonial {
  id: number;
  authorName: string;
  sourceLabel: string;
  rating: number | null;
  quote: string;
  isVerified: boolean;
  isVisible: boolean;
}

export interface BusinessHour {
  id: number;
  dayLabel: string;
  cafeHours: string;
  thakaliHours: string;
  isOpen: boolean;
  note: string | null;
  sortOrder: number;
}

export interface Reservation {
  id: number;
  bookingRef: string;
  customerName: string;
  phone: string;
  email: string | null;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  diningPreference: string;
  specialRequests: string | null;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled' | string;
  adminNotes: string | null;
  createdAt: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  adminReply: string | null;
  createdAt: string;
}

export interface AdminRecord {
  id: number;
  email: string;
  name: string | null;
  role: string;
}

export interface RestaurantService {
  id: number;
  title: string;
  nepaliSubtitle: string | null;
  categoryLabel: string;
  description: string;
  highlights: string | null;
  timingOrCapacity: string | null;
  priceNote: string | null;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface BootstrapData {
  settings: Record<string, string>;
  hours: BusinessHour[];
  categories: MenuCategory[];
  featuredItems: MenuItem[];
  gallery: GalleryImage[];
  testimonials: Testimonial[];
  services: RestaurantService[];
}

export interface TimelineMilestone {
  year: string;
  title: string;
  summary: string;
}
