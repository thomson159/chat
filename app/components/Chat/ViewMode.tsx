import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { User, Edit2, Key, LogOut, MoreVertical } from 'lucide-react';

type Props = {
  nick: string;
  id?: string;
  isAnonymous?: boolean;
  onEdit: () => void;
  onReset: () => void;
  onLogout: () => void;
};

const menuVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: -4 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.18, ease: 'easeOut' },
  },
  exit: { opacity: 0, scale: 0.95, y: -4 },
};

export default function ViewMode({ nick, id, isAnonymous, onEdit, onReset, onLogout }: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="w-full flex items-start gap-4 relative">
      <div className="w-16 h-16 rounded-full bg-neutral-700 flex items-center justify-center hover:bg-neutral-600 transition">
        <User style={{ minWidth: 64 }} size={24} />
      </div>
      <div className="flex flex-col justify-center">
        <h2 className="text-lg font-semibold text-neutral-100">
          {!isAnonymous ? nick : nick || ''}
        </h2>
        <span className="text-xs text-neutral-500">{id}</span>
        {isAnonymous && (
          <span className="text-xs text-red-500">
            Nie ma przypisanego email oraz hasla, po wylogowaniu nie zalogujesz sie ponownie.
          </span>
        )}
      </div>
      <div className="ml-auto relative" ref={menuRef}>
        <button
          onClick={() => setOpen((prev) => !prev)}
          className="cursor-pointer w-10 h-10 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center transition"
        >
          <MoreVertical
            size={18}
            className={`transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] ${
              open ? 'rotate-90' : 'rotate-0'
            }`}
          />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute right-0 mt-2 w-44 rounded-xl bg-neutral-900 border border-neutral-700 shadow-lg overflow-hidden z-50 origin-top-right"
            >
              <MenuItem
                icon={<Edit2 size={14} />}
                label="Profile"
                onClick={() => {
                  setOpen(false);
                  onEdit();
                }}
              />
              <MenuItem
                icon={<Key size={14} />}
                label="Password"
                onClick={() => {
                  setOpen(false);
                  onReset();
                }}
              />
              <MenuItem
                icon={<LogOut size={14} />}
                label="Logout"
                danger
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`cursor-pointer w-full flex items-center gap-2 px-4 py-2 text-sm transition ${
        danger ? 'text-red-500 hover:bg-red-500/10' : 'text-neutral-200 hover:bg-neutral-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
