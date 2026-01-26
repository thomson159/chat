import type { Friend } from './ChatContactsView';
import { motion } from 'framer-motion';
import 'firebase/compat/firestore';

export function ConfirmDeleteAllMessagesModal({
  onClose,
  onConfirm,
  isLoading,
}: {
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <h2 className="text-base font-semibold mb-4">Usuń wszystkie wiadomości</h2>
        <p className="text-sm text-neutral-300 mb-4">
          Czy na pewno chcesz usunąć wszystkie wiadomości w tej rozmowie?
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Anuluj
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Usuwanie...' : 'Usuń wszystkie'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ConfirmDeleteMessageModal({
  onClose,
  onConfirm,
  isLoading,
}: {
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <h2 className="text-base font-semibold mb-4">Usuń wiadomość</h2>
        <p className="text-sm text-neutral-300 mb-4">Czy na pewno chcesz usunąć tę wiadomość?</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Anuluj
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Usuwanie...' : 'Usuń'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function RemoveFriendModal({
  friend,
  onClose,
  onRemove,
  isLoading,
}: {
  friend: Friend | null;
  onClose: () => void;
  onRemove: () => void;
  isLoading?: boolean;
}) {
  if (!friend) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <h2 className="text-base font-semibold mb-4">Usuń znajomego</h2>
        <p className="text-sm text-neutral-300 mb-4">Czy na pewno chcesz usunąć {friend.nick}?</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Anuluj
          </button>
          <button
            onClick={onRemove}
            disabled={isLoading}
            className="cursor-pointer px-4 py-2 text-sm rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Usuwanie...' : 'Usuń'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function LogoutConfirmModal({
  isOpen,
  onCancel,
  onConfirm,
}: {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <h2 className="text-base font-semibold mb-2">Wylogować się?</h2>
        <p className="text-sm text-neutral-400 mb-6">Czy na pewno chcesz się wylogować z konta?</p>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition"
          >
            Anuluj
          </button>
          <button
            onClick={onConfirm}
            className="cursor-pointer px-4 py-2 text-sm rounded-xl bg-red-600 text-neutral-100 font-medium hover:bg-red-500 transition"
          >
            Wyloguj
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
