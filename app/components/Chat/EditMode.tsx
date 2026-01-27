import { Info } from 'lucide-react';
import { FormButton, FormInput } from './ResetMode';

type Props = {
  nick: string;
  email?: string | null;
  emailVerified?: boolean;
  onNickChange: (v: string) => void;
  onCancel: () => void;
};

export default function EditMode({ nick, email, emailVerified, onNickChange, onCancel }: Props) {
  return (
    <div className="p-5 flex flex-col gap-3 w-full">
      <div>Profile</div>
      <div className="mb-4 flex items-start gap-2 text-sm text-neutral-300">
        <Info size={14} className="mt-0.5 shrink-0 text-yellow-400" />
        <p className="mb-2 text-sm text-neutral-300">
          Display Name is public.<br />
          Email remains hidden.
        </p>
      </div>
      <FormInput
        disabled
        value={nick}
        onChange={(e) => onNickChange(e.target.value)}
        placeholder="Display Name"
      />
      <div className="flex flex-col gap-1">
        <FormInput value={email || ''} disabled placeholder="Email" />
        <div className="flex items-center justify-between text-xs mt-2" style={{ minHeight: 24 }}>
          {emailVerified ? (
            <span className="text-green-400">Email verified</span>
          ) : (
            <>
              <span className="text-yellow-400">Email unverified</span>
            </>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <FormButton onClick={onCancel}>Cancel</FormButton>
      </div>
    </div>
  );
}
