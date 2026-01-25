import { FormButton, FormInput } from "./ResetMode";

type Props = {
  nick: string;
  email?: string | null;
  emailVerified?: boolean;
  phone?: string | null;
  onNickChange: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function EditMode({
  nick,
  email,
  emailVerified,
  phone,
  onNickChange,
  onCancel,
  onSave,
}: Props) {
  return (
    <div className="flex flex-col gap-3 w-full">
      <div>
        Profil
      </div>
      <FormInput
        disabled
        value={nick}
        onChange={(e) => onNickChange(e.target.value)}
        placeholder="Nick"
      />
      <div className="flex flex-col gap-1">
        <FormInput value={email || ""} disabled placeholder="Email" />
        <div className="flex items-center justify-between text-xs mt-2" style={{ minHeight: 24 }}>
          {emailVerified ? (
            <span className="text-green-400">Email zweryfikowany</span>
          ) : (
            <>
              <span className="text-yellow-400">Email niezweryfikowany</span>
              {/* <button className="cursor-pointer text-neutral-100 underline hover:text-white transition">
                Zweryfikuj email
              </button> */}
            </>
          )}
        </div>
        {/* <FormInput className="mt-2" value={phone || ""} disabled placeholder="Phone" /> */}
      </div>
      <div className="flex justify-end gap-3">
        <FormButton onClick={onCancel}>Anuluj</FormButton>
        {/* <FormButton variant="primary" onClick={onSave}>
          Zapisz
        </FormButton> */}
      </div>
    </div>
  );
}
