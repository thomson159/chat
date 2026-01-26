import { useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  type User,
} from 'firebase/auth';
import { useNotificationStore } from './useNotificationStore';

export const usePasswordReset = (user: User | null) => {
  const { addNotification } = useNotificationStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = async () => {
    if (!user?.email || loading) return;

    if (password.length < 6) {
      setError('Hasło musi mieć minimum 6 znaków');
      return;
    }

    if (password !== confirmPassword) {
      setError('Hasła nie są takie same');
      return;
    }

    if (!currentPassword) {
      setError('Obecne hasło nie może być puste');
      return;
    }

    if (password === currentPassword) {
      setError('Nowe hasło nie może być takie samo jak obecne');
      return;
    }

    try {
      setLoading(true);

      const credential = EmailAuthProvider.credential(user.email, currentPassword);

      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, password);

      addNotification({
        message: 'Hasło zostało zmienione pomyślnie.',
        type: 'success',
        duration: 3000,
      });

      setPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
      setError('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.includes('wrong-password')
            ? 'Obecne hasło jest nieprawidłowe'
            : 'Błąd podczas zmiany hasła'
          : 'Błąd podczas zmiany hasła',
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    password,
    confirmPassword,
    currentPassword,
    error,
    loading,
    setPassword,
    setConfirmPassword,
    setCurrentPassword,
    reset,
  };
};
