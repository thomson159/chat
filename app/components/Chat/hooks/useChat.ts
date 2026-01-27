import { useEffect, useRef, useState } from 'react';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import type { Friend, Message } from '../ChatContactsView/types';
import type { User } from 'firebase/auth';
import { useNotificationStore } from './useNotificationStore';

type ConversationsMap = Record<string, Message[]>;

type SetConversations = React.Dispatch<
  React.SetStateAction<ConversationsMap>
>;

interface FirestoreMessage {
  from: string;
  text: string;
  createdAt?: firebase.firestore.Timestamp;
  selfDestructTime?: number;
}

export function useChat(
  currentUser: User | null,
  activeFriend: Friend | null,
  setConversations: SetConversations
) {
  const db = firebase.firestore();
  const { addNotification } = useNotificationStore();

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [messageInput, setMessageInput] = useState<string>('');

  useEffect(() => {
    if (!currentUser || !activeFriend) return;

    const chatId = [currentUser.uid, activeFriend.id].sort().join('_');
    const chatRef = db.collection('privateChatsMessages').doc(chatId);

    const unsubscribe = chatRef
      .collection('messages')
      .orderBy('createdAt')
      .onSnapshot(
        (snapshot) => {
          const messages: Message[] = snapshot.docs.map((doc) => {
            const data = doc.data() as FirestoreMessage;

            return {
              id: doc.id,
              fromMe: data.from === currentUser.uid,
              text: data.text,
              selfDestructTime: data.selfDestructTime,
              createdAt: data.createdAt?.toMillis(),
            };
          });

          setConversations((prev) => ({
            ...prev,
            [activeFriend.id]: messages,
          }));
        },
        (error) => {
          console.error('Błąd nasłuchiwania wiadomości:', error);
          addNotification({
            message: 'Błąd podczas pobierania wiadomości',
            type: 'error',
            duration: 3000,
          });
        }
      );

    return () => unsubscribe();
  }, [activeFriend, currentUser, db, setConversations, addNotification]);

  const sendMessage = async (selfDestructTime?: number): Promise<void> => {
    if (!currentUser || !activeFriend) return;

    const text = messageInput.trim();
    if (!text) return;

    const chatId = [currentUser.uid, activeFriend.id].sort().join('_');
    const chatRef = db.collection('privateChatsMessages').doc(chatId);

    try {
      await chatRef.collection('messages').add({
        from: currentUser.uid,
        text,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        selfDestructTime,
      });

      setMessageInput('');
    } catch (error) {
      console.error('Błąd podczas wysyłania wiadomości:', error);
      addNotification({
        message: 'Błąd podczas wysyłania wiadomości',
        type: 'error',
        duration: 3000,
      });
    }
  };

  return {
    messageInput,
    setMessageInput,
    sendMessage,
    messagesEndRef,
  };
}
