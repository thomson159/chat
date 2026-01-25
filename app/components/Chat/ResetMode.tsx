import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const MAX_LENGTH = 20;

export function FormInput({ type, className, onChange, ...props }: InputProps) {
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length > MAX_LENGTH) return;
    onChange?.(e);
  };

  return (
    <div className="relative w-full">
      <input
        {...props}
        type={isPassword && visible ? "text" : type}
        maxLength={MAX_LENGTH}
        onChange={handleChange}
        className={`
          w-full rounded-xl px-4 py-2 text-sm outline-none
          bg-neutral-800 text-neutral-100
          placeholder:text-neutral-500
          disabled:bg-neutral-700 disabled:text-neutral-400 disabled:cursor-not-allowed
          ${isPassword ? "pr-10" : ""}
          ${className || ""}
        `}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-100 transition"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function FormButton({
  variant = "secondary",
  className,
  disabled,
  ...props
}: ButtonProps & { disabled?: boolean }) {
  const base = "px-3 py-1 rounded-xl text-sm transition";
  const cursorClass = disabled ? "cursor-not-allowed" : "cursor-pointer";

  const variants = {
    secondary: "bg-neutral-800 text-neutral-100 hover:bg-neutral-700",
    primary: "bg-neutral-100 text-neutral-900 hover:bg-white",
  };

  return (
    <button
      {...props}
      disabled={disabled}
      className={`${base} ${cursorClass} ${variants[variant]} ${className || ""}`}
    />
  );
}

type Props = {
  password: string;
  confirmPassword: string;
  error: string;
  email?: string | null;
  onPasswordChange: (v: string) => void;
  onConfirmPasswordChange: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function ResetMode({
  password,
  confirmPassword,
  error,
  email,
  onPasswordChange,
  onConfirmPasswordChange,
  onCancel,
  onSave,
}: Props) {
  return (
    <div className="flex flex-col gap-3 w-full">
      {!email && <div className="text-xs text-red-500">Do konta musi byc przypisany adres email aby ustawic haslo.</div>}
      <div>Zmiana hasla</div>
      <FormInput
        disabled={email ? false : true}
        type="password"
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        placeholder="Nowe hasło"
      />
      <FormInput
        disabled={email ? false : true}
        type="password"
        value={confirmPassword}
        onChange={(e) => onConfirmPasswordChange(e.target.value)}
        placeholder="Powtórz hasło"
      />
      <div style={{ minHeight: 24 }}>
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
      <div className="flex justify-end gap-3">
        <FormButton onClick={onCancel}>Anuluj</FormButton>
        <FormButton disabled={email ? false : true} variant="primary" onClick={onSave}>
          Zapisz
        </FormButton>
      </div>
    </div>
  );
}
