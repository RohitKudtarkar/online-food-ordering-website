import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function ToastQueue() {
  const { activeToast, dismissCurrent } = useToast();

  if (!activeToast) return null;

  const iconMap = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />,
    info: <Info className="w-5 h-5 text-brand-orange shrink-0" />,
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[80] max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto"
    >
      <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-brand-darkCard text-brand-charcoal dark:text-[#F7F2EC] border border-[#EBD8C5] dark:border-brand-darkBorder shadow-cardHover transition-all duration-300">
        {iconMap[activeToast.type] || iconMap.info}
        <p className="text-sm font-medium flex-1 leading-snug">{activeToast.message}</p>
        <button
          type="button"
          onClick={dismissCurrent}
          aria-label="Close notification"
          className="p-1 rounded-lg text-[#7A6F67] hover:text-brand-charcoal dark:hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}