import { Calendar, Clock, MessageCircle, Minus, Plus, Search, Users } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { publicGet, publicPost } from '../lib/api';

interface ReservationPageProps {
  whatsapp?: string;
  landline?: string;
}

interface SubmittedReservation {
  bookingRef: string;
  customerName: string;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  diningPreference: string;
  status: string;
}

const TIME_SLOTS = [
  '08:00',
  '09:30',
  '11:00',
  '12:30',
  '13:30',
  '15:00',
  '16:30',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
];

const DINING_ZONES = [
  'Main Dining Hall',
  'Thakali Family Area',
  'Coffee & Bakery Lounge',
  'Astra Bar Courtyard',
];

export function ReservationPage({
  whatsapp = '+977-9715188555',
  landline = '+977-71-588555',
}: ReservationPageProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reservationDate, setReservationDate] = useState(today);
  const [reservationTime, setReservationTime] = useState('19:00');
  const [guestCount, setGuestCount] = useState(4);
  const [diningPreference, setDiningPreference] = useState('Main Dining Hall');
  const [specialRequests, setSpecialRequests] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedReservation | null>(null);

  const [lookupRef, setLookupRef] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<SubmittedReservation | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (reservationDate < today) {
      setError('Please select today or an upcoming date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await publicPost<{ reservation: SubmittedReservation }>(
        '/api/public/reservations',
        {
          customerName,
          phone,
          email,
          reservationDate,
          reservationTime,
          guestCount,
          diningPreference,
          specialRequests,
        }
      );
      setSubmitted(res.reservation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit reservation request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    if (!lookupRef.trim()) return;
    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const res = await publicGet<{ reservation: SubmittedReservation }>(
        `/api/public/reservations/${encodeURIComponent(lookupRef.trim())}`
      );
      setLookupResult(res.reservation);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Reservation not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  const whatsappDigits = whatsapp.replace(/\D/g, '');
  const buildWhatsappHref = (booking: SubmittedReservation) => {
    const msg = encodeURIComponent(
      `Namaste Bhairahawa Cafe & Thakali! I requested a table reservation (Ref: ${booking.bookingRef}) for ${booking.guestCount} guests on ${booking.reservationDate} at ${booking.reservationTime} (${booking.diningPreference}). Name: ${booking.customerName}. Please confirm availability.`
    );
    return `https://wa.me/${whatsappDigits}?text=${msg}`;
  };

  const statusLabel = (s: string) => {
    if (s === 'accepted') return 'Confirmed by Restaurant';
    if (s === 'rejected') return 'Declined / Full';
    if (s === 'completed') return 'Completed';
    if (s === 'cancelled') return 'Cancelled';
    return 'Pending Restaurant Acceptance';
  };

  return (
    <div className="bg-[#F6F0E7] min-h-screen">
      <section className="bg-[#201B17] text-[#F6F0E7] py-14 md:py-18 border-b border-[#C9A66B]/20">
        <Reveal immediate className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
            Table Reservations · Buddha Chowk, Bhairahawa
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white mt-2">
            Request a Table
          </h1>
          <p className="text-sm sm:text-base text-[#F6F0E7]/75 mt-3 max-w-2xl">
            Submit your dining details below. Every reservation receives a tracking reference and
            remains pending until our hospitality desk confirms your table.
          </p>
        </Reveal>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <Reveal className="lg:col-span-7">
          {submitted ? (
            <div className="bg-white border border-[#201B17]/15 p-8 sm:p-10 space-y-6">
              <div className="border-b border-[#201B17]/12 pb-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#B96B3D] font-semibold">
                  Request Received · Awaiting Confirmation
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#201B17] mt-2">
                  Thank You, {submitted.customerName}
                </h2>
                <p className="text-sm text-[#3B332C] mt-2">
                  Your booking request has been logged. Please note: your table is{' '}
                  <strong>not yet confirmed</strong> until our team reviews and accepts it.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F6F0E7] p-5 border border-[#201B17]/10 text-sm">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#3B332C]/70">
                    Booking Reference
                  </p>
                  <p className="font-mono font-semibold text-base text-[#201B17] mt-0.5">
                    {submitted.bookingRef}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#3B332C]/70">
                    Current Status
                  </p>
                  <p className="font-semibold text-[#B96B3D] mt-0.5">
                    Pending Confirmation
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#3B332C]/70">
                    Date &amp; Time
                  </p>
                  <p className="font-medium text-[#201B17] mt-0.5 tabular-nums">
                    {submitted.reservationDate} at {submitted.reservationTime}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#3B332C]/70">
                    Party &amp; Area
                  </p>
                  <p className="font-medium text-[#201B17] mt-0.5">
                    {submitted.guestCount} Guests · {submitted.diningPreference}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href={buildWhatsappHref(submitted)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#201B17] hover:bg-[#B96B3D] text-white text-sm font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Reference via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    setCustomerName('');
                    setPhone('');
                    setEmail('');
                    setSpecialRequests('');
                  }}
                  className="px-6 py-3.5 border border-[#201B17]/20 text-sm font-medium text-[#201B17] hover:border-[#201B17] cursor-pointer"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#201B17]/15 p-6 sm:p-10 space-y-6"
            >
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
                Booking Details
              </h2>

              {error && (
                <div className="p-4 bg-red-50 border border-red-300 text-red-900 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Thakali"
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+977-98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" /> Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={reservationDate}
                    onChange={(e) => setReservationDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    <Clock className="w-3.5 h-3.5 inline mr-1" /> Time *
                  </label>
                  <select
                    value={reservationTime}
                    onChange={(e) => setReservationTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    <Users className="w-3.5 h-3.5 inline mr-1" /> Guests *
                  </label>
                  <div className="flex items-center border border-[#201B17]/20 bg-[#F6F0E7]/50">
                    <button
                      type="button"
                      onClick={() => setGuestCount((g) => Math.max(1, g - 1))}
                      aria-label="Decrease guest count"
                      className="px-3 py-2.5 hover:bg-[#201B17]/10 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                      {guestCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuestCount((g) => Math.min(40, g + 1))}
                      aria-label="Increase guest count"
                      className="px-3 py-2.5 hover:bg-[#201B17]/10 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                    Seating Preference
                  </label>
                  <select
                    value={diningPreference}
                    onChange={(e) => setDiningPreference(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  >
                    {DINING_ZONES.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-2">
                  Special Requests (Dietary notes, birthday cake, quiet table...)
                </label>
                <textarea
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Let us know how we can prepare for your visit..."
                  className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#B96B3D] hover:bg-[#9A552D] disabled:opacity-60 text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Request...' : 'Submit Reservation Request'}
              </button>
            </form>
          )}
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#201B17]/15 p-6 sm:p-8 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#201B17]">
              Check Booking Status
            </h3>
            <p className="text-sm text-[#3B332C]">
              Already submitted a request? Enter your booking reference code (e.g.{' '}
              <span className="font-mono text-xs">BHW-261207-A1B2</span>) to check confirmation
              status.
            </p>
            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                type="text"
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                placeholder="Enter Booking Ref"
                className="flex-1 px-3.5 py-2.5 bg-[#F6F0E7]/60 border border-[#201B17]/20 text-sm font-mono uppercase focus:outline-none focus:border-[#B96B3D]"
              />
              <button
                type="submit"
                disabled={lookupLoading}
                className="px-4 py-2.5 bg-[#201B17] text-white text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" /> Check
              </button>
            </form>

            {lookupError && <p className="text-xs text-red-700">{lookupError}</p>}

            {lookupResult && (
              <div className="p-4 bg-[#F6F0E7] border border-[#201B17]/12 text-sm space-y-1.5">
                <p className="font-mono text-xs text-[#3B332C]">{lookupResult.bookingRef}</p>
                <p className="font-semibold text-[#201B17]">
                  Status:{' '}
                  <span
                    className={
                      lookupResult.status === 'accepted'
                        ? 'text-emerald-800'
                        : lookupResult.status === 'rejected'
                        ? 'text-red-800'
                        : 'text-[#B96B3D]'
                    }
                  >
                    {statusLabel(lookupResult.status)}
                  </span>
                </p>
                <p className="text-xs text-[#3B332C] tabular-nums">
                  {lookupResult.reservationDate} · {lookupResult.reservationTime} ·{' '}
                  {lookupResult.guestCount} Guests ({lookupResult.diningPreference})
                </p>
              </div>
            )}
          </div>

          <div className="bg-[#201B17] text-[#F6F0E7] p-6 sm:p-8 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-white">
              Same-Day &amp; Large Group Dining
            </h3>
            <p className="text-sm text-[#F6F0E7]/75 leading-relaxed">
              For groups of 12+ guests, birthday celebrations, or urgent same-day tables, please
              reach our Buddha Chowk desk directly.
            </p>
            <div className="space-y-2 text-sm pt-2">
              <p>
                Landline:{' '}
                <a href={`tel:${landline.replace(/\s+/g, '')}`} className="text-[#C9A66B] underline">
                  {landline}
                </a>
              </p>
              <p>
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C9A66B] underline"
                >
                  {whatsapp}
                </a>
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
