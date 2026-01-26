import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Trash2 } from 'lucide-react';
import { formatTime } from '../utils/formatTime';
import type { Message } from '~/components/Chat/ChatContactsView';

type Props = {
  messages: Message[];
  timers: Record<string, number>;
  onDelete: (id: string) => void;
};

export function ChatMessages({ messages, timers, onDelete }: Props) {
  return (
    <AnimatePresence>
      {messages.map((msg) => (
        <motion.div
          key={msg.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`flex items-center gap-2 ${msg.fromMe ? 'ml-auto flex-row-reverse' : ''
            }`}
        >
          <div
            className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm flex gap-2 ${msg.fromMe
              ? 'bg-neutral-100 text-neutral-900'
              : 'bg-neutral-800 text-neutral-100'
              }`}
          >
            <span className="min-w-0 break-words whitespace-pre-wrap">
              {msg.text}
            </span>
          </div>
          <div className="flex items-center gap-2 text-neutral-400">
            {timers[msg.id] && (
              <span className="flex items-center gap-1 text-xs">
                <Clock size={14} />
                {formatTime(timers[msg.id])}
              </span>
            )}
            <button
              onClick={() => onDelete(msg.id)}
              className="cursor-pointer hover:text-red-500 transition"
              aria-label="Usuń wiadomość"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
