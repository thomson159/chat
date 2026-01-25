import { motion, AnimatePresence } from 'framer-motion';
import type { Friend, Message } from './ChatContactsView';
import { User, Trash2 } from 'lucide-react';

export function FriendList({
  friends,
  conversations,
  isRemoving,
  onSelectFriend,
  onSelectRemoveFriend,
}: {
  friends: Friend[];
  conversations: Record<number, Message[]>;
  isRemoving: boolean;
  onSelectFriend: (f: Friend) => void;
  onSelectRemoveFriend: (f: Friend) => void;
}) {
  return (
    <div className="max-h-[420px] overflow-y-auto">
      {friends.length !== 0 && (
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
      )}
      {friends.length === 0 && (
        <div className="text-center text-neutral-500 text-sm py-10">Brak wyników</div>
      )}
    </div>
  );
}

function FriendItem({
  friend,
  unreadCount,
  isRemoving,
  onClick,
}: {
  friend: Friend;
  unreadCount: number;
  isRemoving: boolean;
  onClick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
      className={`flex items-center justify-between gap-3 px-5 py-4 cursor-pointer transition ${isRemoving ? 'hover:bg-red-800' : 'hover:bg-neutral-800'}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center 
          ${isRemoving ? 'bg-red-200 text-red-600' : 'bg-neutral-700 text-neutral-100'}`}
        >
          {isRemoving ? <Trash2 size={18} /> : <User size={18} />}
        </div>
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
