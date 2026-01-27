import { FormButton } from './ResetMode';

type Notification = {
  id: string;
  displayName: string;
  createdAt: string;
};

type Props = {
  onBack: () => void;
};

const mockNotifications: Notification[] = [
  { id: '1', displayName: 'Jan Kowalski', createdAt: '2026-01-25 14:32' },
  { id: '2', displayName: 'Anna Nowak', createdAt: '2026-01-26 09:10' },
  { id: '3', displayName: 'Anna Nowak', createdAt: '2026-01-26 09:10' },
  { id: '4', displayName: 'Anna Nowak', createdAt: '2026-01-26 09:10' },
];

export default function NotificationsCenterView({ onBack }: Props) {
  return (
    <div className="p-5 flex flex-col gap-4 w-full">
      <div className="max-h-[420px] overflow-y-auto flex flex-col gap-4 pr-1">
        {mockNotifications.length === 0 && (
          <div className="text-center text-neutral-400">Empty</div>
        )}
        {mockNotifications.map((n) => (
          <div
            key={n.id}
            className="flex flex-col gap-2 p-4 rounded-xl bg-neutral-800"
          >
            <div className="flex justify-between items-center">
              <div className="font-medium text-neutral-100">
                {n.displayName}
              </div>
              <div className="text-xs text-neutral-400">
                {n.createdAt}
              </div>
            </div>
            <div className="text-sm text-neutral-300">
              Sent you a friend request
            </div>
            <div className="flex justify-end gap-2">
              <FormButton variant="secondary">Decline</FormButton>
              <FormButton variant="primary">Accept</FormButton>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <FormButton onClick={onBack} variant="secondary">
          Cancel
        </FormButton>
      </div>
    </div>
  );
}
