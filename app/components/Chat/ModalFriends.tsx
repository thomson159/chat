import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { User, Search } from 'lucide-react';

export function AddFriendModal({
  isOpen,
  onClose,
  onAdd,
  newNick,
  setNewNick,
}: {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (userId: string, selectedName: string) => void;
  newNick: string;
  setNewNick: (val: string) => void;
}) {
  const [users, setUsers] = useState<{ id: string; displayName: string }[]>([]);
  const [selectedUser, setSelectedUser] = useState<{
    id: string;
    displayName: string;
  } | null>(null);

  const db = firebase.firestore();

  const searchUsers = async (prefix: string) => {
    if (!prefix) {
      setUsers([]);
      return;
    }

    const end =
      prefix.slice(0, -1) +
      String.fromCharCode(prefix.charCodeAt(prefix.length - 1) + 1);

    const snapshot = await db
      .collection('publicUsers')
      .orderBy('displayName')
      .startAt(prefix)
      .endBefore(end)
      .limit(10)
      .get();

    setUsers(
      snapshot.docs.map((doc) => ({
        id: doc.id,
        displayName: doc.data().displayName as string,
      }))
    );
  };

  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedUser(null);
    searchUsers(newNick.trim());
  }, [newNick, isOpen]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-neutral-900 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
      >
        <h2 className="text-base font-semibold mb-4">Dodaj znajomego</h2>

        <div className="mb-4">
          <div className="flex items-center gap-2 bg-neutral-800 rounded-xl px-3 py-2">
            <Search size={16} className="text-neutral-400" />
            <input
              value={newNick}
              onChange={(e) => setNewNick(e.target.value)}
              placeholder="Szukaj użytkownika..."
              className="bg-transparent outline-none text-sm flex-1 text-neutral-200 placeholder:text-neutral-500"
            />
          </div>
        </div>

        <div className="mb-4 max-h-48 overflow-y-auto text-sm">
          {users.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {users.map((u) => (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => {
                      // console.log('selected', u);
                      setSelectedUser(u)
                    }}
                    className={`cursor-pointer w-full flex items-center gap-3 px-3 py-2 rounded transition text-left ${selectedUser?.id === u.id
                      ? 'bg-neutral-800'
                      : 'hover:bg-neutral-800'
                      }`}
                  >
                    <User className="w-5 h-5 text-neutral-400 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-neutral-200 text-sm font-medium">
                        {u.displayName}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : newNick.trim() ? (
            <p className="text-neutral-500">Brak pasujących użytkowników</p>
          ) : null}
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 hover:text-neutral-200 transition"
          >
            Anuluj
          </button>
          <button
            disabled={!selectedUser}
            onClick={() => {
              if (!selectedUser) return;
              onAdd(selectedUser.id, selectedUser.displayName);
            }}
            className="cursor-pointer px-4 py-2 text-sm rounded-xl bg-neutral-100 text-neutral-900 disabled:opacity-50"
          >
            Dodaj
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
