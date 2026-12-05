import { useMemo, useState } from 'react';
import {
  Plus,
  Tag,
  Pencil,
  Pause,
  Play,
  Trash2,
  Calendar,
  ShoppingBag,
  Sparkles,
  AlertTriangle,
  X,
  TicketPercent,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useTheme } from '../../context/ThemeContext';
import { formatPrice } from '../../utils/formatters';
import CouponFormModal from '../../components/admin/CouponFormModal';

function checkIsCouponActive(coupon) {
  if (!coupon) return true;
  if (typeof coupon.active === 'boolean') return coupon.active;
  if (typeof coupon.isActive === 'boolean') return coupon.isActive;
  if (typeof coupon.paused === 'boolean') return !coupon.paused;
  return true;
}

export default function AdminCoupons() {
  const { coupons, addCoupon, updateCoupon, toggleCouponActive, deleteCoupon } = useStore();
  const { currency } = useTheme();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [couponToDelete, setCouponToDelete] = useState(null);

  const stats = useMemo(() => {
    const list = Array.isArray(coupons) ? coupons : [];
    const activeCount = list.filter((c) => checkIsCouponActive(c)).length;
    const pausedCount = list.length - activeCount;
    return {
      total: list.length,
      active: activeCount,
      paused: pausedCount,
    };
  }, [coupons]);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setModalOpen(true);
  };

  const openEditModal = (coupon) => {
    setEditingCoupon(coupon);
    setModalOpen(true);
  };

  const handleSaveCoupon = (couponData) => {
    if (editingCoupon) {
      updateCoupon?.(editingCoupon.id, couponData);
    } else {
      addCoupon?.({
        ...couponData,
        active: true,
      });
    }
  };

  const handleConfirmDelete = () => {
    if (!couponToDelete) return;
    deleteCoupon?.(couponToDelete.id);
    setCouponToDelete(null);
  };

  const formatDiscountLabel = (coupon) => {
    if (coupon.discountType === 'flat') {
      return `${formatPrice(coupon.value, currency)} Flat Off`;
    }
    return `${coupon.value}% Off`;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            <TicketPercent className="w-3.5 h-3.5" />
            Promotions & Discounts
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
            Promo Codes & Coupons
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6259] dark:text-[#B8ADA3] mt-0.5">
            Create, edit, pause, or delete discount codes available in the Cart Drawer.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="w-fit inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/40 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Coupon</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4 tabular-nums">
        <div className="group food-card px-4 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-[11px] font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Total Codes
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-brand-charcoal dark:text-white mt-0.5">
              {stats.total}
            </p>
          </div>
          <span className="w-10 h-10 rounded-2xl bg-brand-peach/75 dark:bg-brand-orange/15 text-brand-orange flex items-center justify-center transition-all duration-200 group-hover:bg-brand-orange group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-orange/30">
            <Sparkles className="w-4 h-4" />
          </span>
        </div>

        <div className="group food-card px-4 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-emerald-500/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-[11px] font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Active
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
              {stats.active}
            </p>
          </div>
          <span className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center transition-all duration-200 group-hover:bg-emerald-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-emerald-500/30">
            <Play className="w-4 h-4" />
          </span>
        </div>

        <div className="group food-card px-4 py-4 flex items-center justify-between border border-[#EFE0D0] dark:border-brand-darkBorder hover:border-amber-500/45 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
          <div>
            <p className="text-[11px] font-semibold text-[#7B6E65] dark:text-[#A99E94]">
              Paused
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-amber-700 dark:text-amber-300 mt-0.5">
              {stats.paused}
            </p>
          </div>
          <span className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center transition-all duration-200 group-hover:bg-amber-500 group-hover:text-white group-hover:shadow-md group-hover:shadow-amber-500/30">
            <Pause className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Coupons Grid */}
      {!Array.isArray(coupons) || coupons.length === 0 ? (
        <div className="food-card p-10 text-center space-y-3 border border-[#EFE0D0] dark:border-brand-darkBorder">
          <p className="text-base font-bold text-brand-charcoal dark:text-white">
            No promo codes yet
          </p>
          <p className="text-xs sm:text-sm text-[#7B6E65] dark:text-[#A99E94] max-w-md mx-auto">
            Create your first discount code so customers can apply savings in the Cart Drawer.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/25 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Coupon</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {coupons.map((coupon) => {
            const isActive = checkIsCouponActive(coupon);

            return (
              <div
                key={coupon.id || coupon.code}
                className={`food-card p-5 sm:p-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(28,24,21,0.1)] ${
                  isActive
                    ? 'border-[#EFE0D0] dark:border-brand-darkBorder hover:border-brand-orange/50'
                    : 'border-[#E6D2BE]/80 dark:border-brand-darkBorder/80 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-brand-charcoal dark:text-white tracking-wide">
                      <Tag className="w-4 h-4 text-brand-orange shrink-0" />
                      <span>{coupon.code}</span>
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {isActive ? 'ACTIVE' : 'PAUSED'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6259] dark:text-[#B8ADA3] tabular-nums">
                    <span className="font-bold text-brand-charcoal dark:text-[#E8DFD5]">
                      {formatDiscountLabel(coupon)}
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-brand-orange/80" />
                      Min Order {formatPrice(coupon.minOrder ?? 0, currency)}
                    </span>
                    {coupon.expiryDate && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-orange/80" />
                          Expires {coupon.expiryDate}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Action Buttons: Edit, Pause/Resume & Delete */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(coupon)}
                    aria-label={`Edit coupon ${coupon.code}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-brand-peach/70 dark:bg-brand-darkBg text-brand-charcoal dark:text-[#E8DFD5] border border-[#E6D2BE] dark:border-brand-darkBorder shadow-2xs hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-orange/30 active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCouponActive?.(coupon.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border shadow-2xs hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-brand-peach/65 dark:bg-brand-darkBg text-brand-charcoal dark:text-[#E8DFD5] border-[#E6D2BE] dark:border-brand-darkBorder hover:bg-amber-500/15 hover:text-amber-800 dark:hover:text-amber-200 hover:border-amber-500/40'
                        : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/35 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCouponToDelete(coupon)}
                    aria-label={`Delete coupon ${coupon.code}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shadow-2xs hover:bg-red-600 hover:text-white hover:border-red-600 hover:-translate-y-0.5 hover:shadow-md hover:shadow-red-500/30 active:translate-y-0 active:scale-[0.97] transition-all duration-200 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Promo Coupon Modal */}
      <CouponFormModal
        isOpen={modalOpen}
        initialCoupon={editingCoupon}
        onClose={() => {
          setModalOpen(false);
          setEditingCoupon(null);
        }}
        onSave={handleSaveCoupon}
      />

      {/* Delete Confirmation Popup Modal */}
      {couponToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-coupon-modal-title"
          onClick={() => setCouponToDelete(null)}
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
                    id="delete-coupon-modal-title"
                    className="text-lg font-extrabold text-brand-charcoal dark:text-white"
                  >
                    Delete Promo Code?
                  </h2>
                  <p className="text-xs text-[#7B6E65] dark:text-[#A99E94]">
                    Customers will no longer be able to apply this code.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCouponToDelete(null)}
                aria-label="Close delete confirmation"
                className="p-1.5 rounded-lg text-[#7B6E65] dark:text-[#A99E94] hover:bg-brand-cream dark:hover:bg-brand-darkBorder transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-brand-cream/75 dark:bg-brand-darkBg border border-[#E8D5C2] dark:border-brand-darkBorder">
              <p className="text-sm font-extrabold text-brand-charcoal dark:text-white">
                {couponToDelete.code}
              </p>
              <p className="text-xs text-[#7B6E65] dark:text-[#A99E94] mt-0.5">
                {formatDiscountLabel(couponToDelete)} • Min Order{' '}
                {formatPrice(couponToDelete.minOrder ?? 0, currency)}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1E2D2] dark:border-brand-darkBorder">
              <button
                type="button"
                onClick={() => setCouponToDelete(null)}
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

