import { CheckCircle2, Clock, PackageCheck, Bike, Home } from 'lucide-react';

const STAGES = [
  { key: 'Order Placed', label: 'Order Placed', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'Preparing', label: 'Preparing', icon: PackageCheck },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: Bike },
  { key: 'Delivered', label: 'Delivered', icon: Home },
];

export default function OrderTracker({ status = 'Order Placed' }) {
  const currentIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key.toLowerCase() === status.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-brand-orange uppercase tracking-wider">
          Live Demo Order Progress
        </span>
        <span className="font-bold text-brand-charcoal dark:text-white">{status}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const completed = idx <= currentIdx;
          const active = idx === currentIdx;

          return (
            <div
              key={stage.key}
              className={`p-3 rounded-2xl border text-center transition-all ${
                active
                  ? 'border-brand-orange bg-brand-peach/60 dark:bg-brand-orange/20 shadow-xs'
                  : completed
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-[#EBD8C5] dark:border-brand-darkBorder opacity-60'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full mx-auto mb-1.5 flex items-center justify-center ${
                  active
                    ? 'bg-brand-orange text-white'
                    : completed
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[#F0E2D4] dark:bg-brand-darkBorder text-[#7B6E65]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="block text-[11px] font-bold text-brand-charcoal dark:text-white leading-tight">
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}