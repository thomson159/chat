import firebase from 'firebase/compat/app';
import { getAuth } from 'firebase/auth';
import type { Friend, Message } from '../../../../ChatContactsView';

export function useChatActions(
  friend: Friend,
  messages: Message[],
  setMessages: (m: Message[]) => void
) {
  const getChatRef = () => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return null;

    const chatId = [user.uid, friend.id].sort().join('_');
    return firebase.firestore()
      .collection('privateChatsMessages')
      .doc(chatId);
  };

  const deleteMessage = async (id: string) => {
    setMessages(messages.filter((m) => m.id !== id));

    const chatRef = getChatRef();
    if (!chatRef) return;

    await chatRef.collection('messages').doc(id).delete();
  };

  const deleteAllMessages = async () => {
    setMessages([]);

    const chatRef = getChatRef();
    if (!chatRef) return;

    const snapshot = await chatRef.collection('messages').get();
    const batch = firebase.firestore().batch();

    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  };

  return { deleteMessage, deleteAllMessages };
}
