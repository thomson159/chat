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

  useEffect(() => {
    const newTimers: Record<number, number> = {};
    messages.forEach((msg) => {
      if (msg.selfDestructTime) newTimers[msg.id] = msg.selfDestructTime;
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimers(newTimers);
  }, [messages]);

  useEffect(() => {
    const removeTimers = Object.entries(timers)
      .filter(([_, timeLeft]) => timeLeft <= 0)
      .map(([id]) => Number(id));

    if (removeTimers.length > 0) {
      setMessages(messages.filter((m) => !removeTimers.includes(m.id)));
    }
  }, [timers, messages, setMessages]);

  const handleSendMessage = () => {
    sendMessage();
  };

  const handleTimerClick = () => {
    setSelfDestructIndex((prev) => (prev + 1) % timerOptions.length);
  };

  return (
    <motion.div
      key="chat"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col h-[520px]"
    >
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
          <span className="text-xs text-neutral-400">{
            // typing ? 'pisze…' : 
            'online'}</span>
        </div>
        <button
          type="button"
          onClick={handleTimerClick}
          className="flex items-center gap-1 ml-auto cursor-pointer select-none bg-neutral-700 rounded-full px-2 py-1 hover:bg-neutral-600 transition text-xs text-neutral-100"
        >
          <Clock size={18} className="text-neutral-400" />
          {timerOptions[selfDestructIndex].label}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm flex items-center gap-2 ${msg.fromMe ? 'ml-auto bg-neutral-100 text-neutral-900' : 'bg-neutral-800 text-neutral-100'}`}
            >
              <span>{msg.text}</span>
              {msg.selfDestructTime && (
                <div className="flex items-center gap-1 text-neutral-400 text-xs">
                  <Clock size={14} />
                  <span>{Math.ceil((timers[msg.id] || 0) / 1000)}s</span>
                </div>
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
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Napisz wiadomość"
          className="flex-1 bg-neutral-800 rounded-xl px-4 py-3 text-sm outline-none placeholder:text-neutral-500"
        />
        <button
          onClick={handleSendMessage}
          className="cursor-pointer p-3 rounded-xl bg-neutral-100 text-neutral-900 hover:bg-white transition"
        >
          <Send size={16} />
        </button>
      </div>
    </motion.div>
  );
}
