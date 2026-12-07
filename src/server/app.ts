import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { asc, count, desc, eq } from 'drizzle-orm';
import 'dotenv/config';
import { db } from '../db/index.ts';
import {
  admins,
  businessHours,
  contactMessages,
  galleryImages,
  menuCategories,
  menuItems,
  reservations,
  restaurantServices,
  restaurantSettings,
  testimonials,
} from '../db/schema.ts';
import { ensureSeeded } from '../db/seed.ts';
import { AuthRequest, DEFAULT_OWNER_EMAIL, requireAdmin, requireAuth } from '../middleware/auth.ts';

export const app = express();

const IS_VERCEL = Boolean(process.env.VERCEL);
export const UPLOADS_DIR = IS_VERCEL
  ? '/tmp/uploads'
  : path.resolve(process.cwd(), 'uploads');

if (!IS_VERCEL && !fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

app.use(express.json({ limit: '6mb' }));
if (!IS_VERCEL) {
  app.use('/uploads', express.static(UPLOADS_DIR));
}

let seedOncePromise: Promise<void> | null = null;
async function initDataLazy() {
  if (!seedOncePromise) {
    seedOncePromise = ensureSeeded().catch((err) => {
      seedOncePromise = null;
      throw err;
    });
  }
  await seedOncePromise;
}

function parseIntId(raw: string): number | null {
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n <= 0) return null;
  return n;
}

function sanitizeString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

// ---------- PUBLIC API ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'bhairahawa-cafe-thakali' });
});

app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    await initDataLazy();
    const [
      settingsRows,
      hoursRows,
      categoriesRows,
      featuredRows,
      galleryRows,
      testimonialRows,
      serviceRows,
    ] = await Promise.all([
      db.select().from(restaurantSettings),
      db.select().from(businessHours).orderBy(asc(businessHours.sortOrder)),
      db
        .select()
        .from(menuCategories)
        .where(eq(menuCategories.isActive, true))
        .orderBy(asc(menuCategories.sortOrder)),
      db
        .select()
        .from(menuItems)
        .where(eq(menuItems.isFeatured, true))
        .orderBy(asc(menuItems.sortOrder)),
      db.select().from(galleryImages).orderBy(asc(galleryImages.sortOrder)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isVisible, true))
        .orderBy(desc(testimonials.createdAt)),
      db
        .select()
        .from(restaurantServices)
        .where(eq(restaurantServices.isActive, true))
        .orderBy(asc(restaurantServices.sortOrder), asc(restaurantServices.id)),
    ]);

    const settings: Record<string, string> = {};
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    res.json({
      settings,
      hours: hoursRows,
      categories: categoriesRows,
      featuredItems: featuredRows.filter((i) => i.isAvailable),
      gallery: galleryRows,
      testimonials: testimonialRows,
      services: serviceRows,
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    res.status(500).json({ error: 'Unable to load restaurant information.' });
  }
});

app.get('/api/public/services', async (_req, res) => {
  try {
    await initDataLazy();
    const services = await db
      .select()
      .from(restaurantServices)
      .where(eq(restaurantServices.isActive, true))
      .orderBy(asc(restaurantServices.sortOrder), asc(restaurantServices.id));
    res.json({ services });
  } catch (error) {
    console.error('Services fetch error:', error);
    res.status(500).json({ error: 'Unable to load services.' });
  }
});

app.get('/api/public/menu', async (_req, res) => {
  try {
    await initDataLazy();
    const [categories, items] = await Promise.all([
      db
        .select()
        .from(menuCategories)
        .where(eq(menuCategories.isActive, true))
        .orderBy(asc(menuCategories.sortOrder)),
      db.select().from(menuItems).orderBy(asc(menuItems.sortOrder), asc(menuItems.id)),
    ]);
    res.json({ categories, items });
  } catch (error) {
    console.error('Menu fetch error:', error);
    res.status(500).json({ error: 'Unable to load menu.' });
  }
});

