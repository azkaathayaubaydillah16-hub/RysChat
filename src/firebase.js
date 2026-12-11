
import { initializeApp, getApp, getApps } from 'firebase/app';

import {
  getFirestore
} from 'firebase/firestore';

import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';

// ======================================
// FIREBASE CONFIGURATION
// ======================================

const env = import.meta.env || {};

const firebaseConfig = {
  apiKey:
    env.VITE_FIREBASE_API_KEY ||
    'AIzaSyDjpXdMA5GlskmGMLqU-fRJbVm9DtiWUvw',

  authDomain:
    env.VITE_FIREBASE_AUTH_DOMAIN ||
    'rysschat.firebaseapp.com',

  projectId:
    env.VITE_FIREBASE_PROJECT_ID ||
    'rysschat',

  storageBucket:
    env.VITE_FIREBASE_STORAGE_BUCKET ||
    'rysschat.firebasestorage.app',

  messagingSenderId:
    env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    '494537706424',

  appId:
    env.VITE_FIREBASE_APP_ID ||
    '1:494537706424:web:662aef0fd0e2cdab811d4d',

  measurementId:
    env.VITE_FIREBASE_MEASUREMENT_ID ||
    'G-6XVQBCJFH'
};

// ======================================
// INITIALIZE FIREBASE
// ======================================

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// ======================================
// FIRESTORE
// ======================================

export const db = getFirestore(app);

// ======================================
// AUTHENTICATION
// ======================================

export const auth = getAuth(app);

// Simpan sesi login di browser
export const authPersistence = setPersistence(
  auth,
  browserLocalPersistence
);

// ======================================
// GOOGLE AUTH PROVIDER
// ======================================

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account'
});

googleProvider.addScope('email');
googleProvider.addScope('profile');

// ======================================
// EXPORT
// ======================================

export default app;
