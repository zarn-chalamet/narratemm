import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, Loader2, AlertTriangle, X } from 'lucide-react';

function isBurmese(text: string): boolean {
  return /[\u1000-\u109F\uAA60-\uAA7F]/.test(text || '');
}

interface DeleteModalProps {
  title: string;
  itemName: string;
  description?: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({
  title,
  itemName,
  description = 'This action cannot be undone. All associated files, transcripts, and exports will be lost.',
  isDeleting,
  onConfirm,
  onCancel,
  confirmLabel = 'Delete Project',
}) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDeleting, onCancel]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDeleting) onCancel();
  };

  const handleModalClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // ═══════════ THE FIX: Wrap in Portal ═══════════
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-fade-in"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

      {/* Modal */}
      <div
        onClick={handleModalClick}
        className="relative w-full max-w-md rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#12121a] to-[#08080c] shadow-2xl overflow-hidden animate-scale-in"
      >
        <div className="absolute inset-0 mesh-bg opacity-40 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

        {!isDeleting && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.06] transition-all z-10"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="relative p-6 sm:p-8">
          <div className="flex justify-center mb-5">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500/40 blur-2xl rounded-full" />
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 flex items-center justify-center">
                {isDeleting ? (
                  <Loader2 className="w-7 h-7 text-red-400 animate-spin" />
                ) : (
                  <AlertTriangle className="w-7 h-7 text-red-400" strokeWidth={2} />
                )}
              </div>
            </div>
          </div>

          <div className="text-center mb-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
              {isDeleting ? 'Deleting...' : title}
            </h3>
            {!isDeleting && (
              <>
                <p className="text-sm text-gray-400 mb-3">
                  This will permanently delete
                </p>
                <div className="inline-block max-w-full px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                  <p className={`font-medium text-white truncate max-w-full ${
                    isBurmese(itemName) ? 'font-burmese text-xs' : 'text-sm'
                  }`}>
                    "{itemName}"
                  </p>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  {description}
                </p>
              </>
            )}
          </div>

          {!isDeleting && (
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={onCancel}
                className="flex-1 px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold text-sm border border-white/[0.08] transition-all order-2 sm:order-1"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 group inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold text-sm shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-all order-1 sm:order-2"
              >
                <Trash2 className="w-4 h-4" />
                {confirmLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body 
  );
};