import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import 'firebase/compat/auth';
import { AuthButton } from './Refactored/AuthButton';
import { useNotificationStore } from './Refactored/hooks/useNotificationStore';

type Tab = 'login' | 'register';

export default function GuestActions() {
  const [activeTab, setActiveTab] = useState<Tab>('login');
  const [isLoading, setIsLoading] = useState(false);

  const auth = firebase.auth();
  const db = firebase.firestore();
  const { addNotification } = useNotificationStore();

  const setPublicUser = async (uid: string, displayName: string) => {
    const userRef = db.collection('publicUsers').doc(uid);
    await userRef.set({ displayName });
  };

  const handleAuthError = (message: string) => {
    addNotification({ message, type: 'error', duration: 3000 });
  };

  const signInAnonymous = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const result = await auth.signInAnonymously();
      if (result.user?.uid) {
        await setPublicUser(result.user.uid, 'Anonymous');
      }
      console.log('Anonymous sign-in result:', result);
    } catch {
      handleAuthError('An error occurred during anonymous sign-in.');
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);
      if (result.user?.uid && result.user.displayName) {
        await setPublicUser(result.user.uid, result.user.displayName);
      }
    } catch {
      handleAuthError('An error occurred during Google sign-in.');
    } finally {
      setIsLoading(false);
    }
  };

  const motionProps = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: 0.2 },
    className: 'flex flex-col gap-3',
  };

  return (
    <div className="w-full">
      <div className="flex mb-4 rounded-xl bg-neutral-800 p-1 relative">
        <motion.div
          layout
          className="absolute top-1 bottom-1 w-1/2 rounded-lg bg-white"
          animate={{ x: activeTab === 'login' ? '0%' : '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
        {['login', 'register'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as Tab)}
            className={`relative z-10 flex-1 py-2 text-sm font-medium cursor-pointer transition ${
              activeTab === tab ? 'text-neutral-900' : 'text-neutral-300 hover:text-white'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {activeTab === 'login' && (
          <motion.div key="login" {...motionProps}>
            <AuthButton
              label="Sign in with Google"
              onClick={signInWithGoogle}
              variant="dark"
              loading={isLoading}
            />
          </motion.div>
        )}
        {activeTab === 'register' && (
          <motion.div key="register" {...motionProps}>
            <motion.div key="register" {...motionProps}>
              <AuthButton
                label="Sign in Anonymously"
                onClick={signInAnonymous}
                variant="light"
                loading={isLoading}
              />
              <AuthButton
                label="Sign in with Google"
                onClick={signInWithGoogle}
                variant="dark"
                loading={isLoading}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