app.get('/api/public/gallery', async (_req, res) => {
  try {
    await initDataLazy();
    const images = await db
      .select()
      .from(galleryImages)
      .orderBy(asc(galleryImages.sortOrder), desc(galleryImages.id));
    res.json({ images });
  } catch (error) {
    console.error('Gallery fetch error:', error);
    res.status(500).json({ error: 'Unable to load gallery.' });
  }
});

app.post('/api/public/reservations', async (req, res) => {
  try {
    const customerName = sanitizeString(req.body?.customerName, 120);
    const phone = sanitizeString(req.body?.phone, 40);
    const email = sanitizeString(req.body?.email, 160) || null;
    const reservationDate = sanitizeString(req.body?.reservationDate, 20);
    const reservationTime = sanitizeString(req.body?.reservationTime, 20);
    const guestCount = Number.parseInt(String(req.body?.guestCount ?? '0'), 10);
    const diningPreference = sanitizeString(req.body?.diningPreference, 80) || 'Main Dining Hall';
    const specialRequests = sanitizeString(req.body?.specialRequests, 600) || null;

    if (!customerName || customerName.length < 2) {
      return res.status(400).json({ error: 'Please provide your full name.' });
    }
    if (!phone || phone.length < 7) {
      return res.status(400).json({ error: 'Please provide a valid phone or WhatsApp number.' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reservationDate)) {
      return res.status(400).json({ error: 'Please select a valid reservation date.' });
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    if (reservationDate < todayStr) {
      return res.status(400).json({ error: 'Reservation date cannot be in the past.' });
    }
    if (!reservationTime) {
      return res.status(400).json({ error: 'Please select a reservation time.' });
    }
    if (!Number.isFinite(guestCount) || guestCount < 1 || guestCount > 40) {
      return res.status(400).json({ error: 'Party size must be between 1 and 40 guests.' });
    }

    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const bookingRef = `BHW-${reservationDate.replaceAll('-', '').slice(2)}-${randomCode}`;

    const [created] = await db
      .insert(reservations)
      .values({
        bookingRef,
        customerName,
        phone,
        email,
        reservationDate,
        reservationTime,
        guestCount,
        diningPreference,
        specialRequests,
        status: 'pending',
      })
      .returning();

    res.status(201).json({
      reservation: {
        bookingRef: created.bookingRef,
        customerName: created.customerName,
        reservationDate: created.reservationDate,
        reservationTime: created.reservationTime,
        guestCount: created.guestCount,
        diningPreference: created.diningPreference,
        status: created.status,
      },
    });
  } catch (error) {
    console.error('Reservation create error:', error);
    res.status(500).json({ error: 'Unable to submit reservation request right now.' });
  }
});

app.get('/api/public/reservations/:bookingRef', async (req, res) => {
  try {
    const ref = sanitizeString(req.params.bookingRef, 40).toUpperCase();
    if (!ref) {
      return res.status(400).json({ error: 'Booking reference is required.' });
    }
    const [found] = await db
      .select({
        bookingRef: reservations.bookingRef,
        reservationDate: reservations.reservationDate,
        reservationTime: reservations.reservationTime,
        guestCount: reservations.guestCount,
        diningPreference: reservations.diningPreference,
        status: reservations.status,
      })
      .from(reservations)
      .where(eq(reservations.bookingRef, ref));

    if (!found) {
      return res.status(404).json({ error: 'No reservation found with that reference code.' });
    }
    res.json({ reservation: found });
  } catch (error) {
    console.error('Reservation lookup error:', error);
    res.status(500).json({ error: 'Unable to check reservation status.' });
  }
});

app.post('/api/public/contact', async (req, res) => {
  try {
    const name = sanitizeString(req.body?.name, 120);
    const phone = sanitizeString(req.body?.phone, 40) || null;
    const email = sanitizeString(req.body?.email, 160) || null;
    const subject = sanitizeString(req.body?.subject, 160) || 'General Inquiry';
    const message = sanitizeString(req.body?.message, 2000);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!message || message.length < 5) {
      return res.status(400).json({ error: 'Please enter your message.' });
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name,
        phone,
        email,
        subject,
        message,
      })
      .returning();

    res.status(201).json({ success: true, id: created.id });
  } catch (error) {
    console.error('Contact message error:', error);
    res.status(500).json({ error: 'Unable to send your message. Please try calling us directly.' });
  }
});

