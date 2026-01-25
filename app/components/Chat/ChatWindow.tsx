import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, User, Send, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Friend, Message } from './ChatContactsView';

export default function ChatWindow({
  friend,
  messages,
  typing,
  messageInput,
  setMessageInput,
  sendMessage,
  scrollRef,
  onBack,
  setMessages,
}: {
  friend: Friend;
  messages: Message[];
  typing: boolean;
  messageInput: string;
  setMessageInput: (val: string) => void;
  sendMessage: () => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  setMessages: (msgs: Message[]) => void;
}) {
  const [timers, setTimers] = useState<Record<string, number>>({});

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const updated: Record<string, number> = {};
        Object.entries(prev).forEach(([id, time]) => {
          const next = time - 1000;
          if (next > 0) updated[id] = next;
        });
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const nextTimers: Record<string, number> = {};
    messages.forEach((msg) => {
      if (msg.selfDestructTime) {
        nextTimers[msg.id] = msg.selfDestructTime;
      }
    });
    setTimers(nextTimers);
  }, [messages]);

  useEffect(() => {
    const expired = Object.entries(timers)
      .filter(([_, t]) => t <= 0)
      .map(([id]) => id);

    if (expired.length) {
      setMessages(messages.filter((m) => !expired.includes(m.id)));
    }
  }, [timers, messages, setMessages]);

  return (
    <motion.div className="flex flex-col h-[520px]">
      <div className="p-4 border-b border-neutral-800 flex items-center gap-3">
        <button onClick={onBack}>
          <ArrowLeft size={18} />
        </button>

        <div className="w-9 h-9 rounded-full bg-neutral-700 flex items-center justify-center">
          <User size={16} />
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-medium">{friend.nick}</span>
          <span className="text-xs text-neutral-400">online</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                msg.fromMe
                  ? 'ml-auto bg-neutral-100 text-neutral-900'
                  : 'bg-neutral-800 text-neutral-100'
              }`}
            >
              {msg.text}
              {msg.selfDestructTime && (
                <span className="ml-2 text-xs text-neutral-400">
                  {Math.ceil((timers[msg.id] || 0) / 1000)}s
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {typing && <div className="text-xs text-neutral-500">…</div>}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 border-t border-neutral-800 flex items-center gap-3">
        <input
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          className="flex-1 bg-neutral-800 rounded-xl px-4 py-3 text-sm outline-none"
          placeholder="Napisz wiadomość"
        />
        <button
          onClick={sendMessage}
          className="p-3 rounded-xl bg-neutral-100 text-neutral-900"
        >
          <Send size={16} />
        </button>
      </div>
    </motion.div>
  );
}
