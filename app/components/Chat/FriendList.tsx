import { motion, AnimatePresence } from 'framer-motion';
import { User } from 'lucide-react';
import type { Friend, Message } from './ChatContactsView';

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
      <AnimatePresence>
        {friends.map((friend) => {
          const unreadCount = (conversations[friend.id] || []).filter(
            (m) => !m.fromMe,
          ).length;

          return (
            <FriendItem
              key={friend.id}
              friend={friend}
              unreadCount={unreadCount}
              isRemoving={isRemoving}
              onClick={() =>
                isRemoving
                  ? onSelectRemoveFriend(friend)
                  : onSelectFriend(friend)
              }
            />
          );
        })}
      </AnimatePresence>

      {friends.length === 0 && (
        <div className="text-center text-neutral-500 text-sm py-10">
          Brak wyników
        </div>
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
      className={`flex items-center justify-between gap-3 px-5 py-4 cursor-pointer transition ${
        isRemoving ? 'hover:bg-red-800' : 'hover:bg-neutral-800'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-neutral-700 flex items-center justify-center">
          <User size={18} />
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-medium">{friend.nick}</span>
          <span
            className={`text-xs ${
              friend.online ? 'text-green-400' : 'text-neutral-500'
            }`}
          >
            {friend.online ? 'online' : 'offline'}
          </span>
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
