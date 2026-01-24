type Props = {
  nick: string;
  email?: string | null;
  emailVerified?: boolean;
  onNickChange: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function EditMode({
  nick,
  email,
  emailVerified,
  onNickChange,
  onCancel,
  onSave,
}: Props) {
  return (
    <div className="flex flex-col gap-3 w-full">
      <input
        value={nick}
        onChange={(e) => onNickChange(e.target.value)}
        className="w-full bg-neutral-800 rounded-xl px-4 py-2 text-sm outline-none text-neutral-100 placeholder:text-neutral-500"
        placeholder="Nick"
      />

      <div className="flex flex-col gap-1">
        <input
          value={email || ''}
          disabled
          placeholder="Email"
          className="w-full bg-neutral-700 rounded-xl px-4 py-2 text-sm text-neutral-400 cursor-not-allowed"
        />

        <div className="flex items-center justify-between text-xs">
          {emailVerified ? (
            <span className="text-green-400">Email zweryfikowany</span>
          ) : (
            <>
              <span className="text-yellow-400">Email niezweryfikowany</span>
              <button className="cursor-pointer text-neutral-100 underline hover:text-white transition">
                Zweryfikuj email
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={onCancel}
          className="cursor-pointer px-3 py-1 rounded-xl bg-neutral-800 text-neutral-100 text-sm hover:bg-neutral-700 transition"
        >
          Anuluj
        </button>
        <button
          onClick={onSave}
          className="cursor-pointer px-3 py-1 rounded-xl bg-neutral-100 text-neutral-900 text-sm hover:bg-white transition"
        >
          Zapisz
        </button>
      </div>
    </div>
  );
}
