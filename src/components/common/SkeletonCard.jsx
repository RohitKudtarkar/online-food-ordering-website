export default function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-brand-darkCard border border-[#F1E2D2] dark:border-brand-darkBorder rounded-2xl p-4 shadow-card animate-pulse">
      <div className="h-44 w-full rounded-xl bg-[#F3E5D8] dark:bg-brand-darkBorder mb-4" />
      <div className="h-4 w-2/3 rounded bg-[#F3E5D8] dark:bg-brand-darkBorder mb-2.5" />
      <div className="h-3 w-full rounded bg-[#F3E5D8] dark:bg-brand-darkBorder mb-2" />
      <div className="h-3 w-4/5 rounded bg-[#F3E5D8] dark:bg-brand-darkBorder mb-4" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-6 w-20 rounded bg-[#F3E5D8] dark:bg-brand-darkBorder" />
        <div className="h-9 w-24 rounded-xl bg-[#F3E5D8] dark:bg-brand-darkBorder" />
      </div>
    </div>
  );
}