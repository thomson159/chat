import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { MAX_LENGTH } from '../../ResetMode';
import { FriendList } from '../FriendList';
import { HeaderActions } from '../HeaderActions';
import type { Friend } from './types';

interface Props {
  friends: Friend[];
  friendsLoading: boolean;
  query: string;
  setQuery: (v: string) => void;
  isRemoving: boolean;
  setIsRemoving: (v: boolean | ((p: boolean) => boolean)) => void;
  setIsAdding: (v: boolean) => void;
  setActiveFriend: (f: Friend) => void;
  setFriendToRemove: (f: Friend) => void;
}

export default function FriendsListView({
  friends,
  friendsLoading,
  query,
  setQuery,
  isRemoving,
  setIsRemoving,
  setIsAdding,
  setActiveFriend,
  setFriendToRemove,
}: Props) {
  return (
    <motion.div
      key="friends"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="p-5 border-b border-neutral-800 flex justify-between">
        <h1 className="text-lg font-semibold">Znajomi</h1>
        <HeaderActions
          onAdd={() => setIsAdding(true)}
          isRemoving={isRemoving}
          toggleRemove={() => setIsRemoving((p) => !p)}
        />
      </div>
      <div className="p-4 border-b border-neutral-800">
        <div className="flex items-center gap-2 bg-neutral-800 rounded-xl px-3 py-2">
          <Search size={16} className="text-neutral-400" />
          <input
            maxLength={MAX_LENGTH}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj znajomego"
            className="bg-transparent outline-none text-sm flex-1"
          />
        </div>
      </div>
      {friendsLoading ? (
        <div className="flex justify-center items-center p-4">
          <motion.span
            className="h-5 w-5 rounded-full border-2 border-white border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
          />
        </div>
      ) : (
        <FriendList
          friends={friends.filter((f) => f.nick.toLowerCase().includes(query.toLowerCase()))}
          isRemoving={isRemoving}
          onSelectFriend={setActiveFriend}
          onSelectRemoveFriend={setFriendToRemove}
        />
      )}
    </motion.div>
  );
}
