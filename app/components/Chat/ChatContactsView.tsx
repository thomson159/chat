import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import UserProfile from './UserProfile';
import ChatWindow from './ChatWindow';
import { AddFriendModal, RemoveFriendModal } from './Modal';
import { FriendList } from './FriendList';
import { HeaderActions } from './HeaderActions';
import { MAX_LENGTH } from './ResetMode';
import Notifications from './Notifications';

export interface Friend {
  id: string;
  nick: string;
  online?: boolean;
}

export interface Message {
  id: string;
  fromMe: boolean;
  text: string;
  selfDestructTime?: number;
  createdAt?: number;
}

export default function ChatContactsView() {
  const auth = getAuth();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [auth]);

  const [friends, setFriends] = useState<Friend[]>([]);
  const [query, setQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState<Friend | null>(null);
  const [newNick, setNewNick] = useState('');
  const [activeFriend, setActiveFriend] = useState<Friend | null>(null);

  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    {}
  );

  const [messageInput, setMessageInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // ✅ ADD FRIEND
  const addFriend = () => {
    const nick = newNick.trim();
    if (!nick) return;

    const id = crypto.randomUUID();

    const friend: Friend = {
      id,
      nick,
      online: true,
    };

    setFriends((prev) => [...prev, friend]);
    setConversations((prev) => ({ ...prev, [id]: [] }));
    setNewNick('');
    setIsAdding(false);
  };

  // ✅ REMOVE FRIEND
  const removeFriend = () => {
    if (!friendToRemove) return;

    setFriends((prev) => prev.filter((f) => f.id !== friendToRemove.id));
    setConversations((prev) => {
      const copy = { ...prev };
      delete copy[friendToRemove.id];
      return copy;
    });

    if (activeFriend?.id === friendToRemove.id) {
      setActiveFriend(null);
    }

    setFriendToRemove(null);
    setIsRemoving(false);
  };

  const messages = activeFriend
    ? conversations[activeFriend.id] || []
    : [];

  // ✅ SEND MESSAGE
  const sendMessage = () => {
    if (!messageInput.trim() || !activeFriend) return;

    const msg: Message = {
      id: crypto.randomUUID(),
      fromMe: true,
      text: messageInput.trim(),
      createdAt: Date.now(),
    };

    setConversations((prev) => ({
      ...prev,
      [activeFriend.id]: [...(prev[activeFriend.id] || []), msg],
    }));

    setMessageInput('');
    setTyping(true);

    setTimeout(() => {
      const reply: Message = {
        id: crypto.randomUUID(),
        fromMe: false,
        text: '…',
        createdAt: Date.now(),
      };

      setConversations((prev) => ({
        ...prev,
        [activeFriend.id]: [...(prev[activeFriend.id] || []), reply],
      }));
      setTyping(false);
    }, 1000);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center items-center">
      <Notifications />

      <div className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl overflow-hidden">
        <AnimatePresence mode="wait">
          {!activeFriend && (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <UserProfile />

              {!authLoading && currentUser && (
                <>
                  <div className="p-5 border-b border-neutral-800 flex justify-between">
                    <h1 className="text-lg font-semibold">Znajomi</h1>
                    <HeaderActions
                      onAdd={() => setIsAdding(true)}
                      isRemoving={isRemoving}
                      toggleRemove={() => setIsRemoving((p) => !p)}
                    />
                  </div>

                  <div className="p-4 border-b border-neutral-800">
                    <div className="flex items-center gap-2 bg-neutral-800 rounded-xl px-3 py-2">
                      <Search size={16} className="text-neutral-400" />
                      <input
                        maxLength={MAX_LENGTH}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Szukaj znajomego"
                        className="bg-transparent outline-none text-sm flex-1"
                      />
                    </div>
                  </div>

                  <FriendList
                    friends={friends.filter((f) =>
                      f.nick.toLowerCase().includes(query.toLowerCase())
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
              setMessages={(msgs) =>
                setConversations((prev) => ({
                  ...prev,
                  [activeFriend.id]: msgs,
                }))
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
