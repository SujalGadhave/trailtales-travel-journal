import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
    >
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-charcoal/50 dark:bg-black/70 backdrop-blur-sm',
          'motion-safe:animate-fade-in'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog panel */}
      <div
        className={cn(
          'relative z-10 w-full max-w-md rounded-3xl p-6 sm:p-8',
          'bg-cream dark:bg-charcoal border border-charcoal/10 dark:border-cream/15',
          'shadow-2xl motion-safe:animate-scale-in'
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close confirmation dialog"
          className={cn(
            'absolute top-5 right-5 p-2 rounded-full',
            'text-charcoal/50 hover:text-charcoal dark:text-cream/50 dark:hover:text-cream',
            'hover:bg-charcoal/5 dark:hover:bg-cream/10 transition-colors'
          )}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <h2
              id="confirm-dialog-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-charcoal dark:text-cream"
            >
              {title}
            </h2>
            <p
              id="confirm-dialog-message"
              className="mt-2 font-sans text-sm sm:text-base text-charcoal/70 dark:text-cream/75 leading-relaxed"
            >
              {message}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost justify-center border border-charcoal/15 dark:border-cream/20"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="btn-danger justify-center px-5 py-2.5 rounded-xl"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
