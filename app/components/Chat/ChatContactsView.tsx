// ChatContactsView.tsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import {
  getAuth,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  query,
  where,
  getDocs,
  setDoc,
  onSnapshot,
  addDoc,
  orderBy,
  serverTimestamp,
  deleteDoc
} from 'firebase/firestore';

import UserProfile from './UserProfile';
import ChatWindow from './ChatWindow';
import { AddFriendModal, RemoveFriendModal } from './Modal';
import { FriendList } from './FriendList';
import { HeaderActions } from './HeaderActions';
import { MAX_LENGTH } from './ResetMode';
import Notifications from './Notifications';

export interface Friend {
  uid: string;
  nick: string;
  email: string;
  chatId: string;
  online?: boolean;
}

export interface Message {
  id: string;
  fromMe: boolean;
  text: string;
  createdAt?: number;
}

export default function ChatContactsView() {
  const auth = getAuth();
  const db = getFirestore();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [friends, setFriends] = useState<Friend[]>([]);
  const [activeFriend, setActiveFriend] = useState<Friend | null>(null);

  const [queryText, setQueryText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState<Friend | null>(null);
  const [newEmail, setNewEmail] = useState('');

  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // ---------------------------------------
  // Auth listener
  // ---------------------------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [auth]);

  // ---------------------------------------
  // Realtime friends
  // ---------------------------------------
  useEffect(() => {
    if (!currentUser) return;

    const ref = collection(db, 'users', currentUser.uid, 'friends');
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.docs.map((d) => d.data() as Friend);
      setFriends(data);
    });

    return () => unsub();
  }, [currentUser, db]);

  // ---------------------------------------
  // Realtime messages
  // ---------------------------------------
  useEffect(() => {
    if (!activeFriend) return;

    const ref = collection(db, 'chats', activeFriend.chatId, 'messages');
    const q = query(ref, orderBy('createdAt'));

    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        fromMe: d.data().senderId === currentUser?.uid,
      })) as Message[];

      setMessages(data);
      scrollToBottom();
    });

    return () => unsub();
  }, [activeFriend, db, currentUser]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // ---------------------------------------
  // ➕ Add friend by email
  // ---------------------------------------
  const addFriend = async () => {
    if (!currentUser || !newEmail.trim()) return;

    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('email', '==', newEmail.trim()));
    const snap = await getDocs(q);

    if (snap.empty) {
      alert('Nie znaleziono użytkownika');
      return;
    }

    const friendDoc = snap.docs[0];
    const friendUid = friendDoc.id;
    const friendData = friendDoc.data();

    if (friendUid === currentUser.uid) {
      alert('Nie możesz dodać siebie');
      return;
    }

    const chatRef = doc(collection(db, 'chats'));
    await setDoc(chatRef, {
      members: [currentUser.uid, friendUid],
      createdAt: serverTimestamp(),
    });

    const payload = {
      uid: friendUid,
      nick: friendData.displayName,
      email: friendData.email,
      chatId: chatRef.id,
      createdAt: serverTimestamp(),
    };

    await setDoc(
      doc(db, 'users', currentUser.uid, 'friends', friendUid),
      payload
    );

    await setDoc(
      doc(db, 'users', friendUid, 'friends', currentUser.uid),
      {
        uid: currentUser.uid,
        nick: currentUser.displayName,
        email: currentUser.email,
        chatId: chatRef.id,
        createdAt: serverTimestamp(),
      }
    );

    setNewEmail('');
    setIsAdding(false);
  };

  // ---------------------------------------
  // 🗑 Remove friend
  // ---------------------------------------
  const removeFriend = async () => {
    if (!currentUser || !friendToRemove) return;

    await deleteDoc(
      doc(db, 'users', currentUser.uid, 'friends', friendToRemove.uid)
    );

    setFriendToRemove(null);
    setIsRemoving(false);
  };

  // ---------------------------------------
  // 💬 Send message
  // ---------------------------------------
  const sendMessage = async (text: string) => {
    if (!currentUser || !activeFriend || !text.trim()) return;

    const ref = collection(db, 'chats', activeFriend.chatId, 'messages');

    await addDoc(ref, {
      text,
      senderId: currentUser.uid,
      createdAt: serverTimestamp(),
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center items-center">
      <Notifications />

      <div className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl overflow-hidden">
        <AnimatePresence mode="wait">
          {!activeFriend && (
            <motion.div>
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
                    <input
                      value={queryText}
                      onChange={(e) => setQueryText(e.target.value)}
                      placeholder="Szukaj znajomego"
                      className="bg-neutral-800 rounded-xl px-3 py-2 w-full text-sm"
                    />
                  </div>

                  <FriendList
                    friends={friends.filter((f) =>
                      f.nick.toLowerCase().includes(queryText.toLowerCase())
                    )}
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
              sendMessage={sendMessage}
              scrollRef={messagesEndRef}
              onBack={() => setActiveFriend(null)}
            />
          )}
        </AnimatePresence>
      </div>

      <AddFriendModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onAdd={addFriend}
        newNick={newEmail}
        setNewNick={setNewEmail}
        label="Email znajomego"
      />

      <RemoveFriendModal
        friend={friendToRemove}
        onClose={() => setFriendToRemove(null)}
        onRemove={removeFriend}
      />
    </div>
  );
}