// ---------- ADMIN API ----------

app.get('/api/admin/me', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  res.json({
    admin: req.adminRecord,
    user: {
      uid: req.user?.uid,
      email: req.user?.email,
      name: req.user?.name,
    },
  });
});

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await initDataLazy();
    const [
      [{ value: categoryCount }],
      [{ value: menuItemCount }],
      [{ value: reservationCount }],
      [{ value: pendingReservationCount }],
      [{ value: galleryCount }],
      [{ value: unreadMessageCount }],
      [{ value: serviceCount }],
      recentReservations,
      recentMessages,
    ] = await Promise.all([
      db.select({ value: count() }).from(menuCategories),
      db.select({ value: count() }).from(menuItems),
      db.select({ value: count() }).from(reservations),
      db
        .select({ value: count() })
        .from(reservations)
        .where(eq(reservations.status, 'pending')),
      db.select({ value: count() }).from(galleryImages),
      db
        .select({ value: count() })
        .from(contactMessages)
        .where(eq(contactMessages.isRead, false)),
      db.select({ value: count() }).from(restaurantServices),
      db.select().from(reservations).orderBy(desc(reservations.createdAt)).limit(6),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(6),
    ]);

    res.json({
      stats: {
        categoryCount,
        menuItemCount,
        reservationCount,
        pendingReservationCount,
        galleryCount,
        unreadMessageCount,
        serviceCount,
      },
      recentReservations,
      recentMessages,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Unable to load dashboard overview.' });
  }
});

app.post('/api/admin/upload', requireAuth, requireAdmin, async (req, res) => {
  try {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return res
        .status(400)
        .json({ error: 'Invalid image format. Only JPEG, PNG, and WebP are allowed.' });
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
    }

    if (IS_VERCEL) {
      // Serverless filesystems are ephemeral; return validated data URL for PostgreSQL persistence
      return res.status(201).json({ imageUrl: dataUrl });
    }

    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const filename = `${crypto.randomUUID()}.${ext}`;
    await fs.promises.writeFile(path.join(UPLOADS_DIR, filename), buffer);
    res.status(201).json({ imageUrl: `/uploads/${filename}` });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Failed to upload image.' });
  }
});

// Categories CRUD
app.get('/api/admin/categories', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(menuCategories).orderBy(asc(menuCategories.sortOrder));
    res.json({ categories: rows });
  } catch (error) {
    console.error('Admin categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories.' });
  }
});

app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
  try {
    const name = sanitizeString(req.body?.name, 100);
    const nepaliName = sanitizeString(req.body?.nepaliName, 120) || null;
    const sectionGroup = sanitizeString(req.body?.sectionGroup, 40) || 'kitchen';
    const description = sanitizeString(req.body?.description, 400) || null;
    const sortOrder = Number.parseInt(String(req.body?.sortOrder ?? '0'), 10) || 0;
    const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const slug = `${slugBase || 'category'}-${crypto.randomBytes(2).toString('hex')}`;

    if (!name) return res.status(400).json({ error: 'Category name is required.' });

    const [created] = await db
      .insert(menuCategories)
      .values({ slug, name, nepaliName, sectionGroup, description, sortOrder, isActive: true })
      .returning();

    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category.' });
  }
});

