import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  Tag,
  Database,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';

const FAQ_BACKGROUND_IMAGE = {
  url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=85',
  alt: 'Gourmet dining spread background',
};

const FAQS = [
  {
    q: 'Are payments and live order updates real or simulated?',
    a: 'All checkout steps, payment selections, order status transitions, and loyalty points are simulated locally in your browser using LocalStorage for interactive portfolio demonstration.',
    tag: 'Demo Simulation',
    icon: Sparkles,
  },
  {
    q: 'How can I test the Admin Dashboard features?',
    a: 'Click "Sign In" and choose "Demo Admin" (or switch to the Admin workspace from your account menu) to open /admin. From there, you can inspect interactive revenue analytics charts, add, edit, or delete menu items, advance order statuses, create promo coupons, and review workspace activity—all stored locally for portfolio demonstration.',
    tag: 'Admin Workspace',
    icon: ShieldCheck,
  },
  {
    q: 'How do promo codes and loyalty rewards work?',
    a: 'Try codes like WELCOME20, FEAST5, or WEEKEND15 inside the Cart Drawer. You also earn demo loyalty points on orders and can toggle a $5 reward discount when you have at least 200 points.',
    tag: 'Offers & Points',
    icon: Tag,
  },
  {
    q: 'Does the site persist my cart, wishlist, and theme changes?',
    a: 'Yes! Your theme (Light/Dark), currency (USD/INR), cart items, wishlist, recently viewed dishes, orders, and coupons are saved automatically in LocalStorage.',
    tag: 'Local Storage',
    icon: Database,
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(-1);

  return (
    <section className="relative -mt-20 min-h-screen w-full overflow-x-hidden bg-[#17120F] bg-gradient-to-br from-[#241913] via-[#1A1411] to-[#120E0C]">
      <style>{`
        @keyframes faqHeaderEnter {
          0% {
            opacity: 0;
            transform: translateY(16px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-faq-header {
          animation: faqHeaderEnter 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Full-Bleed Background Image */}
      <img
        src={FAQ_BACKGROUND_IMAGE.url}
        alt={FAQ_BACKGROUND_IMAGE.alt}
        className="absolute inset-0 w-full h-full object-cover object-center scale-105 brightness-105 opacity-45 pointer-events-none select-none"
      />

      {/* Balanced Dark Espresso Gradient Overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#17120F]/85 via-[#17120F]/72 to-[#17120F]/92 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#17120F]/75 via-transparent to-[#17120F]/65 pointer-events-none"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-16 sm:pb-20 space-y-8">
        {/* Hero Header */}
        <div className="animate-faq-header space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-amber-300/50 text-amber-200 text-xs font-bold uppercase tracking-[0.14em] shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/35 transition-all duration-300 cursor-default select-none">
            <HelpCircle className="w-3.5 h-3.5 text-brand-orange" />
            <span>Help Center & Demo Guide</span>
          </span>

          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white tracking-tight leading-[1.12] drop-shadow-xs">
            Frequently Asked Questions
          </h1>

          <p className="text-sm sm:text-base text-stone-200/95 leading-relaxed">
            Everything you need to know about exploring the buyer storefront, testing simulated
            checkout flows, and managing the interactive admin workspace.
          </p>
        </div>

        {/* Interactive FAQ Accordion Cards */}
        <div className="space-y-4">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const Icon = item.icon;

            return (
              <div
                key={item.q}
                className={`group relative rounded-3xl bg-white/95 dark:bg-brand-darkCard/95 backdrop-blur-md border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? 'border-brand-orange/80 shadow-[0_22px_48px_rgba(0,0,0,0.48)] -translate-y-1'
                    : 'border-[#EAD7C4] dark:border-brand-darkBorder shadow-[0_10px_28px_rgba(0,0,0,0.3)] hover:border-brand-orange/75 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_rgba(0,0,0,0.5)]'
                }`}
              >
                {/* Top Shimmer Accent Line */}
                <div
                  className={`pointer-events-none absolute inset-x-8 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-brand-orange to-transparent transition-opacity duration-300 ${
                    isOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-300 ${
                        isOpen
                          ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-brand-orange/30 scale-105'
                          : 'bg-[#FFF3E6] dark:bg-brand-orange/15 text-brand-orange border-brand-orange/20 group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange group-hover:scale-105 group-hover:shadow-md group-hover:shadow-brand-orange/25'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-orange">
                        {item.tag}
                      </span>
                      <h2 className="font-display font-extrabold text-sm sm:text-base text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors duration-200 leading-snug">
                        {item.q}
                      </h2>
                    </div>
                  </div>

                  <span
                    className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isOpen
                        ? 'bg-brand-orange/15 border-brand-orange/45 text-brand-orange shadow-xs'
                        : 'bg-[#FAF2E8] dark:bg-brand-darkBg border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white group-hover:border-brand-orange/60 group-hover:text-brand-orange group-hover:shadow-sm'
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-0">
                    <div className="pt-3.5 pl-0 sm:pl-[54px] border-t border-[#F1E2D2] dark:border-brand-darkBorder/80 text-xs sm:text-sm text-[#5F534A] dark:text-[#C4B9AF] leading-relaxed">
                      {item.a}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Card with Full Hover, Lift & Shadow */}
        <div className="group relative rounded-3xl bg-white/95 dark:bg-brand-darkCard/95 backdrop-blur-md border border-[#EAD7C4] dark:border-brand-darkBorder hover:border-brand-orange/75 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)] hover:-translate-y-2 hover:shadow-[0_26px_54px_rgba(0,0,0,0.55)] transition-all duration-300 overflow-hidden">
          {/* Top Shimmer Line on Hover */}
          <div className="pointer-events-none absolute inset-x-8 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="space-y-1 transition-transform duration-300 group-hover:-translate-y-0.5">
            <p className="font-display font-extrabold text-base sm:text-lg text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors duration-200">
              Ready to try the interactive ordering experience?
            </p>
            <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3]">
              Browse dishes, test promo codes in the cart, or reach out via our demo support form.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/menu"
              className="group/btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/45 active:scale-95 transition-all duration-200"
            >
              <span>Explore Menu</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold text-brand-charcoal dark:text-white bg-[#FAF2E8] dark:bg-brand-darkBg hover:bg-brand-peach/50 dark:hover:bg-brand-darkBorder border border-[#E8D5C2] dark:border-brand-darkBorder hover:border-brand-orange/60 hover:text-brand-orange shadow-2xs hover:-translate-y-0.5 hover:shadow-md active:scale-95 transition-all duration-200"
            >
              <MessageSquare className="w-3.5 h-3.5 text-brand-orange" />
              <span>Contact</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}