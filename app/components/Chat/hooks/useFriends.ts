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
    if (!currentUser) {
      setFriends([]);
      setConversations({});
      return;
    }

    let isMounted = true;

    const fetchFriends = async () => {
      setFriendsLoading(true);
      try {
        const doc = await db.collection('usersFriends').doc(currentUser.uid).get();

        if (!doc.exists) {
          if (isMounted) {
            setFriends([]);
            setConversations({});
          }
          return;
        }

        const data = doc.data();
        if (!Array.isArray(data?.friends)) return;

        const mappedFriends: Friend[] = data.friends.map((f: any) => ({
          id: f.id,
          nick: f.name,
        }));

        const convs: Record<string, Message[]> = {};
        mappedFriends.forEach((f) => {
          convs[f.id] = [];
        });

        if (isMounted) {
          setFriends(mappedFriends);
          setConversations(convs);
        }
      } catch (error) {
        console.error('Fetch friends error:', error);
        addNotification({
          message: 'Nie udało się pobrać listy znajomych',
          type: 'error',
          duration: 3000,
        });
      } finally {
        if (isMounted) setFriendsLoading(false);
      }
    };

    fetchFriends();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const addFriend = async (uid: string, name: string) => {
    if (!currentUser) return;

    if (friends.some((f) => f.id === uid)) {
      addNotification({
        message: 'Ten użytkownik jest już w Twojej liście znajomych.',
        type: 'info',
        duration: 3000,
      });
      return;
    }

    try {
      setFriends((p) => [...p, { id: uid, nick: name }]);
      setConversations((p) => ({ ...p, [uid]: [] }));

      await db
        .collection('usersFriends')
        .doc(currentUser.uid)
        .set(
          {
            friends: firebase.firestore.FieldValue.arrayUnion({
              id: uid,
              name,
            }),
          },
          { merge: true },
        );
      addNotification({
        message: 'Dodano znajomego!',
        type: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Add friend error:', error);
      setFriends((p) => p.filter((f) => f.id !== uid));
      setConversations((p) => {
        const c = { ...p };
        delete c[uid];
        return c;
      });
      addNotification({
        message: 'Nie udało się dodać znajomego',
        type: 'error',
        duration: 3000,
      });

      throw error;
    }
  };

  const removeFriend = async (friend: Friend) => {
    if (!currentUser) return;

    const prevFriends = friends;
    const prevConversations = conversations;

    try {
      setFriends((p) => p.filter((f) => f.id !== friend.id));
      setConversations((p) => {
        const c = { ...p };
        delete c[friend.id];
        return c;
      });

      await db
        .collection('usersFriends')
        .doc(currentUser.uid)
        .update({
          friends: firebase.firestore.FieldValue.arrayRemove({
            id: friend.id,
            name: friend.nick,
          }),
        });
      addNotification({
        message: 'Znajomy został usunięty!',
        type: 'success',
        duration: 3000,
      });
    } catch (error) {
      console.error('Remove friend error:', error);
      setFriends(prevFriends);
      setConversations(prevConversations);
      addNotification({
        message: 'Nie udało się usunąć znajomego',
        type: 'error',
        duration: 3000,
      });

      throw error;
    }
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
