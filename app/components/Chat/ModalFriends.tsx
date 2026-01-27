import { motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { Search, User, Info } from 'lucide-react';
import { MAX_LENGTH } from './ResetMode';

type PublicUser = {
  id: string;
  displayName: string;
};

type Props = {
  onClose: () => void;
  onAdd: (userId: string, selectedName: string) => void;
  newNick: string;
  setNewNick: (val: string) => void;
  adding: boolean;
};

export function AddFriendModal({
  onClose,
  onAdd,
  newNick,
  setNewNick,
  adding
}: Props) {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(false);

  const db = useMemo(() => firebase.firestore(), []);

  const searchUsers = useCallback(
    async (prefix: string) => {
      if (!prefix) {
        setUsers([]);
        return;
      }

      setLoading(true);

      try {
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

        const result: PublicUser[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          displayName: String(doc.data().displayName ?? ''),
        }));

        setUsers(result);
      } catch {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    },
    [db],
  );

  useEffect(() => {
    setSelectedUser(null);
    searchUsers(newNick.trim());
  }, [newNick, searchUsers]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        className="w-full max-w-sm rounded-2xl bg-neutral-900 p-6 shadow-2xl"
      >
        <h2 className="mb-4 text-base font-semibold text-neutral-100">
          Add a friend
        </h2>
        <div className="mb-4 flex items-start gap-2 text-sm text-neutral-300">
          <Info size={14} className="mt-0.5 shrink-0 text-yellow-400" />
          <span>
            Names can be repeated and may be the same for multiple users. Letter case matters, so please enter the exact username.
          </span>
        </div>
        <div className="mb-4">
          <div className="flex items-center gap-2 rounded-xl bg-neutral-800 px-3 py-2">
            <Search size={16} className="text-neutral-400" />
            <input
              maxLength={MAX_LENGTH}
              value={newNick}
              onChange={(e) => setNewNick(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent text-sm text-neutral-200 outline-none placeholder:text-neutral-500"
            />
          </div>
        </div>
        <div className="mb-4 h-32 overflow-y-auto text-sm">
          {users.length > 0 && (
            <ul className="flex flex-col gap-1">
              {users.map((u) => {
                const isSelected = selectedUser?.id === u.id;

                return (
                  <li key={u.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedUser(u)}
                      className={`cursor-pointer flex w-full items-center gap-3 rounded px-3 py-2 text-left transition ${isSelected
                        ? 'bg-neutral-800'
                        : 'hover:bg-neutral-800'
                        }`}
                    >
                      <User className="h-5 w-5 shrink-0 text-neutral-400" />
                      <span className="text-sm font-medium text-neutral-200">
                        {u.displayName}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {users.length === 0 && newNick.trim() && (
            <p className="text-neutral-500">No matching users</p>
          )}
        </div>
        <div className='mb-4 text-sm text-neutral-300'>
          An invitation will be sent after adding.
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="cursor-pointer px-4 py-2 text-sm text-neutral-400 transition hover:text-neutral-200"
          >
            Cancel
          </button>
          <button
            disabled={!selectedUser || adding}
            onClick={() =>
              selectedUser &&
              onAdd(selectedUser.id, selectedUser.displayName)
            }
            className="cursor-pointer rounded-xl bg-neutral-100 px-4 py-2 text-sm text-neutral-900 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {adding ? (
              <div className="flex items-center justify-center">
                <motion.span
                  className="h-5 w-5 rounded-full border-2 border-neutral-900 border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                />
              </div>
            ) : (
              'Add to contacts'
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
