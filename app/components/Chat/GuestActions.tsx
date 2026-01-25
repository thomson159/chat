import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import 'firebase/compat/auth';
import { AuthButton } from './AuthButton';
import { useNotificationStore } from './useNotificationStore';

type Tab = 'login' | 'register';

export default function GuestActions() {
  const [activeTab, setActiveTab] = useState<Tab>('login');
  const [isLoading, setIsLoading] = useState(false);

  const auth = firebase.auth();
  const db = firebase.firestore();

  const { addNotification } = useNotificationStore();

  const signInAnonymous = async () => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      await firebase.auth().signInAnonymously();
    } catch {
      addNotification({
        message: 'An error occurred during anonymous sign-in.',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    if (isLoading) return;

    try {
      setIsLoading(true);

      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);

      const userRef = db.collection('publicUsers').doc(result?.user?.uid);
      userRef.set({
        displayName: result?.user?.displayName,
      });
      // if (result?.additionalUserInfo?.isNewUser) {
      //   const userRef = db.collection('publicUsers').doc(result?.user?.uid);
      //   userRef.set({
      //     displayName: result?.user?.displayName,
      //     createdAt: firebase.firestore.FieldValue.serverTimestamp()
      //   });
      // }
    } catch {
      addNotification({
        message: 'An error occurred during anonymous sign-in.',
        type: 'error',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="flex mb-4 rounded-xl bg-neutral-800 p-1 relative">
        <motion.div
          layout
          className="absolute top-1 bottom-1 w-1/2 rounded-lg bg-white"
          animate={{ x: activeTab === 'login' ? '0%' : '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
        <button
          onClick={() => setActiveTab('login')}
          className={`cursor-pointer elative z-10 flex-1 py-2 text-sm font-medium transition ${
            activeTab === 'login' ? 'text-neutral-900' : 'text-neutral-300 hover:text-white'
          }`}
        >
          Login
        </button>
        <button
          onClick={() => setActiveTab('register')}
          className={`cursor-pointer relative z-10 flex-1 py-2 text-sm font-medium transition ${
            activeTab === 'register' ? 'text-neutral-900' : 'text-neutral-300 hover:text-white'
          }`}
        >
          Register
        </button>
      </div>
      <AnimatePresence mode="wait">
        {activeTab === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-3"
          >
            <AuthButton
              label="Sign in with Google"
              onClick={signInWithGoogle}
              variant="dark"
              loading={isLoading}
            />
          </motion.div>
        )}
        {activeTab === 'register' && (
          <motion.div
            key="register"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-3"
          >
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
        )}
      </AnimatePresence>
    </div>
  );
}
