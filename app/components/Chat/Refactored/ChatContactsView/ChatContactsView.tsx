import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import ChatWindow from '../ChatWindow/ChatWindow';
import Notifications from '../Notifications';
import { AddFriendModal } from '../../ModalFriends';
import { ConfirmModal } from '../Modal';
import type { Friend, Message } from './types';
import FriendsListView from './FriendsListView';
import EditMode from '../../EditMode';
import ResetMode from '../../ResetMode';
import { useUserProfile } from '../hooks/useUserProfile';
import firebase from 'firebase/compat/app';
import GuestActions from '../../GuestActions';
import ViewMode from '../../ViewMode';
import { useAuth } from '../hooks/useAuth';
import { useChat } from '../hooks/useChat';
import { useFriends } from '../hooks/useFriends';

type View = 'friends' | 'chat' | 'edit' | 'reset';

export default function ChatContactsView() {
  const { currentUser, authLoading } = useAuth();
  const { user, localNick, setLocalNick } = useUserProfile();
  const [view, setView] = useState<View>('friends');
  const [query, setQuery] = useState('');
  const [activeFriend, setActiveFriend] = useState<Friend | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [friendToRemove, setFriendToRemove] = useState<Friend | null>(null);
  const [newNick, setNewNick] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const { friends, conversations, setConversations, friendsLoading, addFriend, removeFriend } =
    useFriends(currentUser);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const { messageInput, setMessageInput, sendMessage, typing } = useChat(
    currentUser,
    activeFriend,
    setConversations,
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const messages: Message[] = activeFriend ? conversations[activeFriend.id] || [] : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, activeFriend]);

  const handleAddFriend = (uid: string, name: string) => {
    setIsAdding(false);
    addFriend(uid, name);
  };

  const handleRemoveFriend = () => {
    if (friendToRemove) {
      removeFriend(friendToRemove);
      setFriendToRemove(null);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await firebase.auth().signOut();
      window.location.reload();
    } catch {
      console.log('Nie udało się wylogować');
    } finally {
      setLogoutLoading(false);
      setIsLoggingOut(false);
    }
  };

  const renderViewMode = () => (
    <div className="p-4 border-b border-neutral-800">
      <ViewMode
        nick={localNick}
        id={user!.uid}
        isAnonymous={user!.isAnonymous}
        onEdit={() => setView('edit')}
        onReset={() => setView('reset')}
        onLogout={() => setIsLoggingOut(true)}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex justify-center items-center">
      <Notifications />
      <div className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl overflow-hidden">
        {!authLoading &&
          (user ? (
            renderViewMode()
          ) : (
            <div className="p-4">
              <GuestActions />
            </div>
          ))}
        {user && (
          <AnimatePresence mode="wait">
            {view === 'friends' && (
              <FriendsListView
                friends={friends}
                friendsLoading={friendsLoading}
                query={query}
                setQuery={setQuery}
                isRemoving={isRemoving}
                setIsRemoving={setIsRemoving}
                setIsAdding={setIsAdding}
                setActiveFriend={(f) => {
                  setActiveFriend(f);
                  setView('chat');
                }}
                setFriendToRemove={setFriendToRemove}
              />
            )}
            {view === 'chat' && activeFriend && (
              <ChatWindow
                friend={activeFriend}
                messages={messages}
                typing={typing}
                messageInput={messageInput}
                setMessageInput={setMessageInput}
                sendMessage={sendMessage}
                scrollRef={messagesEndRef}
                onBack={() => {
                  setActiveFriend(null);
                  setView('friends');
                }}
                setMessages={(msgs) => {
                  if (!activeFriend) return;
                  setConversations((prev) => ({ ...prev, [activeFriend.id]: msgs }));
                }}
              />
            )}
            {view === 'edit' && (
              <EditMode
                nick={localNick}
                email={user.email}
                emailVerified={user.emailVerified}
                onNickChange={setLocalNick}
                onCancel={() => setView('friends')}
              />
            )}
            {view === 'reset' && <ResetMode user={user} onCancel={() => setView('friends')} />}
          </AnimatePresence>
        )}
      </div>
      <AddFriendModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onAdd={handleAddFriend}
        newNick={newNick}
        setNewNick={setNewNick}
      />
      {friendToRemove && (
        <ConfirmModal
          title="Remove friend"
          message="Na pewno?"
          primaryButtonText="Remove"
          primaryButtonTextLoading="Removing..."
          secondaryButtonText="Anuluj"
          onClose={() => setFriendToRemove(null)}
          onConfirm={handleRemoveFriend}
        />
      )}
      {isLoggingOut && (
        <ConfirmModal
          title="Wylogowanie"
          message="Na pewno chcesz się wylogować?"
          primaryButtonText="Wyloguj"
          primaryButtonTextLoading="Wylogowywanie..."
          secondaryButtonText="Anuluj"
          onClose={() => setIsLoggingOut(false)}
          onConfirm={handleLogout}
          isLoading={logoutLoading}
        />
      )}
    </div>
  );
}
