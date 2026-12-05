import { Award, Gift } from 'lucide-react';

export default function LoyaltyCard({ points = 0 }) {
  const safePoints = Number(points) || 0;
  const targetPoints = 1000;
  const progress = Math.min(100, Math.round((safePoints / targetPoints) * 100));
  const discountValue = ((safePoints / 200) * 5).toFixed(2);

  return (
    <div className="group relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-r from-[#D95B16] via-[#E2661E] to-[#B9430B] border border-brand-orange/40 shadow-md hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-[0_22px_45px_rgba(217,91,22,0.34)] transition-all duration-300">
      <div className="relative z-10 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 border border-white/20">
              <Award className="w-3.5 h-3.5 text-amber-200" />
              Demo Rewards Club
            </span>

            <p className="text-3xl sm:text-4xl font-extrabold mt-3 tabular-nums tracking-tight">
              {safePoints} pts
            </p>
            <p className="text-xs sm:text-sm text-white/90 mt-1">
              Earn ~10 pts per $1.00 spent • {safePoints} pts = ${discountValue} off
            </p>
          </div>

          {/* Gift Symbol with Background Color on Hover */}
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/10 border border-white/20 text-white group-hover:bg-white group-hover:text-brand-orange group-hover:scale-110 group-hover:shadow-lg transition-all duration-300 shrink-0">
            <Gift className="w-6 h-6" />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-white/95 tabular-nums">
            <span>Gold Tier Progress</span>
            <span>
              {safePoints}/{targetPoints} pts ({progress}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}