import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';

export type ProfileMode = 'view' | 'edit' | 'reset';

export const resetPasswordFields = (setters: Array<(value: string) => void>) => {
  setters.forEach((set) => set(''));
};

export const useUserProfile = () => {
  const auth = getAuth();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<ProfileMode>('view');
  const [nick, setNick] = useState('');
  const [localNick, setLocalNick] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setNick(u?.displayName ?? '');
      setLocalNick(u?.displayName ?? '');
      setLoading(false);
    });

    return unsub;
  }, [auth]);

  return {
    user,
    loading,
    mode,
    setMode,
    nick,
    localNick,
    setLocalNick,
  };
};
