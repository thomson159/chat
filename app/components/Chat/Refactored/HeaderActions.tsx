import { Plus, Minus } from 'lucide-react';
import { motion } from 'framer-motion';

export function HeaderActions({
  onAdd,
  isRemoving,
  toggleRemove,
}: {
  onAdd: () => void;
  isRemoving: boolean;
  toggleRemove: () => void;
}) {
  return (
    <div className="flex gap-2">
      <motion.button
        onClick={onAdd}
        className="p-2 rounded-full cursor-pointer"
        initial={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        style={{ backgroundColor: '#27272a', color: '#fff' }}
      >
        <Plus size={18} />
      </motion.button>
      <motion.button
        onClick={toggleRemove}
        className="p-2 rounded-full cursor-pointer"
        initial={{ scale: 1 }}
        animate={{ scale: isRemoving ? 1.05 : 1 }}
        whileHover={{ scale: 1.1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        style={{
          backgroundColor: isRemoving ? '#dc2626' : '#27272a',
          color: isRemoving ? '#fff' : '#fff',
        }}
      >
        <Minus size={18} />
      </motion.button>
    </div>
  );
}
