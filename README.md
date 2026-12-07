# Bhairahawa Cafe & Thakali Restaurant

Official web application and hospitality management platform for **Bhairahawa Cafe & Thakali Restaurant** (`https://www.bhwcafe.com/`), located at Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal.

## Features

- **Public Website**:
  - **Home (`/`)**: Auto-playing 6-scene culinary hero reel with synchronized English / Nepali animated headline & intro, signature kitchen highlights, dual Thakali & Cafe experiences, popular dishes with transparent NPR pricing, brand story, gallery preview, and reservation CTAs.
  - **About (`/about`)**: Brand narrative and visual timeline from Jan 15, 2023 through the May 2026 Thakali expansion.
  - **Services (`/services`)**: Dedicated hospitality offerings (Thakali Family Dining, Specialty Coffee & Bakery, Astra Bar Courtyard, Celebrations, Lumbini Group Dining, and Takeaway Parcels) managed live from the Admin Portal.
  - **Menu (`/menu`)**: Interactive digital menu (15 categories, verified NPR prices inclusive of 13% VAT, search, dietary & type filters).
  - **Gallery (`/gallery`)**: Filterable masonry photo gallery with lightbox.
  - **Reservation (`/reservation`)**: Table & group booking request form with booking reference tracking and WhatsApp coordination.
  - **Contact (`/contact`)**: Contact inquiry form, business hours, and interactive Google Map for Buddha Chowk.
- **Admin Management Dashboard (`/admin`)**: Left-sidebar management console secured with Firebase Google Sign-In and PostgreSQL `admins` authorization. Supports Menu, Services, Reservations, Gallery, Website Copy, Contact Inbox, Opening Hours, and Admin access control.

## Database Tables (`src/db/schema.ts`)

- `users`, `admins`
- `menu_categories`, `menu_items`
- `restaurant_services`
- `reservations`
- `gallery_images`, `testimonials`
- `contact_messages`, `restaurant_settings`, `business_hours`

## Local Development

1. Configure environment variables based on `.env.example`.
2. Push schema to PostgreSQL:
   ```bash
   npm run db:push
   ```
3. Run development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Verify TypeScript & production bundle:
   ```bash
   npm run lint && npm run build
   ```

## Deploying to GitHub & Vercel

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Bhairahawa Cafe & Thakali website"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. **Import into Vercel**:
   - Framework Preset: **Vite** (configured via `vercel.json`, with `/api/index.ts` handling all `/api/*` serverless routes and SPA fallback to `index.html`).
   - Add Environment Variables in **Vercel Project Settings → Environment Variables**:
     - `DATABASE_URL` (PostgreSQL connection string from Neon, Supabase, or Cloud SQL)
     - `VITE_GOOGLE_MAPS_API_KEY` (Google Maps JS API key)
     - `APP_URL` (your deployed Vercel URL, e.g. `https://bhwcafe.vercel.app`)
3. **Push PostgreSQL Schema Once** (against your production `DATABASE_URL`):
   ```bash
   DATABASE_URL="your_production_postgres_url" npm run db:push
   ```
   Initial menu, services, hours, gallery, settings, and owner admin (`krishnabhandari0818@gmail.com`) seed automatically on the first `/api/public/bootstrap` call.
4. **Authorize Vercel Domain in Firebase Auth**:
   - In **Firebase Console → Authentication → Settings → Authorized domains**, add your `*.vercel.app` (and custom domain) so Google Sign-In works on `/admin`.

## Verified Business Information

- **Address**: Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal
- **Landline**: `+977-71-588555`
- **Mobile / WhatsApp**: `+977-9715188555`
- **Email**: `info@bhwcafe.com`
