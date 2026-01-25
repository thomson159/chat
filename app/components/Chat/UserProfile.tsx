import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth';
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
  const [mode, setMode] = useState<'view' | 'edit' | 'reset'>('view');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setEditNick(user?.displayName ?? '');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  const saveProfile = () => setMode('view');

  const { addNotification } = useNotificationStore();

  const resetPassword = () => {
    if (password.length < 6 || confirmPassword.length < 6) {
      setPasswordError('Hasło musi mieć minimum 6 znaków');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Hasła nie są takie same');
      return;
    }

    addNotification({
      message: `Hasło zostało zmienione pomyślnie.`,
      type: 'success',
      duration: 3000,
    });

    setPasswordError('');
    setPassword('');
    setConfirmPassword('');
    setMode('view');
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
      addNotification({
        message: 'Logout successful.',
        type: 'success',
        duration: 3000,
      });
      setMode('view');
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
        return (
          <></>
        );

      case 'edit':
        return (
          <EditMode
            nick={editNick}
            email={email}
            emailVerified={emailVerified}
            phone={phoneNumber}
            onNickChange={setEditNick}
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
            error={passwordError}
            onPasswordChange={setPassword}
            onConfirmPasswordChange={setConfirmPassword}
            onCancel={() => setMode('view')}
            onSave={resetPassword}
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
        onEdit={() => setMode('edit')}
        onReset={() => setMode('reset')}
        onLogout={() => setShowLogoutConfirm(true)}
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
