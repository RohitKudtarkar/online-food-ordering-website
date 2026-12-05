export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="group w-full rounded-3xl bg-[#FFFDF9] dark:bg-brand-darkBg/80 border border-dashed border-[#E2CBB5] dark:border-brand-darkBorder hover:border-solid hover:border-brand-orange/65 px-6 py-10 text-center shadow-[0_8px_22px_rgba(28,24,21,0.04)] hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(28,24,21,0.12)] transition-all duration-300">
      {Icon && (
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/20 text-brand-orange flex items-center justify-center shadow-2xs group-hover:bg-brand-orange group-hover:text-white group-hover:border-brand-orange group-hover:-translate-y-1 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-brand-orange/35 transition-all duration-300">
          <Icon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
        </div>
      )}

      <h3 className="font-display font-extrabold text-lg text-brand-charcoal dark:text-white group-hover:text-brand-orange transition-colors duration-200">
        {title}
      </h3>

      {description && (
        <p className="mt-1.5 text-xs sm:text-[13px] text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed max-w-[28ch] mx-auto">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <div className="mt-6">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover border border-brand-orange shadow-md shadow-brand-orange/30 hover:-translate-y-1 hover:scale-105 hover:shadow-xl hover:shadow-brand-orange/45 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}