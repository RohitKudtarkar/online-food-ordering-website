import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  Store,
  X,
  ChevronDown,
  Check,
  Utensils,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import RestaurantCard from '../../components/common/RestaurantCard';

const RESTAURANTS_BG_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=85';

const SORT_OPTIONS = [
  { id: 'featured', label: 'Sort: Featured' },
  { id: 'rating', label: 'Sort: Highest Rated' },
  { id: 'fee-asc', label: 'Delivery Fee: Low to High' },
  { id: 'reviews', label: 'Most Reviewed' },
];

export default function RestaurantsPage() {
  const { restaurants } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSelected = searchParams.get('selected') || '';
  const [selectedId, setSelectedId] = useState(initialSelected);
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all'); // 'all' | '$' | '$$' | '$$$'
  const [sortBy, setSortBy] = useState('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    const paramSelected = searchParams.get('selected') || '';
    setSelectedId(paramSelected);
  }, [searchParams]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePriceChange = (tier) => {
    setPriceFilter(tier);
  };

  const handleClearSelected = () => {
    setSelectedId('');
    searchParams.delete('selected');
    setSearchParams(searchParams);
  };

  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((rest) => {
        const matchesSelected = !selectedId || String(rest.id) === String(selectedId);
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          rest.name?.toLowerCase().includes(q) ||
          rest.cuisine?.toLowerCase().includes(q) ||
          rest.location?.toLowerCase().includes(q);
        const matchesPrice =
          priceFilter === 'all' || rest.priceTier === priceFilter;
        return matchesSelected && matchesSearch && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        if (sortBy === 'fee-asc') return (a.deliveryFee ?? 0) - (b.deliveryFee ?? 0);
        if (sortBy === 'reviews') return (b.reviewCount || 0) - (a.reviewCount || 0);
        return 0;
      });
  }, [restaurants, selectedId, searchQuery, priceFilter, sortBy]);

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Sort: Featured';

  return (
    <div className="relative min-h-screen w-full">
      <style>{`
        @keyframes restRiseUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes dropdownPop {
          0% {
            opacity: 0;
            transform: translateY(-6px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-rest-rise {
          animation: restRiseUp 0.68s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .animate-dropdown-pop {
          animation: dropdownPop 0.18s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .rest-white-panel {
          background-color: #FFFFFF;
        }
        .dark .rest-white-panel {
          background-color: #1F1A17;
        }
      `}</style>

      {/* Clear Full-Viewport Restaurant Dining Background Image */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <img
          src={RESTAURANTS_BG_IMAGE}
          alt="Warm restaurant dining room with tables and ambient lighting"
          className="w-full h-full object-cover object-center"
        />
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(23, 18, 15, 0.74) 0%, rgba(23, 18, 15, 0.66) 45%, rgba(23, 18, 15, 0.86) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Page Header */}
        <div className="animate-rest-rise mb-8 space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-amber-300/50 text-amber-200 text-xs font-semibold shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/35 transition-all duration-300 cursor-default select-none">
            <Store className="w-3.5 h-3.5 text-brand-orange" />
            <span>Partner Kitchens • Curated Dining</span>
          </span>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-0.5">
            <div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] text-white tracking-tight leading-[1.12] drop-shadow-xs">
                Explore Partner Restaurants
              </h1>
              <p className="text-sm sm:text-base text-stone-200/90 mt-1.5 max-w-2xl leading-relaxed">
                Browse featured kitchens by cuisine, neighborhood, price tier, or delivery speed.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white bg-black/40 hover:bg-black/55 backdrop-blur-md border border-white/25 hover:border-brand-orange/60 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 transition-all duration-300 cursor-default tabular-nums">
              <Utensils className="w-3.5 h-3.5 text-brand-orange" />
              <span>{filteredRestaurants.length} restaurants</span>
            </span>
          </div>
        </div>

        {/* Strong Solid White Search & Filter Panel */}
        <div
          style={{ animationDelay: '80ms' }}
          className="animate-rest-rise rest-white-panel relative z-20 rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder shadow-[0_20px_48px_rgba(0,0,0,0.28)] p-4 sm:p-5 mb-8 space-y-3.5"
        >
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 group transition-all duration-300 hover:-translate-y-0.5">
              <Search className="w-4 h-4 text-[#8B7D73] group-hover:text-brand-orange transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search restaurants, cuisine styles, or neighborhoods..."
                className="w-full pl-11 pr-10 py-2.5 rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#E5D3C1] dark:border-brand-darkBorder text-sm text-brand-charcoal dark:text-white placeholder-[#8B7D73] shadow-xs hover:border-brand-orange/65 hover:shadow-md focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 focus:shadow-lg transition-all duration-300"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#8B7D73] hover:text-brand-charcoal dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Price Tier Pills & Custom Sort Dropdown */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'All Tiers' },
                { id: '$', label: '$' },
                { id: '$$', label: '$$' },
                { id: '$$$', label: '$$$' },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => handlePriceChange(tier.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${
                    priceFilter === tier.id
                      ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-brand-orange/30 hover:shadow-lg hover:shadow-brand-orange/40'
                      : 'bg-[#FFFDF9] dark:bg-brand-darkBg text-brand-charcoal dark:text-stone-200 border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:text-brand-orange hover:shadow-md'
                  }`}
                >
                  {tier.label}
                </button>
              ))}

              {/* Custom Sleek Sort Dropdown */}
              <div ref={sortRef} className="relative">
                <button
                  type="button"
                  onClick={() => setSortOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-[#FFFDF9] dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-orange" />
                  <span>{currentSortLabel}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#7D7067] transition-transform duration-200 ${
                      sortOpen ? 'rotate-180 text-brand-orange' : ''
                    }`}
                  />
                </button>

                {sortOpen && (
                  <div
                    role="listbox"
                    className="rest-white-panel animate-dropdown-pop absolute right-0 mt-2 w-56 rounded-2xl border border-[#EAD7C4] dark:border-brand-darkBorder shadow-[0_18px_40px_rgba(28,24,21,0.18)] p-1.5 z-40"
                  >
                    {SORT_OPTIONS.map((option) => {
                      const isSelected = sortBy === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSortBy(option.id);
                            setSortOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                            isSelected
                              ? 'bg-brand-orange text-white shadow-xs'
                              : 'text-brand-charcoal dark:text-stone-200 hover:bg-[#FFF3E6] dark:hover:bg-white/10 hover:text-brand-orange'
                          }`}
                        >
                          <span>{option.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {selectedId && (
            <div className="pt-1 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FFF3E6] text-brand-orange border border-brand-orange/25">
                Showing selected restaurant
              </span>
              <button
                type="button"
                onClick={handleClearSelected}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold text-[#6E6259] hover:text-brand-orange hover:bg-[#FFF3E6] transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Show all restaurants</span>
              </button>
            </div>
          )}
        </div>

        {/* Restaurants Grid */}
        {filteredRestaurants.length === 0 ? (
          <div className="rest-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-12 text-center shadow-xl">
            <p className="font-display font-bold text-lg text-brand-charcoal dark:text-white">
              No partner restaurants match your filters
            </p>
            <p className="text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-1">
              Try clearing your search or resetting the price tier filter.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClearSelected();
                setSearchQuery('');
                setPriceFilter('all');
              }}
              className="mt-4 px-5 py-2.5 rounded-full text-xs font-bold bg-brand-orange text-white hover:bg-brand-orangeHover shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((rest, idx) => (
              <div
                key={rest.id}
                style={{ animationDelay: `${110 + (idx % 6) * 65}ms` }}
                className="animate-rest-rise h-full"
              >
                <RestaurantCard restaurant={rest} index={idx} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}