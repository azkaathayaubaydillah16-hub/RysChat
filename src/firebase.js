
import { initializeApp, getApps, getApp } from 'firebase/app';

import { getFirestore } from 'firebase/firestore';

import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDjpXdMA5GlskmGMlqU-fRJbVm9DtiWUvw',
  authDomain: 'rysschat.firebaseapp.com',
  projectId: 'rysschat',
  storageBucket: 'rysschat.firebasestorage.app',
  messagingSenderId: '494537706424',
  appId: '1:494537706424:web:662aef0fd0e2cdab811d4d',
  measurementId: 'G-6XVQBQCJFH'
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);

export const authPersistence = setPersistence(
  auth,
  browserLocalPersistence
);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account'
});

googleProvider.addScope('email');
googleProvider.addScope('profile');

export default app;
