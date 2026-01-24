type Props = {
  password: string;
  confirmPassword: string;
  error: string;
  onPasswordChange: (v: string) => void;
  onConfirmPasswordChange: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function ResetMode({
  password,
  confirmPassword,
  error,
  onPasswordChange,
  onConfirmPasswordChange,
  onCancel,
  onSave,
}: Props) {
  return (
    <div className="flex flex-col gap-3 w-full">
      <input
        type="password"
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        placeholder="Nowe hasło"
        className="w-full bg-neutral-800 rounded-xl px-4 py-2 text-sm outline-none text-neutral-100 placeholder:text-neutral-500"
      />

      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => onConfirmPasswordChange(e.target.value)}
        placeholder="Powtórz hasło"
        className="w-full bg-neutral-800 rounded-xl px-4 py-2 text-sm outline-none text-neutral-100 placeholder:text-neutral-500"
      />

      {error && <span className="text-xs text-red-500">{error}</span>}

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
