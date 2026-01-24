export function AuthButton({
  label,
  onClick,
  variant = 'light',
}: {
  label: string;
  onClick: () => void;
  variant?: 'light' | 'dark';
}) {
  const base = 'w-full px-4 py-2 rounded-xl font-medium transition cursor-pointer';

  const styles = {
    light: 'bg-neutral-100 text-neutral-900 hover:bg-white',
    dark: 'bg-neutral-800 text-neutral-100 hover:bg-neutral-700',
  };

  return (
    <button onClick={onClick} className={`${base} ${styles[variant]}`}>
      {label}
    </button>
  );
}
