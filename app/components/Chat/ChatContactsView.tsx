import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Search } from 'lucide-react';
import UserProfile from './UserProfile';
import ChatWindow from './ChatWindow';
import { AddFriendModal, RemoveFriendModal } from './Modal';
import { FriendList } from './FriendList';

export interface Friend {
  id: number;
  nick: string;
  online?: boolean;
}

export interface Message {
  id: number;
  fromMe: boolean;
  text: string;
  selfDestructTime?: number;
  createdAt?: number;
}

function HeaderActions({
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
      <button
        onClick={onAdd}
        className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 transition cursor-pointer"
      >
        <Plus size={18} />
      </button>
      <button
        onClick={toggleRemove}
        className={`p-2 rounded-full transition cursor-pointer ${isRemoving ? 'bg-red-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700'}`}
      >
        <Minus size={18} />
      </button>
    </div>
  );
}

export default function ChatContactsView() {
  const [friends, setFriends] = useState<Friend[]>([
    { id: 1, nick: 'shadowfox', online: true },
    { id: 2, nick: 'nightowl', online: false },
    { id: 3, nick: 'blackwave', online: true },
  ]);
  const [query, setQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState<Friend | null>(null);
  const [newNick, setNewNick] = useState('');
  const [activeFriend, setActiveFriend] = useState<Friend | null>(null);
  const [conversations, setConversations] = useState<Record<number, Message[]>>({
    1: [{ id: 1, fromMe: false, text: 'Hej 👋' }],
    2: [{ id: 1, fromMe: false, text: 'Cześć' }],
    3: [],
  });
  const [messageInput, setMessageInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [selfDestructTime, setSelfDestructTime] = useState<number | undefined>(undefined);

  const addFriend = () => {
    if (!newNick.trim()) return;
    const id = Date.now();
    setFriends((prev) => [...prev, { id, nick: newNick.trim(), online: true }]);
    setConversations((prev) => ({ ...prev, [id]: [] }));
    setNewNick('');
    setIsAdding(false);
  };

  const removeFriend = () => {
    if (!friendToRemove) return;
    setFriends((prev) => prev.filter((f) => f.id !== friendToRemove.id));
    const newConversations = { ...conversations };
    delete newConversations[friendToRemove.id];
    setConversations(newConversations);
    setFriendToRemove(null);
    setIsRemoving(false);
  };

  const messages = activeFriend ? conversations[activeFriend.id] || [] : [];

  const sendMessage = () => {
    if (!messageInput.trim() || !activeFriend) return;
    const text = messageInput.trim();
    const newMessage: Message = {
      id: Date.now(),
      fromMe: true,
      text,
      selfDestructTime,
    };

    setConversations((prev) => ({
      ...prev,
      [activeFriend.id]: [...(prev[activeFriend.id] || []), newMessage],
    }));

    setMessageInput('');
    setTyping(true);

    setTimeout(() => {
      setConversations((prev) => ({
        ...prev,
        [activeFriend.id]: [
          ...(prev[activeFriend.id] || []),
          { id: Date.now() + 1, fromMe: false, text: '…' },
        ],
      }));
      setTyping(false);
    }, 1200);
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeFriend]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  const [isLoggedIn, setIsLoggedIn] = useState(true);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center items-center overflow-x-clip">
      <div className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl overflow-hidden">
        <AnimatePresence mode="wait">
          {!activeFriend && (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <UserProfile
                nick="asdasdasdsad"
                email="dummy@"
                id={123}
                isLoggedIn={isLoggedIn}
                setIsLoggedIn={setIsLoggedIn}
              />
              {isLoggedIn && (
                <>
                  <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
                    <h1 className="text-lg font-semibold tracking-wide">Znajomi</h1>
                    <HeaderActions
                      onAdd={() => setIsAdding(true)}
                      isRemoving={isRemoving}
                      toggleRemove={() => setIsRemoving((prev) => !prev)}
                    />
                  </div>
                  <div className="p-4 border-b border-neutral-800">
                    <div className="flex items-center gap-2 bg-neutral-800 rounded-xl px-3 py-2">
                      <Search size={16} className="text-neutral-400" />
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Szukaj znajomego"
                        className="bg-transparent outline-none text-sm flex-1 placeholder:text-neutral-500"
                      />
                    </div>
                  </div>
                  <FriendList
                    friends={friends.filter((f) =>
                      f.nick.toLowerCase().includes(query.toLowerCase()),
                    )}
                    conversations={conversations}
                    isRemoving={isRemoving}
                    onSelectFriend={setActiveFriend}
                    onSelectRemoveFriend={setFriendToRemove}
                  />
                </>
              )}
            </motion.div>
          )}

          {activeFriend && (
            <ChatWindow
              friend={activeFriend}
              messages={messages}
              typing={typing}
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              sendMessage={sendMessage}
              scrollRef={messagesEndRef}
              onBack={() => setActiveFriend(null)}
              setMessages={(newMsgs) =>
                setConversations((prev) => ({ ...prev, [activeFriend.id]: newMsgs }))
              }
            />
          )}
        </AnimatePresence>
      </div>

      <AddFriendModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onAdd={addFriend}
        newNick={newNick}
        setNewNick={setNewNick}
      />
      <RemoveFriendModal
        friend={friendToRemove}
        onClose={() => setFriendToRemove(null)}
        onRemove={removeFriend}
      />
    </div>
  );
}
