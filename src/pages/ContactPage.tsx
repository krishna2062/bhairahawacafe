import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BuddhaChowkMap } from '../components/BuddhaChowkMap';
import { Reveal } from '../components/Reveal';
import { publicPost } from '../lib/api';
import { BootstrapData } from '../types';

interface ContactPageProps {
  data: BootstrapData;
}

export function ContactPage({ data }: ContactPageProps) {
  const { settings, hours } = data;
  const address =
    settings.address || 'Buddha Chowk, Bhairahawa, Rupandehi, Lumbini Province, Nepal';
  const landline = settings.landline || '+977-71-588555';
  const whatsapp = settings.mobile_whatsapp || '+977-9715188555';
  const email = settings.email || 'info@bhwcafe.com';
  const lat = Number.parseFloat(settings.latitude || '27.5174544') || 27.5174544;
  const lng = Number.parseFloat(settings.longitude || '83.4538741') || 83.4538741;
  const whatsappDigits = whatsapp.replace(/\D/g, '');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await publicPost('/api/public/contact', {
        name,
        phone,
        email: guestEmail,
        subject,
        message,
      });
      setSent(true);
      setName('');
      setPhone('');
      setGuestEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#F6F0E7] min-h-screen">
      <section className="bg-[#201B17] text-[#F6F0E7] py-14 md:py-18 border-b border-[#C9A66B]/20">
        <Reveal immediate className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
            Location &amp; Contact · Siddharthanagar
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white mt-2">
            Visit Bhairahawa Cafe &amp; Thakali
          </h1>
          <p className="text-sm sm:text-base text-[#F6F0E7]/75 mt-3 max-w-2xl">
            {address} · Minutes from Bhairahawa city landmarks and the gateway to Lumbini.
          </p>
        </Reveal>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <Reveal className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-[#201B17]/12 p-6 space-y-2">
            <MapPin className="w-5 h-5 text-[#B96B3D]" />
            <h2 className="font-serif text-xl font-semibold text-[#201B17]">Address</h2>
            <p className="text-sm text-[#3B332C] leading-relaxed">{address}</p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#B96B3D] pt-1 hover:underline"
            >
              Get Directions <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-white border border-[#201B17]/12 p-6 space-y-2">
            <Phone className="w-5 h-5 text-[#B96B3D]" />
            <h2 className="font-serif text-xl font-semibold text-[#201B17]">Landline</h2>
            <p className="text-sm font-mono text-[#3B332C]">{landline}</p>
            <a
              href={`tel:${landline.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#B96B3D] pt-1 hover:underline"
            >
              Tap to Call
            </a>
          </div>

          <div className="bg-white border border-[#201B17]/12 p-6 space-y-2">
            <MessageCircle className="w-5 h-5 text-[#B96B3D]" />
            <h2 className="font-serif text-xl font-semibold text-[#201B17]">Mobile &amp; WhatsApp</h2>
            <p className="text-sm font-mono text-[#3B332C]">{whatsapp}</p>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#B96B3D] pt-1 hover:underline"
            >
              Message on WhatsApp <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-white border border-[#201B17]/12 p-6 space-y-2">
            <Clock className="w-5 h-5 text-[#B96B3D]" />
            <h2 className="font-serif text-xl font-semibold text-[#201B17]">Opening Hours</h2>
            <p className="text-sm text-[#3B332C]">
              Cafe: {hours[0]?.cafeHours || '07:00 AM – 12:00 AM'}
            </p>
            <p className="text-xs text-[#3B332C]/80">
              Thakali Kitchen: {hours[0]?.thakaliHours || '11:00 AM – 10:00 PM'}
            </p>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1.5 text-xs text-[#B96B3D] font-medium pt-1 hover:underline"
            >
              <Mail className="w-3.5 h-3.5" /> {email}
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
                Buddha Chowk Location Map
              </h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#201B17] text-white text-xs font-medium hover:bg-[#B96B3D] transition-colors inline-flex items-center gap-1.5"
              >
                Get Directions <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <BuddhaChowkMap lat={lat} lng={lng} address={address} phone={landline} />
          </div>

          <div className="lg:col-span-6 bg-white border border-[#201B17]/15 p-6 sm:p-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
              Send Us a Message
            </h2>
            <p className="text-sm text-[#3B332C] mt-1 mb-6">
              Questions about private group dining, event catering, or feedback? Write directly to
              our management team.
            </p>

            {sent ? (
              <div className="p-6 bg-[#F6F0E7] border border-[#201B17]/15 space-y-3">
                <p className="font-serif text-xl font-semibold text-[#201B17]">
                  Message Delivered
                </p>
                <p className="text-sm text-[#3B332C]">
                  Thank you for reaching out to Bhairahawa Cafe &amp; Thakali Restaurant. Our team
                  will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="px-4 py-2 bg-[#201B17] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3.5 bg-red-50 border border-red-300 text-red-800 text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-1.5">
                      Subject *
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Group Dining / Celebration">Group Dining / Celebration</option>
                      <option value="Feedback">Guest Feedback</option>
                      <option value="Lumbini Tour Group Booking">Lumbini Tour Group Booking</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold text-[#201B17] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our team assist you?"
                    className="w-full px-3.5 py-2.5 bg-[#F6F0E7]/50 border border-[#201B17]/20 text-sm focus:outline-none focus:border-[#B96B3D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3.5 bg-[#B96B3D] hover:bg-[#9A552D] disabled:opacity-60 text-white text-sm font-medium tracking-wide transition-colors cursor-pointer"
                >
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
