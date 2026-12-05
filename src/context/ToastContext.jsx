import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', options = {}) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const title =
        options.title ||
        (type === 'error'
          ? 'Action Required'
          : type === 'info'
          ? 'Heads Up'
          : 'All Set');
      const duration = options.duration ?? 3200;

      setToasts((prev) => [...prev, { id, title, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const getVariant = (type) => {
    switch (type) {
      case 'error':
        return {
          icon: <AlertTriangle className="w-6 h-6 text-white stroke-[2.2]" />,
          badgeBg: 'bg-rose-600 shadow-rose-600/30',
          btnBg: 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500/40',
        };
      case 'info':
        return {
          icon: <Info className="w-6 h-6 text-white stroke-[2.2]" />,
          badgeBg: 'bg-amber-600 shadow-amber-600/30',
          btnBg: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500/40',
        };
      case 'success':
      default:
        return {
          icon: <Check className="w-6 h-6 text-white stroke-[2.5]" />,
          badgeBg: 'bg-brand-orange shadow-brand-orange/30',
          btnBg: 'bg-brand-orange hover:bg-brand-orangeHover focus-visible:ring-brand-orange/40',
        };
    }
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}

      {toasts.length > 0 && (
        <div
          aria-live="assertive"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
        >
          <style>{`
            @keyframes centeredDialogPop {
              0% {
                opacity: 0;
                transform: scale(0.94) translateY(10px);
              }
              100% {
                opacity: 1;
                transform: scale(1) translateY(0);
              }
            }
            .animate-centered-dialog {
              animation: centeredDialogPop 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
            }
          `}</style>

          {toasts.slice(-1).map((toast) => {
            const variant = getVariant(toast.type);
            return (
              <div
                key={toast.id}
                role="alertdialog"
                aria-modal="true"
                className="animate-centered-dialog relative w-full max-w-[380px] rounded-3xl bg-[#FFFDF9] dark:bg-[#1C1714] border border-[#EAD8C6] dark:border-brand-darkBorder shadow-[0_24px_64px_rgba(23,18,15,0.45)] px-6 pt-7 pb-6 text-center"
              >
                {/* Top-Right Close Button */}
                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Close popup notification"
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F5ECE2] hover:bg-[#EAD8C6] dark:bg-white/10 dark:hover:bg-white/20 text-[#6E6259] dark:text-stone-300 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Top-Centered Status Icon Badge */}
                <div
                  className={`mx-auto mb-4 w-12 h-12 rounded-2xl ${variant.badgeBg} shadow-lg flex items-center justify-center`}
                >
                  {variant.icon}
                </div>

                {/* Bold Centered Title */}
                <h3 className="font-serif font-bold text-xl text-brand-charcoal dark:text-white tracking-tight">
                  {toast.title}
                </h3>

                {/* Centered Message Body */}
                <p className="mt-2 text-sm text-[#6E6259] dark:text-stone-300 leading-relaxed">
                  {toast.message}
                </p>

                {/* Centered Action Pill Button */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => removeToast(toast.id)}
                    className={`px-8 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-md focus:outline-none focus-visible:ring-4 transition cursor-pointer ${variant.btnBg}`}
                  >
                    OK
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);