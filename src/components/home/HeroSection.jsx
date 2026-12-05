import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star, Clock, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../utils/formatters';

const HERO_IMAGES = [
  {
    url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=85',
    alt: 'Gourmet feast table spread',
  },
  {
    url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1920&q=85',
    alt: 'Warm grilled dishes and savory plates on a dining table',
  },
  {
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1920&q=85',
    alt: 'Artisanal wood-fired pizza with fresh toppings',
  },
];

export default function HeroSection() {
  const { currency } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full min-h-[560px] lg:min-h-[620px] flex items-center overflow-hidden bg-[#17120F] bg-gradient-to-br from-[#241913] via-[#1A1411] to-[#120E0C]">
      <style>{`
        @keyframes heroHeadingReveal {
          0% {
            opacity: 0;
            transform: translateY(18px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-hero-heading {
          animation: heroHeadingReveal 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Cycling Full-Width Background Images */}
      {HERO_IMAGES.map((image, idx) => (
        <img
          key={image.url}
          src={image.url}
          alt={image.alt}
          className={`absolute inset-0 w-full h-full object-cover object-center scale-105 brightness-110 transition-opacity duration-1000 ease-in-out ${
            idx === activeIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}

      {/* Balanced Dark Gradient Overlay for Crisp Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#17120F]/85 via-[#17120F]/65 to-[#17120F]/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#17120F]/55 via-transparent to-transparent" />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pb-24">
        <div className="max-w-2xl space-y-6">
          {/* Top Badge with Hover Lift & Shadow */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/20 hover:border-amber-300/45 text-amber-200 text-xs sm:text-sm font-semibold shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 transition-all duration-300 cursor-default select-none">
            <Sparkles className="w-4 h-4 text-brand-orange transition-transform duration-300 group-hover:scale-110" />
            <span>Curated Artisanal Kitchens • Interactive Demo</span>
          </div>

          {/* Animated Headline */}
          <h1 className="animate-hero-heading font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] tracking-tight text-white leading-[1.12] drop-shadow-xs">
            Gourmet Meals, Crafted to Order & Delivered Fresh.
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-stone-100/95 leading-relaxed max-w-xl">
            Customize every dish down to portion size, spice level, and toppings. Apply promo codes,
            earn demo reward points, and track your meal from kitchen to doorstep.
          </p>

          {/* Primary & Secondary CTAs with Hover Lift & Shadow */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              to="/menu"
              className="group btn-primary px-6 py-3.5 text-sm sm:text-base shadow-lg hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-orange/35 transition-all duration-300"
            >
              <span>Explore Full Menu</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/restaurants"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 hover:border-white/45 shadow-md hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40 transition-all duration-300"
            >
              Browse Restaurants
            </Link>
          </div>

          {/* Glassmorphic Trust & Metrics Strip (Original alignment, no extra width on mobile) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
            <div className="group w-fit sm:w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/25 hover:bg-black/35 backdrop-blur-md border border-white/20 hover:border-brand-orange/50 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-black/45 transition-all duration-300 cursor-default">
              <div className="w-9 h-9 rounded-xl bg-brand-orange/25 group-hover:bg-brand-orange/35 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <Star className="w-4 h-4 fill-brand-orange" />
              </div>
              <div>
                <p className="text-sm font-bold text-white tabular-nums">4.9/5</p>
                <p className="text-xs text-stone-200">1,200+ Dish Reviews</p>
              </div>
            </div>

            <div className="group w-fit sm:w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/25 hover:bg-black/35 backdrop-blur-md border border-white/20 hover:border-brand-orange/50 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-black/45 transition-all duration-300 cursor-default">
              <div className="w-9 h-9 rounded-xl bg-brand-orange/25 group-hover:bg-brand-orange/35 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-white tabular-nums">20–35m</p>
                <p className="text-xs text-stone-200">Avg. Prep & Delivery</p>
              </div>
            </div>

            <div className="group w-fit sm:w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/25 hover:bg-black/35 backdrop-blur-md border border-white/20 hover:border-brand-orange/50 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-black/45 transition-all duration-300 cursor-default">
              <div className="w-9 h-9 rounded-xl bg-brand-orange/25 group-hover:bg-brand-orange/35 text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-white tabular-nums">
                  Free {formatPrice(30, currency)}+
                </p>
                <p className="text-xs text-stone-200">Demo Delivery Perk</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Slide Indicator Dots */}
      <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2 bg-black/35 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
        {HERO_IMAGES.map((image, idx) => (
          <button
            key={image.url}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show hero photo ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? 'w-6 bg-brand-orange'
                : 'w-2 bg-white/45 hover:bg-brand-orange/70'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
