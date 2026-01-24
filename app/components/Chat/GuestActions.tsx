import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import 'firebase/compat/auth';
import { AuthButton } from './AuthButton';

type Tab = 'login' | 'register';

export default function GuestActions() {
  const [activeTab, setActiveTab] = useState<Tab>('login');

  const auth = firebase.auth();
  const db = firebase.firestore();

  const signInAnonymous = async () => {
    try {
      await firebase.auth().signInAnonymously();
    } catch (err) {
      console.error(err);
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);

      const user = result.user;
      const additionalInfo = result.additionalUserInfo;

      if (!user || !additionalInfo) return;

      if (additionalInfo.isNewUser) {
        await db
          .collection('users')
          .doc(user.uid)
          .set({
            email: user.email ?? null,
            displayName: user.displayName ?? 'User',
            photoURL: user.photoURL ?? null,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          });
      }
    } catch (err) {
      console.error('Google sign-in error:', err);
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
            <AuthButton label="Sign in Anonymously" onClick={signInAnonymous} variant="light" />

            <AuthButton label="Sign in with Google" onClick={signInWithGoogle} variant="dark" />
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
          />
        )}
      </AnimatePresence>
    </div>
  );
}
