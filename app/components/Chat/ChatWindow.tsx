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
  const [timers, setTimers] = useState<Record<number, number>>({});
  const timerOptions = [
    { label: '5s', value: 5000 },
    { label: '10 min', value: 10 * 60 * 1000 },
    { label: '1 dzień', value: 24 * 60 * 60 * 1000 },
  ];
  const [selfDestructIndex, setSelfDestructIndex] = useState(1);

  // countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const updated: Record<number, number> = {};
        Object.keys(prev).forEach((key) => {
          const timeLeft = prev[Number(key)] - 1000;
          if (timeLeft > 0) updated[Number(key)] = timeLeft;
        });
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // init timers
  useEffect(() => {
    const newTimers: Record<number, number> = {};
    messages.forEach((msg) => {
      if (msg.selfDestructTime) newTimers[msg.id] = msg.selfDestructTime;
    });
    setTimers(newTimers);
  }, [messages]);

  // remove expired
  useEffect(() => {
    const expired = Object.entries(timers)
      .filter(([_, t]) => t <= 0)
      .map(([id]) => Number(id));

    if (expired.length > 0) {
      setMessages(messages.filter((m) => !expired.includes(m.id)));
    }
  }, [timers, messages, setMessages]);

  return (
    <motion.div
      key="chat"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col h-[520px]"
    >
      {/* HEADER */}
      <div className="p-4 border-b border-neutral-800 flex items-center gap-3">
        <button
          onClick={onBack}
          className="cursor-pointer p-2 rounded-full hover:bg-neutral-800 transition"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="w-9 h-9 rounded-full bg-neutral-700 flex items-center justify-center">
          <User size={16} />
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-medium">{friend.nick}</span>
          <span className="text-xs text-neutral-400">online</span>
        </div>

        <button
          onClick={() =>
            setSelfDestructIndex((p) => (p + 1) % timerOptions.length)
          }
          className="ml-auto flex items-center gap-1 bg-neutral-700 px-2 py-1 rounded-full text-xs"
        >
          <Clock size={14} />
          {timerOptions[selfDestructIndex].label}
        </button>
      </div>

      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm flex items-center gap-2 ${
                msg.fromMe
                  ? 'ml-auto bg-neutral-100 text-neutral-900'
                  : 'bg-neutral-800 text-neutral-100'
              }`}
            >
              <span>{msg.text}</span>
              {msg.selfDestructTime && (
                <span className="text-xs text-neutral-400">
                  {Math.ceil((timers[msg.id] || 0) / 1000)}s
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {typing && <div className="text-xs text-neutral-500">…</div>}
        <div ref={scrollRef} />
      </div>

      {/* INPUT */}
      <div className="p-4 border-t border-neutral-800 flex items-center gap-3">
        <input
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Napisz wiadomość"
          className="flex-1 bg-neutral-800 rounded-xl px-4 py-3 text-sm outline-none"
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
