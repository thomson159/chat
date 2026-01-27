import { motion, AnimatePresence } from 'framer-motion';

type AuthButtonProps = {
  label: string;
  onClick: () => void;
  variant: 'light' | 'dark';
  loading?: boolean;
};

export function AuthButton({ label, onClick, variant, loading = false }: AuthButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`
        w-full
        cursor-pointer
        relative h-11 w-full rounded-xl font-medium transition
        flex items-center justify-center
        ${
          variant === 'light'
            ? 'bg-white text-neutral-900 hover:bg-neutral-100'
            : 'bg-neutral-900 text-white hover:bg-neutral-800'
        }
        ${loading ? 'cursor-not-allowed opacity-80' : ''}
      `}
    >
      <AnimatePresence mode="wait">
        {loading ? (
          <>
            <motion.span
              key="label"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              {label}
            </motion.span>
            <motion.span
              key="loader"
              className={`ml-5
              h-5 w-5 rounded-full border-2
              ${
                variant === 'light'
                  ? 'border-neutral-900 border-t-transparent'
                  : 'border-white border-t-transparent'
              }
            `}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, rotate: 360 }}
              exit={{ opacity: 0 }}
              transition={{
                rotate: { repeat: Infinity, duration: 0.8, ease: 'linear' },
                opacity: { duration: 0.15 },
              }}
            />
          </>
        ) : (
          <motion.span
            key="label"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