app.patch('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid category ID.' });

    const updates: Record<string, unknown> = {};
    if (typeof req.body?.name === 'string') updates.name = sanitizeString(req.body.name, 100);
    if (typeof req.body?.nepaliName === 'string')
      updates.nepaliName = sanitizeString(req.body.nepaliName, 120) || null;
    if (typeof req.body?.sectionGroup === 'string')
      updates.sectionGroup = sanitizeString(req.body.sectionGroup, 40);
    if (typeof req.body?.description === 'string')
      updates.description = sanitizeString(req.body.description, 400) || null;
    if (req.body?.sortOrder !== undefined)
      updates.sortOrder = Number.parseInt(String(req.body.sortOrder), 10) || 0;
    if (typeof req.body?.isActive === 'boolean') updates.isActive = req.body.isActive;

    const [updated] = await db
      .update(menuCategories)
      .set(updates)
      .where(eq(menuCategories.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Category not found.' });
    res.json({ category: updated });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid category ID.' });
    await db.delete(menuCategories).where(eq(menuCategories.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
});

// Menu Items CRUD
app.get('/api/admin/menu-items', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const items = await db
      .select()
      .from(menuItems)
      .orderBy(asc(menuItems.sortOrder), asc(menuItems.id));
    res.json({ items });
  } catch (error) {
    console.error('Admin menu items error:', error);
    res.status(500).json({ error: 'Failed to load menu items.' });
  }
});

app.post('/api/admin/menu-items', requireAuth, requireAdmin, async (req, res) => {
  try {
    const categoryId = parseIntId(String(req.body?.categoryId ?? ''));
    const name = sanitizeString(req.body?.name, 140);
    const nepaliName = sanitizeString(req.body?.nepaliName, 140) || null;
    const description = sanitizeString(req.body?.description, 500) || null;
    const rawPrice = req.body?.priceNpr;
    const priceNpr =
      rawPrice !== null && rawPrice !== undefined && rawPrice !== ''
        ? Number.parseInt(String(rawPrice), 10)
        : null;
    const priceDisplay =
      sanitizeString(req.body?.priceDisplay, 60) ||
      (priceNpr !== null && Number.isFinite(priceNpr) ? `Rs. ${priceNpr}` : 'In-Cafe Menu');
    const dietary = sanitizeString(req.body?.dietary, 30) || 'unspecified';
    const itemType = sanitizeString(req.body?.itemType, 30) || 'food';
    const imageUrl =
      sanitizeString(req.body?.imageUrl, 500) ||
      '/src/assets/images/hero_thakali_platter_1796649753564.jpg';
    const isFeatured = Boolean(req.body?.isFeatured);
    const isAvailable = req.body?.isAvailable !== false;

    if (!categoryId || !name) {
      return res.status(400).json({ error: 'Category and item name are required.' });
    }

    const [created] = await db
      .insert(menuItems)
      .values({
        categoryId,
        name,
        nepaliName,
        description,
        priceNpr: priceNpr !== null && Number.isFinite(priceNpr) ? priceNpr : null,
        priceDisplay,
        dietary,
        itemType,
        imageUrl,
        isFeatured,
        isAvailable,
        isVerifiedOriginal: false,
      })
      .returning();

    res.status(201).json({ item: created });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ error: 'Failed to create menu item.' });
  }
});

