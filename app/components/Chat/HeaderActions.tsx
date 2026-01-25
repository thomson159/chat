import { Plus, Minus } from 'lucide-react';

export function HeaderActions({
  onAdd,
  isRemoving,
  toggleRemove,
}: {
  onAdd: () => void;
  isRemoving: boolean;
  toggleRemove: () => void;
}) {
  return (
    <div className="flex gap-2">
      <button
        onClick={onAdd}
        className="cursor-pointer p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 transition"
      >
        <Plus size={18} />
      </button>
      <button
        onClick={toggleRemove}
        className={`cursor-pointer p-2 rounded-full transition ${
          isRemoving ? 'bg-red-600 text-white' : 'bg-neutral-800 hover:bg-neutral-700'
        }`}
      >
        <Minus size={18} />
      </button>
    </div>
  );
}
