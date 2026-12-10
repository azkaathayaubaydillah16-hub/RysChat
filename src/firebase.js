import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyDjpXdMA5GlskmGMLqU-fRJbVm9DtiWUvw',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'rysschat.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'rysschat',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'rysschat.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '494537706424',
  appId: env.VITE_FIREBASE_APP_ID || '1:494537706424:web:662aef0fd0e2cdab811d4d',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || 'G-6XVQBCJFH'
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export default app;