app.patch('/api/admin/menu-items/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid item ID.' });

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (req.body?.categoryId !== undefined) {
      const catId = parseIntId(String(req.body.categoryId));
      if (catId) updates.categoryId = catId;
    }
    if (typeof req.body?.name === 'string') updates.name = sanitizeString(req.body.name, 140);
    if (req.body?.nepaliName !== undefined)
      updates.nepaliName = sanitizeString(req.body.nepaliName, 140) || null;
    if (req.body?.description !== undefined)
      updates.description = sanitizeString(req.body.description, 500) || null;
    if (req.body?.priceNpr !== undefined) {
      const p =
        req.body.priceNpr === null || req.body.priceNpr === ''
          ? null
          : Number.parseInt(String(req.body.priceNpr), 10);
      updates.priceNpr = p !== null && Number.isFinite(p) ? p : null;
    }
    if (typeof req.body?.priceDisplay === 'string')
      updates.priceDisplay = sanitizeString(req.body.priceDisplay, 60);
    if (typeof req.body?.dietary === 'string')
      updates.dietary = sanitizeString(req.body.dietary, 30);
    if (typeof req.body?.itemType === 'string')
      updates.itemType = sanitizeString(req.body.itemType, 30);
    if (typeof req.body?.imageUrl === 'string')
      updates.imageUrl = sanitizeString(req.body.imageUrl, 500);
    if (typeof req.body?.isFeatured === 'boolean') updates.isFeatured = req.body.isFeatured;
    if (typeof req.body?.isAvailable === 'boolean') updates.isAvailable = req.body.isAvailable;

    const [updated] = await db
      .update(menuItems)
      .set(updates)
      .where(eq(menuItems.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Menu item not found.' });
    res.json({ item: updated });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Failed to update menu item.' });
  }
});

app.delete('/api/admin/menu-items/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid item ID.' });
    await db.delete(menuItems).where(eq(menuItems.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Failed to delete menu item.' });
  }
});

// Reservations Management
app.get('/api/admin/reservations', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(reservations).orderBy(desc(reservations.createdAt));
    res.json({ reservations: rows });
  } catch (error) {
    console.error('Admin reservations error:', error);
    res.status(500).json({ error: 'Failed to load reservations.' });
  }
});

app.patch('/api/admin/reservations/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid reservation ID.' });

    const allowedStatuses = new Set(['pending', 'accepted', 'rejected', 'completed', 'cancelled']);
    const updates: Record<string, unknown> = { updatedAt: new Date() };

    if (typeof req.body?.status === 'string' && allowedStatuses.has(req.body.status)) {
      updates.status = req.body.status;
    }
    if (typeof req.body?.reservationDate === 'string') {
      updates.reservationDate = sanitizeString(req.body.reservationDate, 20);
    }
    if (typeof req.body?.reservationTime === 'string') {
      updates.reservationTime = sanitizeString(req.body.reservationTime, 20);
    }
    if (req.body?.guestCount !== undefined) {
      const gc = Number.parseInt(String(req.body.guestCount), 10);
      if (Number.isFinite(gc) && gc >= 1 && gc <= 40) updates.guestCount = gc;
    }
    if (req.body?.adminNotes !== undefined) {
      updates.adminNotes = sanitizeString(req.body.adminNotes, 500) || null;
    }

    const [updated] = await db
      .update(reservations)
      .set(updates)
      .where(eq(reservations.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Reservation not found.' });
    res.json({ reservation: updated });
  } catch (error) {
    console.error('Update reservation error:', error);
    res.status(500).json({ error: 'Failed to update reservation.' });
  }
});

app.delete('/api/admin/reservations/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid reservation ID.' });
    await db.delete(reservations).where(eq(reservations.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete reservation error:', error);
    res.status(500).json({ error: 'Failed to delete reservation.' });
  }
});

// Gallery Management
app.get('/api/admin/gallery', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(galleryImages)
      .orderBy(asc(galleryImages.sortOrder), desc(galleryImages.id));
    res.json({ images: rows });
  } catch (error) {
    console.error('Admin gallery error:', error);
    res.status(500).json({ error: 'Failed to load gallery.' });
  }
});

app.post('/api/admin/gallery', requireAuth, requireAdmin, async (req, res) => {
  try {
    const title = sanitizeString(req.body?.title, 140);
    const caption = sanitizeString(req.body?.caption, 350) || null;
    const category = sanitizeString(req.body?.category, 80) || 'Food & Specialties';
    const imageUrl = sanitizeString(req.body?.imageUrl, 500);
    const isFeatured = Boolean(req.body?.isFeatured);

    if (!title || !imageUrl) {
      return res.status(400).json({ error: 'Title and image are required.' });
    }

    const [created] = await db
      .insert(galleryImages)
      .values({ title, caption, category, imageUrl, isFeatured })
      .returning();

    res.status(201).json({ image: created });
  } catch (error) {
    console.error('Create gallery error:', error);
    res.status(500).json({ error: 'Failed to add gallery photo.' });
  }
});

