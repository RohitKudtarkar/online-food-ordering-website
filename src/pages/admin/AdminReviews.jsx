import { useMemo, useState } from 'react';
import {
  MessageSquareQuote,
  Star,
  Trash2,
  Search,
  Utensils,
  Calendar,
  AlertTriangle,
  X,
  RotateCcw,
  Award,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import CouponFormModal from '../../components/admin/CouponFormModal';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function StarRatingRow({ rating = 5 }) {
  const numericRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return (
    <div
      aria-label={`${numericRating} out of 5 stars`}
      className="inline-flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const filled = starIndex <= numericRating;
        return (
          <Star
            key={starIndex}
            className={`w-3.5 h-3.5 ${
              filled
                ? 'fill-amber-400 text-amber-400'
                : 'text-[#D6C5B3] dark:text-[#574D45]'
            }`}
          />
        );
      })}
    </div>
  );
}

export default function AdminReviews() {
  const { reviews, deleteReview } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [reviewToDelete, setReviewToDelete] = useState(null);

  const list = Array.isArray(reviews) ? reviews : [];

  const stats = useMemo(() => {
    const total = list.length;
    if (total === 0) {
      return { total: 0, avgRating: '0.0', fiveStarCount: 0 };
    }
    const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    const fiveStarCount = list.filter((r) => Math.round(Number(r.rating) || 0) === 5).length;
    return {
      total,
      avgRating: (sum / total).toFixed(1),
      fiveStarCount,
    };
  }, [list]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return list.filter((rev) => {
      const ratingVal = Number(rev.rating) || 0;
      const matchesRating =
        ratingFilter === 'All' ||
        (ratingFilter === 'low' ? ratingVal <= 2 : Math.round(ratingVal) === Number(ratingFilter));

      if (!matchesRating) return false;
      if (!q) return true;

      const authorMatch = String(rev.authorName || rev.customerName || rev.userName || '')
        .toLowerCase()
        .includes(q);
      const dishMatch = String(rev.dishName || '').toLowerCase().includes(q);
      const commentMatch = String(rev.comment || rev.text || '').toLowerCase().includes(q);
      return authorMatch || dishMatch || commentMatch;
    });
  }, [list, searchQuery, ratingFilter]);

  const handleConfirmDelete = () => {
    if (!reviewToDelete) return;
    deleteReview?.(reviewToDelete.id);
    setReviewToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
          <MessageSquareQuote className="w-3.5 h-3.5" />
          Feedback & Ratings
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
          Customer Review Moderation
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
          Inspect ratings submitted by customers and manage featured storefront reviews.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="group food-card px-5 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Total Reviews
            </p>
            <p className="text-2xl font-extrabold text-brand-charcoal dark:text-white mt-1">
              {stats.total}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center transition-all duration-200 group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/30">
            <MessageSquareQuote className="w-5 h-5" />
          </span>
        </div>

        <div className="group food-card px-5 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-amber-500/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Average Rating
            </p>
            <p className="text-2xl font-extrabold text-brand-charcoal dark:text-white mt-1">
              {stats.avgRating} <span className="text-sm font-bold text-amber-500">/ 5.0</span>
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center transition-all duration-200 group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/30">
            <Star className="w-5 h-5" />
          </span>
        </div>

        <div className="group food-card px-5 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-emerald-500/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-xs font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              5-Star Highlights
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
              {stats.fiveStarCount}
            </p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center transition-all duration-200 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-emerald-500/30">
            <Award className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Search & Rating Filter Bar */}
      <div className="food-card p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
        <div className="relative flex-1 max-w-md group/search">
          <Search className="w-4 h-4 text-[#8A7C72] group-hover/search:text-brand-orange group-focus-within/search:text-brand-orange absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer, dish, or review text..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-brand-cream/70 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder text-brand-charcoal dark:text-white placeholder-[#9A8C81] hover:border-brand-orange/60 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all duration-200"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {[
            { id: 'All', label: 'All Ratings' },
            { id: '5', label: '5 ★' },
            { id: '4', label: '4 ★' },
            { id: '3', label: '3 ★' },
            { id: 'low', label: '≤ 2 ★' },
          ].map((tab) => {
            const active = ratingFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRatingFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-md'
                    : 'bg-brand-cream/70 dark:bg-brand-darkBg text-[#6E6259] dark:text-[#B8ADA3] hover:bg-brand-peach/65 dark:hover:bg-brand-darkBorder hover:text-brand-charcoal dark:hover:text-white hover:-translate-y-0.5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No matching reviews found
          </p>
          <p className="text-xs sm:text-sm text-[#7B6E65] dark:text-[#A99E94] max-w-md mx-auto">
            Try clearing your search filter or viewing all star ratings.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setRatingFilter('All');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const author =
              review.authorName || review.customerName || review.userName || 'Verified Buyer';
            const commentText = review.comment || review.text || '';

            return (
              <div
                key={review.id}
                className="group food-card p-5 sm:p-6 flex items-start justify-between gap-4 border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/45 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(28,24,21,0.08)] transition-all duration-200"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span className="w-10 h-10 rounded-2xl bg-brand-peach/75 dark:bg-brand-darkBg text-brand-orange font-extrabold text-xs flex items-center justify-center shrink-0 border border-[#E6D2BE] dark:border-brand-darkBorder group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange transition-all duration-200 mt-0.5">
                    {getInitials(author)}
                  </span>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-sm sm:text-base text-brand-charcoal dark:text-white">
                        {author}
                      </h2>
                      {review.dishName && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brand-orange/12 text-brand-orange">
                          <Utensils className="w-3 h-3" />
                          <span>{review.dishName}</span>
                        </span>
                      )}
                      <StarRatingRow rating={review.rating} />
                    </div>

                    {commentText && (
                      <p className="text-xs sm:text-sm text-[#5C5149] dark:text-[#D5C9BE] leading-relaxed">
                        {commentText}
                      </p>
                    )}

                    {review.date && (
                      <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8A7C72] dark:text-[#A99E94] tabular-nums pt-0.5">
                        <Calendar className="w-3 h-3 text-brand-orange/75" />
                        <span>{review.date}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Delete Button with Hover, Lift & Shadow */}
                <button
                  type="button"
                  onClick={() => setReviewToDelete(review)}
                  aria-label={`Delete review by ${author}`}
                  className="w-9 h-9 rounded-xl flex items-center justify-center bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shadow-2xs hover:bg-red-600 hover:text-white hover:border-red-600 hover:-translate-y-0.5 hover:shadow-md hover:shadow-red-500/30 active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Popup Modal */}
      {reviewToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-review-modal-title"
          onClick={() => setReviewToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-brand-darkCard border border-[#EBD8C5] dark:border-brand-darkBorder p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="delete-review-modal-title"
                    className="text-lg font-extrabold text-brand-charcoal dark:text-white"
                  >
                    Delete Customer Review?
                  </h2>
                  <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                    This review will be permanently removed from moderation.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReviewToDelete(null)}
                aria-label="Close delete confirmation"
                className="p-1.5 rounded-lg text-[#7B6E65] dark:text-[#A99E94] hover:bg-brand-cream dark:hover:bg-brand-darkBorder transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-brand-charcoal dark:text-white">
                  {reviewToDelete.authorName ||
                    reviewToDelete.customerName ||
                    reviewToDelete.userName ||
                    'Verified Buyer'}
                </p>
                <StarRatingRow rating={reviewToDelete.rating} />
              </div>
              {reviewToDelete.dishName && (
                <p className="text-xs font-semibold text-brand-orange">
                  {reviewToDelete.dishName}
                </p>
              )}
              {(reviewToDelete.comment || reviewToDelete.text) && (
                <p className="text-xs text-[#6E6259] dark:text-[#B8ADA3] line-clamp-2">
                  “{reviewToDelete.comment || reviewToDelete.text}”
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1E2D2] dark:border-brand-darkBorder">
              <button
                type="button"
                onClick={() => setReviewToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-brand-charcoal dark:text-[#E8DFD5] bg-brand-peach/50 dark:bg-brand-darkBg border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-peach dark:hover:bg-brand-darkBorder hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/35 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}