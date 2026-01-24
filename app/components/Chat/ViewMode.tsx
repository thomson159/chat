import { User, Edit2, Key, LogOut } from 'lucide-react';

type Props = {
  nick: string;
  id?: string;
  isAnonymous?: boolean;
  onEdit: () => void;
  onReset: () => void;
  onLogout: () => void;
};

export default function ViewMode({ nick, id, isAnonymous, onEdit, onReset, onLogout }: Props) {
  return (
    <div className="w-full flex items-start gap-4">
      <div className="w-16 h-16 rounded-full bg-neutral-700 flex items-center justify-center cursor-pointer hover:bg-neutral-600 transition">
        <User size={24} />
      </div>

      <div className="flex flex-col justify-center">
        <h2 className="text-lg font-semibold text-neutral-100">
          {!isAnonymous ? nick : nick || 'ANONYMOUS'}
        </h2>
        <span className="text-xs text-neutral-500">ID: {id}</span>
      </div>

      <div className="ml-auto flex flex-col gap-2">
        <button
          onClick={onEdit}
          className="cursor-pointer flex items-center gap-1 px-3 py-1 rounded-xl bg-neutral-800 text-neutral-100 text-sm hover:bg-neutral-700 transition"
        >
          <Edit2 size={14} />
        </button>
        <button
          onClick={onReset}
          className="cursor-pointer flex items-center gap-1 px-3 py-1 rounded-xl bg-neutral-100 text-neutral-900 text-sm hover:bg-white transition"
        >
          <Key size={14} />
        </button>
        <button
          onClick={onLogout}
          className="cursor-pointer flex items-center gap-1 px-3 py-1 rounded-xl bg-red-600 text-neutral-100 text-sm hover:bg-red-500 transition"
        >
          <LogOut size={14} />
        </button>
      </div>
    </div>
  );
}
