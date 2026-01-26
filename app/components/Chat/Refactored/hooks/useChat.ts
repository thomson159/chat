import { useEffect, useRef, useState } from 'react';
import firebase from 'firebase/compat/app';
import type { Friend, Message } from '../ChatContactsView/types';

export function useChat(currentUser: any, activeFriend: Friend | null, setConversations: any) {
  const db = firebase.firestore();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (!currentUser || !activeFriend) return;

    const chatId = [currentUser.uid, activeFriend.id].sort().join('_');
    const chatRef = db.collection('privateChatsMessages').doc(chatId);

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

        setConversations((p: any) => ({ ...p, [activeFriend.id]: msgs }));
      });

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFriend, currentUser]);

  const sendMessage = async (selfDestructTime?: number) => {
    if (!messageInput.trim() || !activeFriend) return;

    const chatId = [currentUser.uid, activeFriend.id].sort().join('_');
    const chatRef = db.collection('privateChatsMessages').doc(chatId);

    await chatRef.collection('messages').add({
      from: currentUser.uid,
      text: messageInput.trim(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      selfDestructTime,
    });

    setMessageInput('');
  };

  return {
    messageInput,
    setMessageInput,
    sendMessage,
    typing,
    messagesEndRef,
  };
}
