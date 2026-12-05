import { Link } from 'react-router-dom';
import {
  Sparkles,
  Utensils,
  Leaf,
  Clock,
  ShieldCheck,
  Award,
  ChefHat,
  ArrowRight,
  Flame,
  HeartHandshake,
} from 'lucide-react';

// People-free kitchen counter ingredients photo tailored for the About page
const ABOUT_BG_IMAGE =
  'https://images.unsplash.com/photo-1766596663327-b932edfe968b?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

const CORE_PILLARS = [
  {
    icon: Leaf,
    badge: 'Farm-First Sourcing',
    title: 'Peak-Harvest Ingredients',
    description:
      'Every partner kitchen sources heirloom produce, pasture-raised proteins, and cold-pressed oils daily from regional growers.',
  },
  {
    icon: Flame,
    badge: 'Crafted to Order',
    title: 'Zero Batch Pre-Cooking',
    description:
      'Your burger is smashed, dough stretched, and dressing whisked only after you customize your spice level, portion, and toppings.',
  },
  {
    icon: Clock,
    badge: 'Insulated Transit',
    title: '20–35 Min Express Dispatch',
    description:
      'Thermal-sealed packaging keeps wood-fired crusts crisp and cold burrata chilled from kitchen pass to your doorstep.',
  },
];

const MILESTONES = [
  { value: '12+', label: 'Partner Kitchens' },
  { value: '4.9 / 5', label: 'Verified Dish Rating' },
  { value: '28 min', label: 'Average Delivery Time' },
  { value: '100%', label: 'Customizable Orders' },
];

const CULINARY_STANDARDS = [
  {
    icon: ChefHat,
    title: 'Chef-Led Menu Curation',
    detail:
      'Every dish on our platform is tested for travel durability, balanced seasoning, and authentic preparation.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Allergen & Diet Tags',
    detail:
      'Instant filtering for vegetarian, spice-forward, and custom portion builds with clear ingredient breakdowns.',
  },
  {
    icon: HeartHandshake,
    title: 'Fair Kitchen Partnerships',
    detail:
      'Designed to empower independent neighborhood kitchens with direct digital storefronts and live order tracking.',
  },
];

export default function AboutPage() {
  return (
    <div className="relative min-h-screen w-full">
      <style>{`
        @keyframes aboutRiseUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-about-rise {
          animation: aboutRiseUp 0.68s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .about-white-panel {
          background-color: #FFFFFF;
        }
        .dark .about-white-panel {
          background-color: #1F1A17;
        }
      `}</style>

      {/* Clear Full-Viewport People-Free Kitchen Ingredients Background Image */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <img
          src={ABOUT_BG_IMAGE}
          alt="Fresh tomatoes, eggs, cabbage, herbs, and kitchen prep counter with no people"
          className="w-full h-full object-cover object-center"
        />
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(23, 18, 15, 0.76) 0%, rgba(23, 18, 15, 0.68) 45%, rgba(23, 18, 15, 0.88) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-10">
        {/* Hero Header */}
        <div className="animate-about-rise space-y-3 max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-amber-300/50 text-amber-200 text-xs font-semibold shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/35 transition-all duration-300 cursor-default select-none">
            <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
            <span>Our Story • Artisanal Food Collective</span>
          </span>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] text-white tracking-tight leading-[1.12] drop-shadow-xs">
            Built for People Who Care How Their Food Is Made
          </h1>

          <p className="text-sm sm:text-base text-stone-200/90 leading-relaxed">
            We partner with independent neighborhood kitchens and chef-driven concepts to bring
            restaurant-caliber meals straight to your table—crafted to order with full control over
            portions, spice levels, and fresh toppings.
          </p>
        </div>

        {/* Metrics Strip (Solid White Cards) */}
        <div
          style={{ animationDelay: '80ms' }}
          className="animate-about-rise grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          {MILESTONES.map((stat) => (
            <div
              key={stat.label}
              className="about-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-5 sm:p-6 shadow-[0_14px_34px_rgba(0,0,0,0.22)] hover:border-brand-orange/65 hover:-translate-y-1.5 hover:shadow-[0_22px_42px_rgba(0,0,0,0.32)] transition-all duration-300"
            >
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-brand-orange tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-bold text-brand-charcoal dark:text-stone-200 mt-1">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Three Core Pillars */}
        <div
          style={{ animationDelay: '150ms' }}
          className="animate-about-rise grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {CORE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="about-white-panel group relative rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 sm:p-7 shadow-[0_16px_38px_rgba(0,0,0,0.24)] hover:border-brand-orange/65 hover:-translate-y-2 hover:shadow-[0_24px_46px_rgba(0,0,0,0.34)] transition-all duration-300 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/20 text-brand-orange flex items-center justify-center shadow-xs group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-brand-orange/30 transition-all duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[11px] font-bold text-brand-orange bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/20 shadow-[0_2px_6px_rgba(232,106,23,0.1)] group-hover:-translate-y-0.5 group-hover:bg-[#FFECD8] dark:group-hover:bg-brand-orange/25 group-hover:border-brand-orange/45 group-hover:shadow-[0_8px_18px_rgba(232,106,23,0.2)] hover:!-translate-y-1 hover:!bg-brand-orange hover:!text-white hover:!border-brand-orange hover:!shadow-[0_10px_22px_rgba(232,106,23,0.32)] transition-all duration-300 cursor-default">
                      {pillar.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display font-extrabold text-lg sm:text-xl text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors duration-200">
                      {pillar.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed mt-2">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Culinary Standards & CTA Card */}
        <div
          style={{ animationDelay: '220ms' }}
          className="animate-about-rise about-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 sm:p-8 lg:p-10 shadow-[0_20px_48px_rgba(0,0,0,0.28)]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[#EFE0D0] dark:border-brand-darkBorder">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/25 shadow-[0_2px_8px_rgba(232,106,23,0.12)] hover:-translate-y-0.5 hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:shadow-[0_10px_22px_rgba(232,106,23,0.3)] transition-all duration-300 cursor-default">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Our Quality Promise</span>
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-charcoal dark:text-white tracking-tight">
                Standards Behind Every Order
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/menu"
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 transition-all duration-300"
              >
                <Utensils className="w-4 h-4" />
                <span>Explore Full Menu</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                to="/restaurants"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-brand-charcoal dark:text-white bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange hover:text-brand-orange hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
              >
                <span>View Restaurants</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            {CULINARY_STANDARDS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg border border-[#EFE0D0] dark:border-brand-darkBorder p-5 sm:p-6 shadow-[0_6px_18px_rgba(28,24,21,0.05)] hover:border-brand-orange/65 hover:-translate-y-1.5 hover:shadow-[0_18px_36px_rgba(28,24,21,0.14)] transition-all duration-300 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0 shadow-xs group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-brand-orange/30 transition-all duration-300">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-extrabold text-sm sm:text-base text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors duration-200">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}