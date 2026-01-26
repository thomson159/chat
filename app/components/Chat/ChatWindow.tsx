import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, User, Send, Clock, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Friend, Message } from './ChatContactsView';
import { getAuth } from 'firebase/auth';
import firebase from 'firebase/compat/app';
import { ConfirmDeleteAllMessagesModal, ConfirmDeleteMessageModal } from './Modal';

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
  sendMessage: (selfDestructMs?: number) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  setMessages: (msgs: Message[]) => void;
}) {
  const [timers, setTimers] = useState<Record<string, number>>({});
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const timerOptions = [
    { label: '5s', value: 5000 },
    { label: '10 min', value: 10 * 60 * 1000 },
    { label: '1 dzień', value: 24 * 60 * 60 * 1000 },
  ];

  const [selfDestructIndex, setSelfDestructIndex] = useState(1);

  useEffect(() => {
    const newTimers: Record<string, number> = {};

    messages.forEach((msg) => {
      if (msg.selfDestructTime && msg.createdAt) {
        const expiresAt = msg.createdAt + msg.selfDestructTime;
        const timeLeft = expiresAt - Date.now();
        if (timeLeft > 0) newTimers[msg.id] = timeLeft;
      }
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimers(newTimers);
  }, [messages]);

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
    const expiredIds = Object.entries(timers)
      .filter(([_, time]) => time <= 0)
      .map(([id]) => id);

    if (expiredIds.length > 0) {
      setMessages(messages.filter((m) => !expiredIds.includes(m.id)));
    }
  }, [timers, messages, setMessages]);

  const handleSendMessage = () => {
    sendMessage(timerOptions[selfDestructIndex].value);
  };

  const handleTimerClick = () => {
    setSelfDestructIndex((prev) => (prev + 1) % timerOptions.length);
  };

  const handleDeleteMessage = async (id: string) => {
    setMessages(messages.filter((m) => m.id !== id));

    if (!friend) return;
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const chatId = [currentUser.uid, friend.id].sort().join('_');
    const chatRef = firebase.firestore().collection('privateChatsMessages').doc(chatId);
    await chatRef.collection('messages').doc(id).delete();
  };

  const handleDeleteAllMessages = async () => {
    if (!friend) return;
    const auth = getAuth();
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const chatId = [currentUser.uid, friend.id].sort().join('_');
    const chatRef = firebase.firestore().collection('privateChatsMessages').doc(chatId);

    setMessages([]);

    const snapshot = await chatRef.collection('messages').get();
    const batch = firebase.firestore().batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  };

  const confirmDeleteMessage = async () => {
    if (!messageToDelete) return;

    setIsDeleting(true);
    await handleDeleteMessage(messageToDelete);
    setIsDeleting(false);
    setMessageToDelete(null);
  };

  const confirmDeleteAllMessages = async () => {
    if (!friend) return;

    setIsDeletingAll(true);
    await handleDeleteAllMessages();
    setIsDeletingAll(false);
    setConfirmDeleteAll(false);
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);

    if (totalSeconds < 60) {
      return `${totalSeconds}s`;
    } else if (totalSeconds < 3600) {
      const minutes = Math.ceil(totalSeconds / 60);
      return `${minutes}m`;
    } else {
      const hours = Math.ceil(totalSeconds / 3600);
      return `${hours}h`;
    }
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
        </div>
        <button
          type="button"
          onClick={handleTimerClick}
          className="flex items-center gap-1 ml-auto cursor-pointer select-none bg-neutral-700 rounded-full px-2 py-1 hover:bg-neutral-600 transition text-xs text-neutral-100"
        >
          <Clock size={18} className="text-neutral-400" />
          {timerOptions[selfDestructIndex].label}
        </button>
        <button
          onClick={() => setConfirmDeleteAll(true)}
          className="ml-2 cursor-pointer p-2 rounded-full hover:bg-neutral-800 transition text-red-500"
          title="Usuń wszystkie wiadomości"
        >
          <Trash2 color='white' size={16} />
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
              className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm flex items-center gap-2 ${msg.fromMe
                ? 'ml-auto bg-neutral-100 text-neutral-900'
                : 'bg-neutral-800 text-neutral-100'
                }`}
            >
              <span>{msg.text}</span>
              {timers[msg.id] && (
                <div className="flex items-center gap-1 text-neutral-400 text-xs">
                  <Clock size={14} />
                  {formatTime(timers[msg.id])}
                </div>
              )}
              <button
                onClick={() => setMessageToDelete(msg.id)}
                className="cursor-pointer ml-2 text-xs text-white-500 hover:underline"
              >
                Usuń
              </button>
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
      <AnimatePresence>
        {messageToDelete && (
          <ConfirmDeleteMessageModal
            onClose={() => setMessageToDelete(null)}
            onConfirm={confirmDeleteMessage}
            isLoading={isDeleting}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {confirmDeleteAll && (
          <ConfirmDeleteAllMessagesModal
            onClose={() => setConfirmDeleteAll(false)}
            onConfirm={confirmDeleteAllMessages}
            isLoading={isDeletingAll}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