app.patch('/api/admin/gallery/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid image ID.' });

    const updates: Record<string, unknown> = {};
    if (typeof req.body?.title === 'string') updates.title = sanitizeString(req.body.title, 140);
    if (req.body?.caption !== undefined)
      updates.caption = sanitizeString(req.body.caption, 350) || null;
    if (typeof req.body?.category === 'string')
      updates.category = sanitizeString(req.body.category, 80);
    if (typeof req.body?.isFeatured === 'boolean') updates.isFeatured = req.body.isFeatured;

    const [updated] = await db
      .update(galleryImages)
      .set(updates)
      .where(eq(galleryImages.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Gallery item not found.' });
    res.json({ image: updated });
  } catch (error) {
    console.error('Update gallery error:', error);
    res.status(500).json({ error: 'Failed to update gallery photo.' });
  }
});

app.delete('/api/admin/gallery/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid image ID.' });
    await db.delete(galleryImages).where(eq(galleryImages.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete gallery error:', error);
    res.status(500).json({ error: 'Failed to delete gallery photo.' });
  }
});

// Services Management
app.get('/api/admin/services', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await initDataLazy();
    const rows = await db
      .select()
      .from(restaurantServices)
      .orderBy(asc(restaurantServices.sortOrder), asc(restaurantServices.id));
    res.json({ services: rows });
  } catch (error) {
    console.error('Admin services error:', error);
    res.status(500).json({ error: 'Failed to load services.' });
  }
});

app.post('/api/admin/services', requireAuth, requireAdmin, async (req, res) => {
  try {
    const title = sanitizeString(req.body?.title, 160);
    const nepaliSubtitle = sanitizeString(req.body?.nepaliSubtitle, 160) || null;
    const categoryLabel = sanitizeString(req.body?.categoryLabel, 80) || 'Dining Experience';
    const description = sanitizeString(req.body?.description, 1200);
    const highlights = sanitizeString(req.body?.highlights, 1200) || null;
    const timingOrCapacity = sanitizeString(req.body?.timingOrCapacity, 160) || null;
    const priceNote = sanitizeString(req.body?.priceNote, 120) || null;
    const imageUrl =
      sanitizeString(req.body?.imageUrl, 500) ||
      '/src/assets/images/dining_interior_bhairahawa_1796649761434.jpg';
    const isFeatured = Boolean(req.body?.isFeatured);
    const isActive = req.body?.isActive !== false;
    const sortOrder = Number.parseInt(String(req.body?.sortOrder ?? '0'), 10) || 0;

    if (!title || !description) {
      return res.status(400).json({ error: 'Service title and description are required.' });
    }

    const [created] = await db
      .insert(restaurantServices)
      .values({
        title,
        nepaliSubtitle,
        categoryLabel,
        description,
        highlights,
        timingOrCapacity,
        priceNote,
        imageUrl,
        isFeatured,
        isActive,
        sortOrder,
      })
      .returning();

    res.status(201).json({ service: created });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ error: 'Failed to create service.' });
  }
});

