import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Reveal } from '../components/Reveal';
import { publicGet } from '../lib/api';
import { MenuCategory, MenuItem } from '../types';

export function MenuPage() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'food' | 'beverage' | 'dessert'>('all');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    publicGet<{ categories: MenuCategory[]; items: MenuItem[] }>('/api/public/menu')
      .then((res) => {
        if (!active) return;
        setCategories(res.categories);
        setItems(res.items);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load menu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategoryId !== 'all' && item.categoryId !== selectedCategoryId) return false;
      if (typeFilter !== 'all' && item.itemType !== typeFilter) return false;
      if (dietaryFilter !== 'all' && item.dietary !== dietaryFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.nepaliName || ''} ${item.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedCategoryId, typeFilter, dietaryFilter, searchQuery]);

  const groupedCategories = useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        items: filteredItems.filter((item) => item.categoryId === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, filteredItems]);

  return (
    <div className="bg-[#F6F0E7] min-h-screen">
      <section className="bg-[#201B17] text-[#F6F0E7] border-b border-[#C9A66B]/20 py-14 md:py-18">
        <Reveal immediate className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C9A66B]">
            Digital Menu · Bhairahawa Cafe &amp; Thakali
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mt-3">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
                Kitchen, Thakali &amp; Cafe Menu
              </h1>
              <p className="text-sm sm:text-base text-[#F6F0E7]/75 mt-3 max-w-2xl">
                Every dish name and NPR price below reflects our verified dining menu (inclusive of
                13% VAT). Coffee bar and Cream Bell ice cream flavours are served daily from our
                in-cafe counter.
              </p>
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#C9A66B] shrink-0">
              {items.length} Curated Items · {categories.length} Categories
            </div>
          </div>
        </Reveal>
      </section>

      {/* Filter & Search Bar */}
      <section className="sticky top-[6.25rem] md:top-[7.25rem] z-30 bg-[#F6F0E7]/95 backdrop-blur-md border-b border-[#201B17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#3B332C]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Thakali, Mo:Mo, Pizza, Curry, Coffee..."
                aria-label="Search menu items"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#201B17]/15 text-sm text-[#201B17] placeholder:text-[#3B332C]/50 focus:outline-none focus:border-[#B96B3D]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#3B332C]/75 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
              </span>
              {(['all', 'food', 'beverage', 'dessert'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 uppercase tracking-wider font-medium border transition-colors cursor-pointer ${
                    typeFilter === t
                      ? 'bg-[#201B17] text-[#F6F0E7] border-[#201B17]'
                      : 'bg-white text-[#201B17] border-[#201B17]/15 hover:border-[#201B17]'
                  }`}
                >
                  {t === 'all' ? 'All Types' : t}
                </button>
              ))}
              <span className="text-[#201B17]/25 px-1">|</span>
              {(['all', 'veg', 'non-veg'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDietaryFilter(d)}
                  className={`px-3 py-1.5 uppercase tracking-wider font-medium border transition-colors cursor-pointer ${
                    dietaryFilter === d
                      ? 'bg-[#B96B3D] text-white border-[#B96B3D]'
                      : 'bg-white text-[#201B17] border-[#201B17]/15 hover:border-[#B96B3D]'
                  }`}
                >
                  {d === 'all' ? 'All Dietary' : d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pt-1 border-t border-[#201B17]/8">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`py-2 text-xs uppercase tracking-[0.14em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                selectedCategoryId === 'all'
                  ? 'border-[#B96B3D] text-[#B96B3D] font-semibold'
                  : 'border-transparent text-[#3B332C] hover:text-[#201B17]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`py-2 text-xs uppercase tracking-[0.14em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  selectedCategoryId === cat.id
                    ? 'border-[#B96B3D] text-[#B96B3D] font-semibold'
                    : 'border-transparent text-[#3B332C] hover:text-[#201B17]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading && (
          <div className="py-20 text-center text-sm text-[#3B332C]">
            Loading menu items from kitchen...
          </div>
        )}

        {error && (
          <div className="p-6 bg-white border border-red-300 text-red-800 text-sm">{error}</div>
        )}

        {!loading && !error && groupedCategories.length === 0 && (
          <div className="p-12 bg-white border border-[#201B17]/12 text-center space-y-3">
            <p className="font-serif text-2xl text-[#201B17]">No dishes match your filter</p>
            <p className="text-sm text-[#3B332C]">
              Try clearing your search or switching back to all menu categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId('all');
                setTypeFilter('all');
                setDietaryFilter('all');
                setSearchQuery('');
              }}
              className="mt-2 px-5 py-2.5 bg-[#201B17] text-white text-xs uppercase tracking-wider cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        <div className="space-y-16">
          {groupedCategories.map(({ category, items: catItems }) => (
            <div key={category.id} className="space-y-6">
              <Reveal className="border-b border-[#201B17]/15 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#201B17]">
                      {category.name}
                    </h2>
                    {category.nepaliName && (
                      <span className="text-base text-[#B96B3D] font-medium">
                        {category.nepaliName}
                      </span>
                    )}
                  </div>
                  {category.description && (
                    <p className="text-sm text-[#3B332C] mt-1.5 max-w-3xl">
                      {category.description}
                    </p>
                  )}
                </div>
                <span className="text-xs font-mono text-[#3B332C]/70 uppercase tracking-wider shrink-0">
                  {catItems.length} {catItems.length === 1 ? 'Item' : 'Items'}
                </span>
              </Reveal>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {catItems.map((item, idx) => (
                  <Reveal
                    key={item.id}
                    delay={(idx % 3) * 0.05}
                    className={`bg-white border border-[#201B17]/12 flex flex-col overflow-hidden ${
                      !item.isAvailable ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="relative aspect-[16/10] bg-[#201B17] overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                      {!item.isAvailable && (
                        <div className="absolute inset-0 bg-[#201B17]/65 flex items-center justify-center">
                          <span className="px-3 py-1 bg-[#201B17] text-[#F6F0E7] text-xs uppercase tracking-widest border border-[#C9A66B]/40">
                            Currently Unavailable
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#201B17]">
                            {item.name}
                          </h3>
                          <span className="font-mono text-sm font-semibold text-[#B96B3D] shrink-0 tabular-nums">
                            {item.priceDisplay}
                          </span>
                        </div>

                        {item.nepaliName && (
                          <p className="text-xs text-[#3B332C]/75 mt-1">{item.nepaliName}</p>
                        )}

                        {item.description && (
                          <p className="text-sm text-[#3B332C] mt-2.5 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#201B17]/10 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#3B332C]/80">
                        <div className="flex items-center gap-2">
                          {item.dietary === 'veg' && (
                            <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
                              <span className="w-2.5 h-2.5 border border-emerald-700 inline-flex items-center justify-center">
                                <span className="w-1.5 h-1.5 bg-emerald-700" />
                              </span>
                              Veg
                            </span>
                          )}
                          {item.dietary === 'non-veg' && (
                            <span className="inline-flex items-center gap-1.5 text-red-800 font-medium">
                              <span className="w-2.5 h-2.5 border border-red-700 inline-flex items-center justify-center">
                                <span className="w-1.5 h-1.5 bg-red-700" />
                              </span>
                              Non-Veg
                            </span>
                          )}
                          {item.dietary === 'egg' && (
                            <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
                              Egg
                            </span>
                          )}
                          {item.dietary === 'unspecified' && <span>Kitchen Choice</span>}
                        </div>

                        <div className="flex items-center gap-2">
                          {item.isFeatured && (
                            <span className="text-[#B96B3D] font-semibold">Popular</span>
                          )}
                          {item.isFeatured && <span className="text-[#201B17]/30">·</span>}
                          <span>{item.isAvailable ? 'Available' : 'Sold Out'}</span>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
