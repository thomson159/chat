import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Edit2, Key, LogOut } from 'lucide-react';
import { LogoutConfirmModal } from './Modal';

interface UserProfileProps {
  nick?: string;
  email?: string;
  id?: number;
  isLoggedIn: boolean;
  setIsLoggedIn: (value: boolean) => void;
}

export default function UserProfile({
  nick,
  email,
  id,
  isLoggedIn,
  setIsLoggedIn,
}: UserProfileProps) {
  const [mode, setMode] = useState<'view' | 'edit' | 'reset'>('view');
  const [editNick, setEditNick] = useState<string>(nick || '');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const saveProfile = (): void => setMode('view');

  const resetPassword = (): void => {
    if (password.length < 6 || confirmPassword.length < 6) {
      setPasswordError('Hasło musi mieć minimum 6 znaków');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Hasła nie są takie same');
      return;
    }
    setPasswordError('');
    setPassword('');
    setConfirmPassword('');
    setMode('view');
  };

  const logout = (): void => {
    setIsLoggedIn(false);
    setMode('view');
  };

  const renderContent = () => {
    if (!isLoggedIn) {
      return (
        <div className="flex gap-4">
          <button className="cursor-pointer px-4 py-2 rounded-xl bg-neutral-100 text-neutral-900 font-medium hover:bg-white transition">
            Zaloguj
          </button>
          <button className="cursor-pointer px-4 py-2 rounded-xl bg-neutral-800 text-neutral-100 font-medium hover:bg-neutral-700 transition">
            Zarejestruj
          </button>
        </div>
      );
    }

    switch (mode) {
      case 'view':
        return (
          <div className="w-full flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-neutral-700 flex items-center justify-center cursor-pointer hover:bg-neutral-600 transition">
              <User size={24} />
            </div>
            <div className="flex flex-col justify-center">
              <h2 className="text-lg font-semibold text-neutral-100">{editNick}</h2>
              {id && <span className="text-xs text-neutral-500">ID: {id}</span>}
            </div>
            <div className="ml-auto flex flex-col gap-2">
              <button
                onClick={() => setMode('edit')}
                className="cursor-pointer flex items-center gap-1 px-3 py-1 rounded-xl bg-neutral-800 text-neutral-100 text-sm hover:bg-neutral-700 transition"
              >
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => setMode('reset')}
                className="cursor-pointer flex items-center gap-1 px-3 py-1 rounded-xl bg-neutral-100 text-neutral-900 text-sm hover:bg-white transition"
              >
                <Key size={14} />
              </button>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="cursor-pointer flex items-center gap-1 px-3 py-1 rounded-xl bg-red-600 text-neutral-100 text-sm hover:bg-red-500 transition"
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        );

      case 'edit':
        return (
          <div className="flex flex-col gap-3 w-full">
            <input
              value={editNick}
              onChange={(e) => setEditNick(e.target.value)}
              className="w-full bg-neutral-800 rounded-xl px-4 py-2 text-sm outline-none text-neutral-100 placeholder:text-neutral-500"
              placeholder="Nick"
            />
            {email && (
              <input
                value={email}
                disabled
                className="w-full bg-neutral-700 rounded-xl px-4 py-2 text-sm text-neutral-400 cursor-not-allowed"
              />
            )}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setMode('view')}
                className="cursor-pointer px-3 py-1 rounded-xl bg-neutral-800 text-neutral-100 text-sm hover:bg-neutral-700 transition"
              >
                Anuluj
              </button>
              <button
                onClick={saveProfile}
                className="cursor-pointer px-3 py-1 rounded-xl bg-neutral-100 text-neutral-900 text-sm hover:bg-white transition"
              >
                Zapisz
              </button>
            </div>
          </div>
        );

      case 'reset':
        return (
          <div className="flex flex-col gap-3 w-full">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nowe hasło"
              className="w-full bg-neutral-800 rounded-xl px-4 py-2 text-sm outline-none text-neutral-100 placeholder:text-neutral-500"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Powtórz hasło"
              className="w-full bg-neutral-800 rounded-xl px-4 py-2 text-sm outline-none text-neutral-100 placeholder:text-neutral-500"
            />
            {passwordError && <span className="text-xs text-red-500">{passwordError}</span>}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setMode('view')}
                className="cursor-pointer px-3 py-1 rounded-xl bg-neutral-800 text-neutral-100 text-sm hover:bg-neutral-700 transition"
              >
                Anuluj
              </button>
              <button
                onClick={resetPassword}
                className="cursor-pointer px-3 py-1 rounded-xl bg-neutral-100 text-neutral-900 text-sm hover:bg-white transition"
              >
                Zapisz
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-md bg-neutral-900 rounded-2xl shadow-xl p-6 flex flex-col items-center gap-4"
    >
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