app.patch('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid service ID.' });

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof req.body?.title === 'string') updates.title = sanitizeString(req.body.title, 160);
    if (req.body?.nepaliSubtitle !== undefined)
      updates.nepaliSubtitle = sanitizeString(req.body.nepaliSubtitle, 160) || null;
    if (typeof req.body?.categoryLabel === 'string')
      updates.categoryLabel = sanitizeString(req.body.categoryLabel, 80) || 'Dining Experience';
    if (typeof req.body?.description === 'string')
      updates.description = sanitizeString(req.body.description, 1200);
    if (req.body?.highlights !== undefined)
      updates.highlights = sanitizeString(req.body.highlights, 1200) || null;
    if (req.body?.timingOrCapacity !== undefined)
      updates.timingOrCapacity = sanitizeString(req.body.timingOrCapacity, 160) || null;
    if (req.body?.priceNote !== undefined)
      updates.priceNote = sanitizeString(req.body.priceNote, 120) || null;
    if (typeof req.body?.imageUrl === 'string')
      updates.imageUrl = sanitizeString(req.body.imageUrl, 500);
    if (typeof req.body?.isFeatured === 'boolean') updates.isFeatured = req.body.isFeatured;
    if (typeof req.body?.isActive === 'boolean') updates.isActive = req.body.isActive;
    if (req.body?.sortOrder !== undefined)
      updates.sortOrder = Number.parseInt(String(req.body.sortOrder), 10) || 0;

    const [updated] = await db
      .update(restaurantServices)
      .set(updates)
      .where(eq(restaurantServices.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Service not found.' });
    res.json({ service: updated });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Failed to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid service ID.' });
    await db.delete(restaurantServices).where(eq(restaurantServices.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
});

// Testimonials Management
app.get('/api/admin/testimonials', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(testimonials).orderBy(desc(testimonials.id));
    res.json({ testimonials: rows });
  } catch (error) {
    console.error('Admin testimonials error:', error);
    res.status(500).json({ error: 'Failed to load testimonials.' });
  }
});

app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req, res) => {
  try {
    const authorName = sanitizeString(req.body?.authorName, 120);
    const sourceLabel = sanitizeString(req.body?.sourceLabel, 120) || 'Verified Guest';
    const quote = sanitizeString(req.body?.quote, 600);
    const ratingRaw = Number.parseInt(String(req.body?.rating ?? '5'), 10);
    const rating = Number.isFinite(ratingRaw) ? Math.min(5, Math.max(1, ratingRaw)) : 5;
    const isVisible = req.body?.isVisible !== false;

    if (!authorName || !quote) {
      return res.status(400).json({ error: 'Author name and review text are required.' });
    }

    const [created] = await db
      .insert(testimonials)
      .values({ authorName, sourceLabel, quote, rating, isVerified: true, isVisible })
      .returning();
    res.status(201).json({ testimonial: created });
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({ error: 'Failed to save testimonial.' });
  }
});

app.patch('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID.' });

    const updates: Record<string, unknown> = {};
    if (typeof req.body?.authorName === 'string')
      updates.authorName = sanitizeString(req.body.authorName, 120);
    if (typeof req.body?.sourceLabel === 'string')
      updates.sourceLabel = sanitizeString(req.body.sourceLabel, 120);
    if (typeof req.body?.quote === 'string') updates.quote = sanitizeString(req.body.quote, 600);
    if (typeof req.body?.isVisible === 'boolean') updates.isVisible = req.body.isVisible;

    const [updated] = await db
      .update(testimonials)
      .set(updates)
      .where(eq(testimonials.id, id))
      .returning();
    res.json({ testimonial: updated });
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({ error: 'Failed to update testimonial.' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID.' });
    await db.delete(testimonials).where(eq(testimonials.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    res.status(500).json({ error: 'Failed to delete testimonial.' });
  }
});

// Contact Messages Management
app.get('/api/admin/messages', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    res.json({ messages: rows });
  } catch (error) {
    console.error('Admin messages error:', error);
    res.status(500).json({ error: 'Failed to load messages.' });
  }
});

app.patch('/api/admin/messages/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid message ID.' });

    const updates: Record<string, unknown> = {};
    if (typeof req.body?.isRead === 'boolean') updates.isRead = req.body.isRead;
    if (req.body?.adminReply !== undefined)
      updates.adminReply = sanitizeString(req.body.adminReply, 1000) || null;

    const [updated] = await db
      .update(contactMessages)
      .set(updates)
      .where(eq(contactMessages.id, id))
      .returning();

    res.json({ message: updated });
  } catch (error) {
    console.error('Update message error:', error);
    res.status(500).json({ error: 'Failed to update message.' });
  }
});

