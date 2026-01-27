import { motion } from 'framer-motion';
import { Info } from 'lucide-react';

interface ConfirmModalProps {
  title: string;
  message: string;
  primaryButtonText: string;
  primaryButtonTextLoading: string;
  secondaryButtonText: string;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
  exit: { scale: 0.95, opacity: 0 },
};

export function ConfirmModal({
  title,
  message,
  primaryButtonText,
  primaryButtonTextLoading,
  secondaryButtonText,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmModalProps) {
  return (
    <motion.div
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-description"
    >
      <motion.div
        variants={modalVariants}
        className="w-full max-w-sm rounded-2xl bg-neutral-900 p-6 shadow-2xl"
      >
        <h2 id="confirm-modal-title" className="mb-4 text-base font-semibold text-neutral-100">
          {title}
        </h2>
        <div className="mb-4 flex items-start gap-2 text-sm text-neutral-300">
          <Info size={14} className="mt-0.5 shrink-0 text-yellow-400" />
          <p id="confirm-modal-description" className="mb-6 text-sm text-neutral-300">
            {message}
          </p>
        </div>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 transition hover:text-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {secondaryButtonText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="
              rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition
              enabled:cursor-pointer
              hover:bg-red-700
              disabled:cursor-not-allowed disabled:opacity-50
            ">
            {isLoading ? <div className="flex justify-center items-center">
              <motion.span
                className="h-5 w-5 rounded-full border-2 border-white border-t-transparent"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
              />
            </div> : primaryButtonText}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
