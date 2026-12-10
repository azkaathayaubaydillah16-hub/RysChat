import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDjpXdMA5GlskmGMLqU-fRJbVm9DtiWUvw',
  authDomain: 'rysschat.firebaseapp.com',
  projectId: 'rysschat',
  storageBucket: 'rysschat.firebasestorage.app',
  messagingSenderId: '494537706424',
  appId: '1:494537706424:web:662aef0fd0e2cdab811d4d',
  measurementId: 'G-6XVQBCJFH'
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export default app;