app.delete('/api/admin/messages/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid message ID.' });
    await db.delete(contactMessages).where(eq(contactMessages.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message.' });
  }
});

// Settings, Hours, Admins
app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [settingsRows, hoursRows, adminRows] = await Promise.all([
      db.select().from(restaurantSettings),
      db.select().from(businessHours).orderBy(asc(businessHours.sortOrder)),
      db.select().from(admins).orderBy(asc(admins.id)),
    ]);
    const settings: Record<string, string> = {};
    for (const r of settingsRows) settings[r.key] = r.value;
    res.json({ settings, hours: hoursRows, admins: adminRows });
  } catch (error) {
    console.error('Admin settings error:', error);
    res.status(500).json({ error: 'Failed to load settings.' });
  }
});

app.put('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const incoming = req.body?.settings;
    if (!incoming || typeof incoming !== 'object') {
      return res.status(400).json({ error: 'Settings object is required.' });
    }
    for (const [key, value] of Object.entries(incoming)) {
      if (typeof value === 'string') {
        await db
          .insert(restaurantSettings)
          .values({ key: sanitizeString(key, 80), value: value.slice(0, 8000), updatedAt: new Date() })
          .onConflictDoUpdate({
            target: restaurantSettings.key,
            set: { value: value.slice(0, 8000), updatedAt: new Date() },
          });
      }
    }
    res.json({ success: true });
  } catch (error) {
    console.error('Save settings error:', error);
    res.status(500).json({ error: 'Failed to update website content.' });
  }
});

app.patch('/api/admin/hours/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid hours ID.' });

    const updates: Record<string, unknown> = {};
    if (typeof req.body?.dayLabel === 'string')
      updates.dayLabel = sanitizeString(req.body.dayLabel, 100);
    if (typeof req.body?.cafeHours === 'string')
      updates.cafeHours = sanitizeString(req.body.cafeHours, 100);
    if (typeof req.body?.thakaliHours === 'string')
      updates.thakaliHours = sanitizeString(req.body.thakaliHours, 100);
    if (typeof req.body?.isOpen === 'boolean') updates.isOpen = req.body.isOpen;
    if (req.body?.note !== undefined) updates.note = sanitizeString(req.body.note, 250) || null;

    const [updated] = await db
      .update(businessHours)
      .set(updates)
      .where(eq(businessHours.id, id))
      .returning();
    res.json({ hour: updated });
  } catch (error) {
    console.error('Update hours error:', error);
    res.status(500).json({ error: 'Failed to update business hours.' });
  }
});

app.post('/api/admin/admins', requireAuth, requireAdmin, async (req, res) => {
  try {
    const email = sanitizeString(req.body?.email, 160).toLowerCase();
    const name = sanitizeString(req.body?.name, 120) || 'Team Admin';
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid Google email address is required.' });
    }
    const [created] = await db
      .insert(admins)
      .values({ email, name, role: 'admin' })
      .onConflictDoNothing()
      .returning();
    res.status(201).json({ admin: created });
  } catch (error) {
    console.error('Add admin error:', error);
    res.status(500).json({ error: 'Failed to add administrator.' });
  }
});

app.delete('/api/admin/admins/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parseIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid admin ID.' });
    const [target] = await db.select().from(admins).where(eq(admins.id, id));
    if (target?.email === DEFAULT_OWNER_EMAIL) {
      return res.status(400).json({ error: 'Primary owner account cannot be removed.' });
    }
    await db.delete(admins).where(eq(admins.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete admin error:', error);
    res.status(500).json({ error: 'Failed to remove administrator.' });
  }
});

export default app;
