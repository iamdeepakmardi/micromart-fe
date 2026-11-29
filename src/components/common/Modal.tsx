import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-xl',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Backdrop click dismiss */}
      <div className="absolute inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div
        className={`w-full ${maxWidth} bg-[#FAFAF9] border-3 border-black shadow-[5px_5px_0px_0px_#000] sm:shadow-[8px_8px_0px_0px_#000] relative max-h-[calc(100dvh-1rem)] sm:max-h-[90vh] flex flex-col animate-modal-in`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* Retro Header Bar */}
        <div className="bg-[#FFE600] px-3 sm:px-4 py-2 sm:py-3 border-b-3 border-black flex items-center justify-between select-none shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 pr-2">
            <div className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border-2 border-black bg-[#FB7185] shrink-0" />
            <div className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border-2 border-black bg-[#FFE600] shrink-0" />
            <div className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full border-2 border-black bg-[#22C55E] shrink-0" />
            <h2 className="ml-1 sm:ml-2 font-mono font-black text-xs sm:text-sm uppercase tracking-wider text-black truncate">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-white border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-neutral-200 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 text-black stroke-[3]" />
          </button>
        </div>

        {/* Modal Body with smooth momentum scrolling */}
        <div className="p-3.5 sm:p-6 overflow-y-auto overscroll-contain flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};
