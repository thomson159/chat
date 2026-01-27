import { motion, AnimatePresence } from 'framer-motion';
import { User, Trash2 } from 'lucide-react';
import type { Friend } from './ChatContactsView/types';

interface FriendListProps {
  friends: Friend[];
  isRemoving: boolean;
  onSelectFriend: (friend: Friend) => void;
  onSelectRemoveFriend: (friend: Friend) => void;
}

export function FriendList({
  friends,
  isRemoving,
  onSelectFriend,
  onSelectRemoveFriend,
}: FriendListProps) {
  if (friends.length === 0) {
    return <div className="text-center text-neutral-500 text-sm py-10">No matching users</div>;
  }

  return (
    <div className="max-h-[420px] overflow-y-auto">
      <AnimatePresence>
        {friends.map((friend) => {
          return (
            <FriendItem
              key={friend.id}
              friend={friend}
              unreadCount={2}
              isRemoving={isRemoving}
              onClick={() => (isRemoving ? onSelectRemoveFriend(friend) : onSelectFriend(friend))}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

interface FriendItemProps {
  friend: Friend;
  unreadCount: number;
  isRemoving: boolean;
  onClick: () => void;
}

function FriendItem({ friend, unreadCount, isRemoving, onClick }: FriendItemProps) {
  const containerClasses = `
    flex items-center justify-between gap-3 px-5 py-4 cursor-pointer transition
    rounded-md
    hover:bg-neutral-800 active:bg-neutral-700
  `;

  const iconClasses = `
    w-10 h-10 rounded-full flex items-center justify-center
    ${isRemoving ? 'bg-red-500/20 text-red-700' : 'bg-neutral-700 text-neutral-100'}
  `;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
      className={containerClasses}
    >
      <div className="flex items-center gap-3">
        <div className={iconClasses}>{isRemoving ? <Trash2 size={18} /> : <User size={18} />}</div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">{friend.nick}</span>
        </div>
      </div>
      {unreadCount > 0 && (
        <div className="text-xs bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
          {unreadCount}
        </div>
      )}
    </motion.div>
  );
}
