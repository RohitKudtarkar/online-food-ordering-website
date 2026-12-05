import { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

const DEFAULT_PROMOS = [
  {
    code: 'WELCOME20',
    label: '20% Off',
    minOrder: 20,
  },
  {
    code: 'FEAST5',
    label: '$5.00 Off',
    minOrder: 15,
  },
  {
    code: 'WEEKEND15',
    label: '15% Off',
    minOrder: 25,
  },
];

export default function PromoBanners({ promos = DEFAULT_PROMOS }) {
  const { currency } = useTheme();
  const { addToast } = useToast();
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    addToast(`Promo code ${code} copied to clipboard`, 'success');
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <section className="pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5">
        {promos.map((promo, idx) => {
          const isFeatured = idx === 0;
          const isCopied = copiedCode === promo.code;

          return (
            <div
              key={promo.code}
              style={{ animationDelay: `${140 + idx * 80}ms` }}
              className={`animate-rise-up group relative overflow-hidden rounded-3xl p-5 lg:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-all duration-300 hover:-translate-y-2 ${
                isFeatured
                  ? 'bg-gradient-to-br from-brand-orange via-[#EA6E19] to-[#D45B0B] text-white shadow-[0_12px_28px_rgba(232,106,23,0.28)] hover:shadow-[0_22px_44px_rgba(232,106,23,0.45)]'
                  : 'bg-white/95 dark:bg-brand-darkCard text-brand-charcoal dark:text-white border border-[#EFE0D0] dark:border-brand-darkBorder shadow-[0_6px_22px_rgba(28,24,21,0.06)] hover:border-brand-orange/60 hover:shadow-[0_20px_38px_rgba(28,24,21,0.16)] dark:hover:shadow-[0_20px_38px_rgba(0,0,0,0.48)]'
              }`}
            >
              {/* Soft Decorative Highlight Orb */}
              <div
                className={`pointer-events-none absolute -right-8 -top-8 w-28 h-28 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125 ${
                  isFeatured ? 'bg-white/20' : 'bg-brand-orange/10'
                }`}
              />

              <div className="relative z-10 min-w-0 space-y-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-sm ${
                    isFeatured
                      ? 'text-amber-100 bg-white/15 group-hover:bg-white/25'
                      : 'text-brand-orange bg-[#FFF3E6] dark:bg-white/5 group-hover:bg-brand-orange/15'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 group-hover:rotate-12" />
                  <span>Special Offer</span>
                </span>

                <p className="font-display font-extrabold text-2xl lg:text-[26px] tracking-tight transition-all duration-300 group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_4px_12px_rgba(0,0,0,0.2)] tabular-nums whitespace-nowrap">
                  {promo.label}
                </p>

                <p
                  className={`inline-block text-xs sm:text-sm font-medium rounded-lg px-2 py-0.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-xs tabular-nums whitespace-nowrap ${
                    isFeatured
                      ? 'text-white/95 bg-black/10 group-hover:bg-black/15'
                      : 'text-[#74675E] dark:text-[#B8ADA3] bg-[#FAF2E8]/70 dark:bg-white/5 group-hover:text-brand-charcoal dark:group-hover:text-white'
                  }`}
                >
                  Min. order {formatPrice(promo.minOrder, currency)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(promo.code)}
                className={`relative z-10 w-fit inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold tracking-wider uppercase transition-all duration-300 shrink-0 cursor-pointer hover:-translate-y-1 hover:scale-105 active:scale-95 ${
                  isFeatured
                    ? 'bg-white text-brand-orange shadow-md hover:shadow-xl hover:shadow-black/25'
                    : 'bg-[#FFF3E6] dark:bg-brand-darkBg text-brand-charcoal dark:text-white border border-[#E9D5C1] dark:border-brand-darkBorder shadow-xs hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:shadow-lg hover:shadow-brand-orange/30'
                }`}
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600 group-hover:text-white" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 hover:scale-110" />
                    <span>{promo.code}</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}