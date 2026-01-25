import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  getAuth,
  onAuthStateChanged,
  type User,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile,
  deleteUser,
} from 'firebase/auth';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  deleteDoc,
} from 'firebase/firestore';

import { LogoutConfirmModal } from './Modal';
import GuestActions from './GuestActions';
import ViewMode from './ViewMode';
import EditMode from './EditMode';
import ResetMode from './ResetMode';
import { useNotificationStore } from './useNotificationStore';

export default function UserProfile() {
  const auth = getAuth();
  const db = getFirestore();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [editNick, setEditNick] = useState('');
  const [mode, setMode] = useState<'view' | 'edit' | 'reset'>('view');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // 🗑 delete flow
  const [deleteStep, setDeleteStep] = useState<0 | 1 | 2>(0);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const { addNotification } = useNotificationStore();

  // ---------------------------------------
  // 🔥 Load user + Firestore profile
  // ---------------------------------------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          await setDoc(userRef, {
            displayName: user.displayName ?? '',
            email: user.email,
            createdAt: serverTimestamp(),
          });
        } else {
          const data = snap.data();
          setEditNick(data?.displayName ?? user.displayName ?? '');
        }
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, db]);

  // ---------------------------------------
  // 💾 Save profile
  // ---------------------------------------
  const saveProfile = async () => {
    if (!currentUser) return;

    try {
      await updateProfile(currentUser, {
        displayName: editNick,
      });

      const userRef = doc(db, 'users', currentUser.uid);
      await setDoc(
        userRef,
        {
          displayName: editNick,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      addNotification({
        message: 'Profil zapisany',
        type: 'success',
        duration: 3000,
      });

      setMode('view');
    } catch {
      addNotification({
        message: 'Błąd zapisu profilu',
        type: 'error',
        duration: 3000,
      });
    }
  };

  // ---------------------------------------
  // 🔐 Password reset
  // ---------------------------------------
  const resetPassword = async () => {
    if (!currentUser?.email) return;

    if (password.length < 6 || confirmPassword.length < 6) {
      setPasswordError('Hasło musi mieć minimum 6 znaków');
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError('Hasła nie są takie same');
      return;
    }

    if (!currentPassword) {
      setPasswordError('Obecne hasło nie może być puste');
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
      );

      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, password);

      addNotification({
        message: 'Hasło zostało zmienione',
        type: 'success',
        duration: 3000,
      });

      setPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
      setPasswordError('');
      setMode('view');
    } catch (err) {
      setPasswordError('Nieprawidłowe obecne hasło');
    }
  };

  // ---------------------------------------
  // 🗑 DELETE ACCOUNT (final step)
  // ---------------------------------------
  const confirmDeleteAccount = async () => {
    if (!currentUser?.email) return;

    try {
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        deletePassword
      );

      await reauthenticateWithCredential(currentUser, credential);

      const userRef = doc(db, 'users', currentUser.uid);
      await deleteDoc(userRef);

      await deleteUser(currentUser);

      addNotification({
        message: 'Konto zostało trwale usunięte',
        type: 'success',
        duration: 3000,
      });

      setDeleteStep(0);
    } catch (err) {
      setDeleteError('Nieprawidłowe hasło lub błąd usuwania konta');
    }
  };

  // ---------------------------------------
  // 🚪 Logout
  // ---------------------------------------
  const logout = async () => {
    await firebase.auth().signOut();
    setMode('view');
  };

  // ---------------------------------------
  // 🧩 Render
  // ---------------------------------------
  const renderContent = () => {
    if (loading) return <div className="text-neutral-400">Ładowanie...</div>;
    if (!currentUser) return <GuestActions />;

    const { email, emailVerified, phoneNumber } = currentUser;

    if (mode === 'edit') {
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
    }

    if (mode === 'reset') {
      return (
        <ResetMode
          email={email}
          password={password}
          confirmPassword={confirmPassword}
          currentPassword={currentPassword}
          error={passwordError}
          onPasswordChange={setPassword}
          onConfirmPasswordChange={setConfirmPassword}
          onCurrentPasswordChange={setCurrentPassword}
          onCancel={() => setMode('view')}
          onSave={resetPassword}
        />
      );
    }

    return null;
  };

  return (
    <>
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

        {/* Delete button */}
        {currentUser && (
          <button
            onClick={() => setDeleteStep(1)}
            className="text-xs text-red-400 hover:text-red-300 transition"
          >
            Usuń konto
          </button>
        )}

        {renderContent()}
      </motion.div>

      {/* LOGOUT MODAL */}
      <LogoutConfirmModal
        isOpen={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          logout();
        }}
      />

      {/* DELETE STEP 1 */}
      {deleteStep === 1 && (
        <ConfirmModal
          title="Czy na pewno chcesz usunąć konto?"
          description="Ta operacja jest nieodwracalna."
          confirmLabel="Tak, usuń"
          danger
          onCancel={() => setDeleteStep(0)}
          onConfirm={() => setDeleteStep(2)}
        />
      )}

      {/* DELETE STEP 2 */}
      {deleteStep === 2 && (
        <PasswordConfirmModal
          password={deletePassword}
          error={deleteError}
          onPasswordChange={setDeletePassword}
          onCancel={() => {
            setDeleteStep(0);
            setDeletePassword('');
            setDeleteError('');
          }}
          onConfirm={confirmDeleteAccount}
        />
      )}
    </>
  );
}

/* ---------------------------------------------------------------- */
/* ---------------------- MODAL COMPONENTS -------------------------*/
/* ---------------------------------------------------------------- */

type ConfirmProps = {
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

function ConfirmModal({
  title,
  description,
  confirmLabel,
  danger,
  onCancel,
  onConfirm,
}: ConfirmProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-neutral-900 p-6 rounded-xl w-full max-w-sm flex flex-col gap-4">
        <h3 className={`text-lg font-semibold ${danger ? 'text-red-400' : ''}`}>
          {title}
        </h3>

        <p className="text-sm text-neutral-300">{description}</p>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel}>Anuluj</button>
          <button
            onClick={onConfirm}
            className={`px-3 py-1 rounded text-white ${
              danger ? 'bg-red-600' : 'bg-neutral-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

type PasswordModalProps = {
  password: string;
  error: string;
  onPasswordChange: (v: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
};

function PasswordConfirmModal({
  password,
  error,
  onPasswordChange,
  onCancel,
  onConfirm,
}: PasswordModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-neutral-900 p-6 rounded-xl w-full max-w-sm flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-red-400">
          Potwierdź usunięcie konta
        </h3>

        <input
          type="password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          placeholder="Podaj hasło"
          className="bg-neutral-800 rounded px-3 py-2 text-sm"
        />

        {error && <span className="text-xs text-red-400">{error}</span>}

        <div className="flex justify-end gap-3">
          <button onClick={onCancel}>Anuluj</button>
          <button
            disabled={!password}
            onClick={onConfirm}
            className="px-3 py-1 rounded bg-red-600 text-white disabled:opacity-40"
          >
            Usuń konto
          </button>
        </div>
      </div>
    </div>
  );
}
