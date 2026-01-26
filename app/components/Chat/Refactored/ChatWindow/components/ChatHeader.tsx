import { ArrowLeft, User, Clock, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Friend } from '../../../ChatContactsView';

type Props = {
  friend: Friend;
  timerLabel: string;
  onBack: () => void;
  onTimerClick: () => void;
  onDeleteAll: () => void;
};

export function ChatHeader({
  friend,
  timerLabel,
  onBack,
  onTimerClick,
  onDeleteAll,
}: Props) {
  return (
    <div className="p-4 border-b border-neutral-800 flex items-center gap-3 bg-neutral-900">
      <motion.button
        onClick={onBack}
        whileTap={{ scale: 0.9 }}
        className="cursor-pointer p-2 rounded-full flex items-center justify-center transition-colors hover:bg-neutral-800"
      >
        <ArrowLeft size={18} />
      </motion.button>
      <div className="w-9 h-9 flex-shrink-0 rounded-full bg-neutral-700 flex items-center justify-center">
        <User size={16} />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-medium truncate">{friend.nick}</span>
        <span style={{ fontSize: 8 }} className="text-neutral-400 break-words lowercase">{friend.id}</span>
      </div>
      <motion.button
        onClick={onTimerClick}
        whileTap={{ scale: 0.95 }}
        className="whitespace-nowrap cursor-pointer ml-auto flex items-center gap-1 bg-neutral-700 rounded-full px-3 py-1 text-xs transition-colors hover:bg-neutral-800"
      >
        <Clock size={16} />
        {timerLabel}
      </motion.button>
      <motion.button
        onClick={onDeleteAll}
        whileTap={{ scale: 0.9 }}
        className="cursor-pointer p-2 rounded-full flex items-center justify-center transition-colors hover:bg-neutral-800"
      >
        <Trash2 size={16} />
      </motion.button>
    </div>
  );
}
