import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import UserProfile from './UserProfile';
import ChatWindow from './ChatWindow';
import { RemoveFriendModal } from './Modal';
import { FriendList } from './FriendList';
import { HeaderActions } from './HeaderActions';
import { MAX_LENGTH } from './ResetMode';
import Notifications from './Notifications';
import { AddFriendModal } from './ModalFriends';

export interface Friend {
  id: string | number;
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
  const [selfDestructTime, setSelfDestructTime] = useState<number | undefined>();

  const addFriend = (uid: string, name: string) => {
    if (!name.trim()) return;

    setFriends((p) => {
      if (p.some((f) => f.id === uid)) return p;

      setConversations((c) => ({ ...c, [uid]: [] }));

      return [...p, { id: uid, nick: name.trim(), online: true }];
    });

    setNewNick('');
    setIsAdding(false);
  };

  const removeFriend = () => {
    if (!friendToRemove) return;
    setFriends((p) => p.filter((f) => f.id !== friendToRemove.id));
    // setConversations((p) => {
    //   const copy = { ...p };
    //   delete copy[friendToRemove.id];
    //   return copy;
    // });
    setFriendToRemove(null);
    setIsRemoving(false);
  };

  // const messages = activeFriend ? conversations[activeFriend.id] || [] : [];

  const sendMessage = () => {
    if (!messageInput.trim() || !activeFriend) return;

    const msg: Message = {
      id: Date.now(),
      fromMe: true,
      text: messageInput.trim(),
      selfDestructTime,
    };

    setConversations((p) => ({
      ...p,
      // [activeFriend.id]: [...(p[activeFriend.id] || []), msg],
    }));

    setMessageInput('');
    setTyping(true);

    setTimeout(() => {
      setConversations((p) => ({
        ...p,
        // [activeFriend.id]: [
        //   ...(p[activeFriend.id] || []),
        //   { id: Date.now() + 1, fromMe: false, text: '…' },
        // ],
      }));
      setTyping(false);
    }, 1200);
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // useEffect(() => {
  //   scrollToBottom();
  // }, [activeFriend, messages, typing]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center items-center">
      <div className='absolute top-4 p-4 text-xs text-neutral-500'>
        Aplikacja zachowuje sesje uzytkownika, pamietaj aby sie wylogowac.
      </div>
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
              // messages={messages}
              messages={[]}
              typing={typing}
              messageInput={messageInput}
              setMessageInput={setMessageInput}
              sendMessage={sendMessage}
              scrollRef={messagesEndRef}
              onBack={() => setActiveFriend(null)}
              setMessages={(msgs) => setConversations((p) => ({ ...p, [activeFriend.id]: msgs }))}
            />
          )}
        </AnimatePresence>
      </div>
      <AddFriendModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onAdd={(uid, name) => addFriend(uid, name)}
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
