import { useEffect, useState } from 'react';
import firebase from 'firebase/compat/app';
import type { Friend, Message } from '../ChatContactsView/types';
import { useNotificationStore } from './useNotificationStore';
import type { User } from 'firebase/auth';

export function useFriends(currentUser: User | null) {
  const db = firebase.firestore();
  const { addNotification } = useNotificationStore();

  const [friends, setFriends] = useState<Friend[]>([]);
  const [conversations, setConversations] = useState<Record<string, Message[]>>({});
  const [friendsLoading, setFriendsLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    const fetchFriends = async () => {
      setFriendsLoading(true);
      const doc = await db.collection('usersFriends').doc(currentUser.uid).get();
      if (!doc.exists) return;

      const data = doc.data();
      if (!Array.isArray(data?.friends)) return;

      setFriends(data.friends.map((f) => ({ id: f.id, nick: f.name })));

      const convs: Record<string, Message[]> = {};
      data.friends.forEach((f) => (convs[f.id] = []));
      setConversations(convs);

      setFriendsLoading(false);
    };

    fetchFriends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const addFriend = async (uid: string, name: string) => {
    if (friends.some((f) => f.id === uid)) {
      addNotification({
        message: 'Ten użytkownik jest już w Twojej liście znajomych.',
        type: 'info',
        duration: 3000,
      });
      return;
    }

    setFriends((p) => [...p, { id: uid, nick: name }]);
    setConversations((p) => ({ ...p, [uid]: [] }));

    await db
      .collection('usersFriends')
      .doc(currentUser?.uid)
      .set(
        { friends: firebase.firestore.FieldValue.arrayUnion({ id: uid, name }) },
        { merge: true },
      );

    addNotification({ message: 'Dodano znajomego!', type: 'success', duration: 3000 });
  };

  const removeFriend = async (friend: Friend) => {
    setFriends((p) => p.filter((f) => f.id !== friend.id));
    setConversations((p) => {
      const c = { ...p };
      delete c[friend.id];
      return c;
    });

    await db
      .collection('usersFriends')
      .doc(currentUser?.uid)
      .update({
        friends: firebase.firestore.FieldValue.arrayRemove({ id: friend.id, name: friend.nick }),
      });

    addNotification({ message: 'Znajomy został usunięty!', type: 'success', duration: 3000 });
  };

  return {
    friends,
    conversations,
    setConversations,
    friendsLoading,
    addFriend,
    removeFriend,
  };
}
