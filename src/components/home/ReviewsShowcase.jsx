import { Star, Quote, Heart } from 'lucide-react';

const DEFAULT_REVIEWS = [
  {
    id: 'rev-1',
    author: 'Abc Abc',
    dish: 'Truffle Wagyu Smash Burger',
    date: '2026-11-28',
    rating: 5,
    comment:
      'Crispy lacy edges on the smash patty and the truffle aioli tastes genuinely rich without overpowering the beef.',
  },
  {
    id: 'rev-2',
    author: 'Aaa Aaa',
    dish: 'Burrata & Roasted Fig Pizza',
    date: '2026-11-25',
    rating: 5,
    comment:
      'Arrived piping hot with the burrata still cold and creamy in the center. Easily my favorite weekend order.',
  },
  {
    id: 'rev-3',
    author: 'Def Def',
    dish: 'Citrus Salmon & Avocado Poke',
    date: '2026-11-22',
    rating: 5,
    comment:
      'Super fresh salmon cubes and generous avocado portions. The yuzu sesame dressing ties everything together.',
  },
];

export default function ReviewsShowcase({ reviews = DEFAULT_REVIEWS }) {
  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      <style>{`
        @keyframes reviewSlideLTR {
          0% {
            opacity: 0;
            transform: translateX(-28px) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: translateX(0) translateY(0);
          }
        }
        .animate-review-ltr {
          animation: reviewSlideLTR 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Section Header */}
      <div className="animate-review-ltr flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] text-brand-orange bg-white/95 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-sm hover:-translate-y-0.5 hover:border-brand-orange/60 hover:shadow-lg hover:shadow-brand-orange/20 transition-all duration-300 cursor-default select-none">
            <Heart className="w-3 h-3 text-brand-orange fill-brand-orange/20" />
            <span>Customer Love</span>
          </span>

          <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] text-brand-charcoal dark:text-white tracking-tight rounded-2xl px-1.5 py-0.5 transition-all duration-300 hover:-translate-y-0.5 hover:drop-shadow-[0_8px_18px_rgba(232,106,23,0.2)] cursor-default">
            Verified Dish Ratings &amp; Reviews
          </h2>
        </div>

        {/* Overall Rating Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 dark:bg-brand-darkCard border border-[#EAD7C4] dark:border-brand-darkBorder shadow-sm hover:-translate-y-0.5 hover:border-brand-orange/60 hover:shadow-lg hover:shadow-brand-orange/20 transition-all duration-300 cursor-default tabular-nums">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-brand-charcoal dark:text-white">
            4.9 / 5.0
          </span>
          <span className="text-xs font-medium text-[#7D7067] dark:text-[#A99E94]">
            (1,200+ reviews)
          </span>
        </div>
      </div>

      {/* 3-Column Review Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.slice(0, 3).map((review, index) => (
          <article
            key={review.id}
            style={{ animationDelay: `${120 + index * 95}ms` }}
            className="animate-review-ltr group relative h-full flex flex-col justify-between rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EFE0D0] dark:border-brand-darkBorder p-6 shadow-[0_10px_26px_rgba(28,24,21,0.07)] hover:border-brand-orange/65 hover:-translate-y-2 hover:shadow-[0_24px_46px_rgba(28,24,21,0.18)] dark:hover:shadow-[0_24px_46px_rgba(0,0,0,0.55)] transition-all duration-300"
          >
            {/* Top Shimmer Accent Line on Hover */}
            <div className="pointer-events-none absolute inset-x-8 top-0 h-0.5 z-20 rounded-full bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <div>
              {/* Top Row: Star Rating Pill & Quote Icon Badge */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF7ED] dark:bg-white/5 border border-[#F2DEC8] dark:border-white/10 shadow-2xs group-hover:-translate-y-0.5 group-hover:border-brand-orange/40 group-hover:shadow-md transition-all duration-200">
                  {Array.from({ length: review.rating || 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400 transition-transform duration-200 group-hover:scale-110"
                    />
                  ))}
                </div>

                <div className="w-9 h-9 rounded-2xl bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/15 text-brand-orange/80 group-hover:text-white group-hover:bg-brand-orange group-hover:border-brand-orange flex items-center justify-center shadow-2xs group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-brand-orange/25 transition-all duration-300">
                  <Quote className="w-4 h-4" />
                </div>
              </div>

              {/* Customer Quote Text */}
              <p className="text-sm sm:text-[15px] text-brand-charcoal/90 dark:text-[#E8DFD5] leading-relaxed rounded-2xl p-1 -mx-1 group-hover:-translate-y-0.5 group-hover:text-brand-charcoal dark:group-hover:text-white transition-all duration-200">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>

            {/* Footer: Reviewer Name, Dish Pill & Date Pill */}
            <div className="mt-6 pt-4 border-t border-[#F3E7DA] dark:border-brand-darkBorder/70 flex items-end justify-between gap-3">
              <div className="min-w-0 space-y-1 rounded-xl px-1.5 py-0.5 -mx-1.5 group-hover:-translate-y-0.5 transition-transform duration-200">
                <p className="font-display font-extrabold text-sm text-brand-charcoal dark:text-white truncate group-hover:text-brand-orange transition-colors duration-200">
                  {review.author}
                </p>
                <span className="inline-block max-w-full truncate px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-brand-orange bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/15 shadow-2xs group-hover:border-brand-orange/40 group-hover:shadow-xs transition-all duration-200">
                  on {review.dish}
                </span>
              </div>

              <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#7D7067] dark:text-[#A99E94] bg-[#FAF2E8] dark:bg-white/5 border border-[#EFE0D0]/80 dark:border-white/10 shrink-0 tabular-nums shadow-2xs group-hover:-translate-y-0.5 group-hover:border-[#EAD7C4] group-hover:shadow-xs transition-all duration-200">
                {review.date}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}