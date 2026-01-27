import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useState } from 'react';
import { ChatHeader } from './ChatHeader';
import { ChatMessages } from './ChatMessages';
import { ChatInput } from './ChatInput';
import { useChatActions } from '../hooks/useChatActions';
import { useMessageTimers } from '../hooks/useMessageTimers';
import { ConfirmModal } from '../Modal';
import type { Friend, Message } from '../ChatContactsView/types';

type Props = {
  friend: Friend;
  messages: Message[];
  typing: boolean;
  messageInput: string;
  setMessageInput: (val: string) => void;
  sendMessage: (selfDestructMs?: number) => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  setMessages: (msgs: Message[]) => void;
};

const TIMER_OPTIONS = [
  { label: '5s', value: 5_000 },
  { label: '10m', value: 10 * 60_000 },
  { label: '1d', value: 24 * 60 * 60_000 },
];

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
}: Props) {
  const [selfDestructIndex, setSelfDestructIndex] = useState(1);
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const { deleteMessage, deleteAllMessages } = useChatActions(friend, messages, setMessages);
  const timers = useMessageTimers(messages, (expiredIds) => {
    setMessages(messages.filter((m) => !expiredIds.includes(m.id)));
  });

  const handleSendMessage = () => {
    sendMessage(TIMER_OPTIONS[selfDestructIndex].value);
  };

  const handleTimerClick = () => {
    setSelfDestructIndex((prev) => (prev + 1) % TIMER_OPTIONS.length);
  };

  const confirmDeleteMessage = useCallback(async () => {
    if (!messageToDelete) return;

    setIsDeleting(true);
    await deleteMessage(messageToDelete);
    setIsDeleting(false);
    setMessageToDelete(null);
  }, [messageToDelete, deleteMessage]);

  const confirmDeleteAllMessages = useCallback(async () => {
    setIsDeletingAll(true);
    await deleteAllMessages();
    setIsDeletingAll(false);
    setConfirmDeleteAll(false);
  }, [deleteAllMessages]);

  return (
    <motion.div
      key="chat"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col h-[520px]"
    >
      <ChatHeader
        friend={friend}
        timerLabel={TIMER_OPTIONS[selfDestructIndex].label}
        onBack={onBack}
        onTimerClick={handleTimerClick}
        onDeleteAll={() => setConfirmDeleteAll(true)}
      />
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 chat-scrollbar">
        <ChatMessages
          messages={messages}
          timers={timers}
          onDelete={(id) => setMessageToDelete(id)}
        />
        {typing && <div className="text-xs text-neutral-500">…</div>}
        <div ref={scrollRef} />
      </div>
      <ChatInput value={messageInput} onChange={setMessageInput} onSend={handleSendMessage} />
      <AnimatePresence>
        {messageToDelete && (
          <ConfirmModal
            onClose={() => setMessageToDelete(null)}
            onConfirm={confirmDeleteMessage}
            isLoading={isDeleting}
            title={'Are you sure you want to delete this?'}
            message={'This message will be permanently deleted from both users.'}
            primaryButtonText={'Yes, delete'}
            secondaryButtonText={'Cancel'}
            primaryButtonTextLoading={'Deleting'}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {confirmDeleteAll && (
          <ConfirmModal
            onClose={() => setConfirmDeleteAll(false)}
            onConfirm={confirmDeleteAllMessages}
            isLoading={isDeletingAll}
            title={'Are you sure you want to delete all items?'}
            message={'This action will permanently delete all messages from both users.'}
            primaryButtonText={'Yes, delete all'}
            secondaryButtonText={'Cancel'}
            primaryButtonTextLoading={'Deleting'}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
