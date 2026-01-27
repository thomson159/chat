import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { Message } from '../ChatContactsView/types';

type Props = {
  messages: Message[];
  timers: Record<string, number>;
  onDelete: (id: string) => void;
};

function formatTime(timestamp?: number) {
  if (!timestamp) return '';
  return new Date(timestamp).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ChatMessages({ messages, onDelete }: Props) {
  return (
    <AnimatePresence>
      {messages.map((msg) => (
        <motion.div
          key={msg.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className={`flex items-end gap-2 ${msg.fromMe ? 'ml-auto flex-row-reverse' : ''
            }`}
        >
          <div
            className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm flex flex-col gap-1 ${msg.fromMe
              ? 'bg-neutral-100 text-neutral-900'
              : 'bg-neutral-800 text-neutral-100'
              }`}
          >
            <span className="min-w-0 break-words whitespace-pre-wrap">
              {msg.text}
            </span>
          </div>
          {msg.createdAt && (
            <span className="text-[11px] text-neutral-400 self-end leading-none">
              {formatTime(msg.createdAt)}
            </span>
          )}
          <div className="flex items-center gap-2 text-neutral-400">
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
