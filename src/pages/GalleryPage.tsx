import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { publicGet } from '../lib/api';
import { GalleryImage } from '../types';

const CATEGORIES = [
  'All',
  'Food & Specialties',
  'Thakali Khana',
  'Cafe & Coffee',
  'Restaurant Interior',
  'Restaurant Ambience',
  'Events & Celebrations',
];

export function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    publicGet<{ images: GalleryImage[] }>('/api/public/gallery')
      .then((res) => {
        if (active) setImages(res.images);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return images;
    return images.filter((img) => img.category === activeCategory);
  }, [images, activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filtered.length]);

  const activePhoto = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="bg-[#F6F0E7] min-h-screen">
      <section className="bg-[#201B17] text-[#F6F0E7] py-14 md:py-18 border-b border-[#C9A66B]/20">
        <Reveal immediate className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
            Visual Collection · Bhairahawa Cafe &amp; Thakali
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white mt-2">
            Food, Coffee &amp; Dining Ambience
          </h1>
          <p className="text-sm sm:text-base text-[#F6F0E7]/75 mt-3 max-w-2xl">
            Explore our signature Thakali platters, handcrafted momos, espresso pours, and warm
            gathering spaces at Buddha Chowk.
          </p>
        </Reveal>
      </section>

      <section className="border-b border-[#201B17]/12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIndex(null);
              }}
              className={`py-4 text-xs uppercase tracking-[0.16em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'border-[#B96B3D] text-[#B96B3D] font-semibold'
                  : 'border-transparent text-[#3B332C] hover:text-[#201B17]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="py-16 text-center text-sm text-[#3B332C]">Loading gallery...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 bg-white border border-[#201B17]/12 text-center text-sm text-[#3B332C]">
            No photographs found in this category yet.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {filtered.map((img, idx) => (
              <Reveal key={img.id} delay={(idx % 3) * 0.06} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="block w-full text-left bg-white border border-[#201B17]/12 overflow-hidden group cursor-pointer"
                >
                  <div className="overflow-hidden bg-[#201B17]">
                    <img
                      src={img.imageUrl}
                      alt={img.title}
                      className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#B96B3D] font-semibold">
                      {img.category}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#201B17] mt-1">
                      {img.title}
                    </h3>
                    {img.caption && (
                      <p className="text-xs text-[#3B332C] mt-1.5 leading-relaxed">{img.caption}</p>
                    )}
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#201B17]/95 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 p-2 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-7 h-7" />
          </button>

          {filtered.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)
              }
              aria-label="Previous image"
              className="absolute left-4 sm:left-8 p-2.5 bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="max-w-4xl w-full space-y-4">
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.title}
              className="w-full max-h-[75vh] object-contain mx-auto"
              referrerPolicy="no-referrer"
            />
            <div className="text-center text-white space-y-1">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A66B]">
                {activePhoto.category}
              </p>
              <h3 className="font-serif text-2xl">{activePhoto.title}</h3>
              {activePhoto.caption && (
                <p className="text-sm text-white/75 max-w-2xl mx-auto">{activePhoto.caption}</p>
              )}
            </div>
          </div>

          {filtered.length > 1 && (
            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
              aria-label="Next image"
              className="absolute right-4 sm:right-8 p-2.5 bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
