import { AnimatePresence, motion } from 'framer-motion';
import { useNotificationStore } from './hooks/useNotificationStore';

export default function Notifications() {
  const { notifications, removeNotification } = useNotificationStore();

  return (
    <div className="fixed top-5 right-5 flex flex-col gap-2 z-50">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className={`px-4 py-2 rounded shadow-lg text-white ${
              n.type === 'success'
                ? 'bg-green-500'
                : n.type === 'error'
                  ? 'bg-red-500'
                  : 'bg-gray-700'
            }`}
            onClick={() => removeNotification(n.id)}
          >
            {n.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
