import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  getAuth,
  onAuthStateChanged,
  type User,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { LogoutConfirmModal } from './Modal';
import GuestActions from './GuestActions';
import ViewMode from './ViewMode';
import EditMode from './EditMode';
import ResetMode from './ResetMode';
import { useNotificationStore } from './useNotificationStore';

export default function UserProfile() {
  const auth = getAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editNick, setEditNick] = useState('');
  const [localEditNick, setLocalEditNick] = useState('');
  const [mode, setMode] = useState<'view' | 'edit' | 'reset'>('view');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setEditNick(user?.displayName ?? '');
      setLocalEditNick(user?.displayName ?? '');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const saveProfile = () => {
    setMode('view');
  };

  const { addNotification } = useNotificationStore();

  const onCurrentPasswordChange = (value: string) => {
    setCurrentPassword(value);
  };

  const resetPassword = async () => {
    if (isResetting) return;

    if (!currentUser?.email) {
      setPasswordError('No email associated with this account.');
      return;
    }

    if (password.length < 6 || confirmPassword.length < 6) {
      setPasswordError('Hasło musi mieć minimum 6 znaków');
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError('Hasła nie są takie same');
      return;
    }

    if (currentPassword.length <= 0) {
      setPasswordError('Obecne haslo nie może być puste');
      return;
    }

    if (password === currentPassword) {
      setPasswordError('Nowe hasło nie może być takie samo jak obecne');
      return;
    }

    try {
      setIsResetting(true);

      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, password);

      addNotification({
        message: `Hasło zostało zmienione pomyślnie.`,
        type: 'success',
        duration: 3000,
      });

      setPasswordError('');
      setPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
      setMode('view');
    } catch (err) {
      addNotification({
        message: `Błąd podczas zmiany hasła`,
        type: 'error',
        duration: 3000,
      });
      setPasswordError(
        err instanceof Error
          ? err.message.includes('wrong-password')
            ? 'Obecne hasło jest nieprawidłowe'
            : err.message.includes('too-many-requests')
              ? 'Zbyt wiele prób. Spróbuj ponownie później'
              : err.message
          : 'Błąd podczas zmiany hasła',
      );
    } finally {
      setIsResetting(false);
    }
  };

  const logout = async () => {
    try {
      await firebase.auth().signOut();
    } catch (err) {
      addNotification({
        message: err instanceof Error ? err.message : 'Error during logout.',
        type: 'error',
        duration: 3000,
      });
    } finally {
      window.location.reload();
    }
  };

  const renderContent = () => {
    if (loading) {
      return <div className="text-neutral-400">Ładowanie...</div>;
    }

    if (!currentUser) {
      return <GuestActions />;
    }

    const { email, emailVerified, phoneNumber } = currentUser;

    switch (mode) {
      case 'view':
        return <></>;

      case 'edit':
        return (
          <EditMode
            nick={localEditNick}
            email={email}
            emailVerified={emailVerified}
            phone={phoneNumber}
            onNickChange={setLocalEditNick}
            onCancel={() => setMode('view')}
            onSave={saveProfile}
          />
        );

      case 'reset':
        return (
          <ResetMode
            email={email}
            password={password}
            confirmPassword={confirmPassword}
            currentPassword={currentPassword}
            error={passwordError}
            onPasswordChange={setPassword}
            onConfirmPasswordChange={setConfirmPassword}
            onCurrentPasswordChange={onCurrentPasswordChange}
            onCancel={() => {
              setMode('view');
              setPasswordError('');
              setPassword('');
              setConfirmPassword('');
              setCurrentPassword('');
            }}
            onSave={resetPassword}
            isLoading={isResetting}
          />
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl p-6 flex flex-col items-center gap-4"
    >
      <ViewMode
        nick={editNick}
        id={currentUser?.uid}
        isAnonymous={currentUser?.isAnonymous}
        onEdit={() => {
          setMode('edit');
          setPasswordError('');
          setPassword('');
          setConfirmPassword('');
          setCurrentPassword('');
        }}
        onReset={() => setMode('reset')}
        onLogout={() => {
          setPasswordError('');
          setPassword('');
          setConfirmPassword('');
          setCurrentPassword('');
          setShowLogoutConfirm(true);
        }}
      />
      {renderContent()}
      <LogoutConfirmModal
        isOpen={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          logout();
        }}
      />
    </motion.div>
  );
}
