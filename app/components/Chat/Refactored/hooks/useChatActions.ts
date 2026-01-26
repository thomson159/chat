import firebase from 'firebase/compat/app';
import { getAuth } from 'firebase/auth';
import type { Friend, Message } from '../ChatContactsView/types';
import { useNotificationStore } from './useNotificationStore';

export function useChatActions(
  friend: Friend,
  messages: Message[],
  setMessages: (m: Message[]) => void,
) {
  const { addNotification } = useNotificationStore();

  const getChatRef = () => {
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        console.warn('Nie zalogowano użytkownika.');
        return null;
      }

      const chatId = [user.uid, friend.id].sort().join('_');
      return firebase.firestore().collection('privateChatsMessages').doc(chatId);
    } catch (error) {
      console.error('Błąd przy tworzeniu referencji czatu:', error);
      return null;
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      setMessages(messages.filter((m) => m.id !== id));

      const chatRef = getChatRef();
      if (!chatRef) return;

      await chatRef.collection('messages').doc(id).delete();
      console.log(`Wiadomość ${id} została usunięta.`);
      addNotification({ message: 'Wiadomość usunięta.', type: 'success', duration: 3000 });
    } catch (error) {
      console.error(`Błąd podczas usuwania wiadomości ${id}:`, error);
      addNotification({
        message: 'Błąd podczas usuwania wiadomości',
        type: 'error',
        duration: 3000,
      });
    }
  };

  const deleteAllMessages = async () => {
    try {
      const chatRef = getChatRef();
      if (!chatRef) return;

      const snapshot = await chatRef.collection('messages').get();

      if (snapshot.empty) {
        console.log('Brak wiadomości do usunięcia.');
        addNotification({ message: 'Brak wiadomości do usunięcia.', type: 'info', duration: 3000 });
        setMessages([]);

        return;
      }

      const batch = firebase.firestore().batch();

      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();

      setMessages([]);
      console.log('Wszystkie wiadomości zostały usunięte.');
      addNotification({
        message: 'Wszystkie wiadomości zostały usunięte.',
        type: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Błąd podczas usuwania wszystkich wiadomości:', error);
      addNotification({
        message: 'Błąd podczas usuwania wszystkich wiadomości',
        type: 'error',
        duration: 3000,
      });
    }
  };

  return { deleteMessage, deleteAllMessages };
}
