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
      console.log(`Wiadomość została usunięta.`);
      addNotification({ message: 'The message has been deleted', type: 'success', duration: 3000 });
    } catch (error) {
      console.error(`Error deleting messages:`, error);
      addNotification({
        message: 'Error deleting messages',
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
        console.log('No messages to delete.');
        addNotification({ message: 'No messages to delete', type: 'info', duration: 3000 });
        setMessages([]);

        return;
      }

      const batch = firebase.firestore().batch();

      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();

      setMessages([]);
      console.log('All messages have been deleted.');
      addNotification({
        message: 'All messages have been deleted',
        type: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Error deleting all messages:', error);
      addNotification({
        message: 'Error deleting all messages',
        type: 'error',
        duration: 3000,
      });
    }
  };

  return { deleteMessage, deleteAllMessages };
}
