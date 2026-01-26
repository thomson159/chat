import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import UserProfile from './UserProfile';
import ChatWindow from './Refactored/ChatWindow/components/ChatWindow';
import { RemoveFriendModal } from './Modal';
import { FriendList } from './FriendList';
import { HeaderActions } from './HeaderActions';
import { MAX_LENGTH } from './ResetMode';
import Notifications from './Notifications';
import { AddFriendModal } from './ModalFriends';
import { useNotificationStore } from './useNotificationStore';
import firebase from 'firebase/compat/app';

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
  const [conversations, setConversations] = useState<Record<string, Message[]>>({});
  const [messageInput, setMessageInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [selfDestructTime, setSelfDestructTime] = useState<number | undefined>();
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [isRemovingLoading, setIsRemovingLoading] = useState(false);

  const { addNotification } = useNotificationStore();

  const db = firebase.firestore();

  useEffect(() => {
    if (!activeFriend || !currentUser) return;

    const chatId = [currentUser.uid, activeFriend.id].sort().join('_');
    const chatRef = db.collection('privateChatsMessages').doc(chatId);

    chatRef.get().then((doc) => {
      if (!doc.exists) {
        chatRef.set({
          participants: [currentUser.uid, activeFriend.id],
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        });
      }
    });

    const unsub = chatRef
      .collection('messages')
      .orderBy('createdAt')
      .onSnapshot((snap) => {
        const msgs: Message[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fromMe: data.from === currentUser.uid,
            text: data.text,
            selfDestructTime: data.selfDestructTime,
            createdAt: data.createdAt?.toMillis(),
          };
        });

        setConversations((p) => ({
          ...p,
          [activeFriend.id]: msgs,
        }));
      });

    return () => unsub();
  }, [activeFriend, currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const fetchFriends = async () => {
      setFriendsLoading(true);
      try {
        const userRef = db.collection('usersFriends').doc(currentUser.uid);
        const doc = await userRef.get();

        if (!doc.exists) return;

        const data = doc.data();
        if (!data?.friends || !Array.isArray(data.friends)) return;

        setFriends(
          data.friends.map((f) => ({
            id: f.id,
            nick: f.name,
          })),
        );

        const convs: Record<string, Message[]> = {};
        data.friends.forEach((f) => (convs[f.id] = []));
        setConversations(convs);
      } catch (error) {
        console.error('Błąd pobierania znajomych z Firebase:', error);
      } finally {
        setFriendsLoading(false);
      }
    };

    fetchFriends();
  }, [currentUser]);

  const addFriend = async (uid: string, name: string) => {
    if (!name.trim()) return;

    const alreadyExists = friends.some((f) => f.id === uid);
    if (alreadyExists) {
      addNotification({
        message: 'Ten użytkownik jest już w Twojej liście znajomych.',
        type: 'info',
        duration: 3000,
      });
      setNewNick('');
      setIsAdding(false);
      return;
    }

    addNotification({
      message: 'Dodano znajomego!',
      type: 'success',
      duration: 3000,
    });
    setFriends((p) => [...p, { id: uid, nick: name.trim(), online: true }]);
    setConversations((c) => ({ ...c, [uid]: [] }));
    setNewNick('');
    setIsAdding(false);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Użytkownik nie jest zalogowany');

      const userRef = db.collection('usersFriends').doc(currentUser.uid);

      await userRef.set(
        {
          friends: firebase.firestore.FieldValue.arrayUnion({
            id: uid,
            name: name.trim(),
          }),
        },
        { merge: true },
      );

      console.log('Znajomy zapisany w Firebase!');
    } catch (error) {
      console.error('Błąd zapisu znajomego do Firebase:', error);
      addNotification({
        message: 'Nie udało się zapisać znajomego w bazie.',
        type: 'error',
        duration: 3000,
      });
    }
  };

  const removeFriend = async () => {
    if (!friendToRemove || isRemovingLoading) return;
    setIsRemovingLoading(true);
    setFriends((p) => p.filter((f) => f.id !== friendToRemove.id));
    setConversations((p) => {
      const copy = { ...p };
      delete copy[friendToRemove.id];
      return copy;
    });

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Użytkownik nie jest zalogowany');

      const userRef = db.collection('usersFriends').doc(currentUser.uid);

      await userRef.update({
        friends: firebase.firestore.FieldValue.arrayRemove({
          id: friendToRemove.id,
          name: friendToRemove.nick,
        }),
      });

      addNotification({
        message: 'Znajomy został usunięty!',
        type: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Błąd usuwania znajomego z Firebase:', error);
      addNotification({
        message: 'Nie udało się usunąć znajomego z bazy.',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsRemovingLoading(false);
    }

    setFriendToRemove(null);
  };

  const messages = activeFriend ? conversations[activeFriend.id] || [] : [];

  const sendMessage = async (selfDestructMs?: number) => {
    if (!messageInput.trim() || !activeFriend || !currentUser) return;

    const chatId = [currentUser.uid, activeFriend.id].sort().join('_');
    const chatRef = db.collection('privateChatsMessages').doc(chatId);

    const chatDoc = await chatRef.get();
    if (!chatDoc.exists) {
      await chatRef.set({
        participants: [currentUser.uid, activeFriend.id],
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
    }

    await chatRef.collection('messages').add({
      from: currentUser.uid,
      text: messageInput.trim(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      selfDestructTime: selfDestructMs,
    });

    setMessageInput('');
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeFriend, messages, typing]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center items-center">
      <div className="absolute top-4 p-4 text-xs text-neutral-500">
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
                  {friendsLoading ? (
                    <div className="flex justify-center items-center p-4">
                      <motion.span
                        key="loader"
                        className={`ml-5
                          h-5 w-5 rounded-full border-2
                          border-white border-t-transparent
                        `}
                        animate={{ opacity: 1, rotate: 360 }}
                        transition={{
                          rotate: { repeat: Infinity, duration: 0.8, ease: 'linear' },
                          opacity: { duration: 0.15 },
                        }}
                      />
                    </div>
                  ) : (
                    <FriendList
                      friends={friends.filter((f) =>
                        f.nick.toLowerCase().includes(query.toLowerCase()),
                      )}
                      conversations={conversations}
                      isRemoving={isRemoving}
                      onSelectFriend={(f) => {
                        setActiveFriend(f);
                      }}
                      onSelectRemoveFriend={setFriendToRemove}
                    />
                  )}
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
        isLoading={isRemovingLoading}
      />
    </div>
  );
}
