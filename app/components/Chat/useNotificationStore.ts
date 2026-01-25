import { create } from 'zustand';

export interface Notification {
  id: number;
  message: string;
  type?: 'info' | 'success' | 'error';
  duration?: number; // ms
}

interface NotificationStore {
  notifications: Notification[];
  addNotification: (msg: Omit<Notification, 'id'>) => void;
  removeNotification: (id: number) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  addNotification: (notification) => {
    const id = Date.now();
    set((state) => ({
      notifications: [...state.notifications, { id, ...notification }],
    }));
    if (notification.duration) {
      setTimeout(() => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      }, notification.duration);
    }
  },
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
