import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type?: 'success' | 'info';
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-[#FFE600] border-3 border-black shadow-[4px_4px_0px_0px_#000] p-3 flex items-start gap-2.5 animate-toast-in font-mono"
        >
          {toast.type === 'info' ? (
            <Info className="w-4 h-4 text-black shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-black shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <h5 className="font-black text-xs uppercase text-black leading-tight">
              {toast.title}
            </h5>
            {toast.message && (
              <p className="text-[11px] font-sans text-neutral-800 mt-0.5 line-clamp-2">
                {toast.message}
              </p>
            )}
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            className="text-black hover:opacity-70 p-0.5 cursor-pointer"
            aria-label="Dismiss toast"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
