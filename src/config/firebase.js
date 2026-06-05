import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBgu0D2YzxedfHUb0OIdpxZqbLebFM-o7U',
  authDomain: 'homteadi-pos.firebaseapp.com',
  projectId: 'homteadi-pos',
  storageBucket: 'homteadi-pos.firebasestorage.app',
  messagingSenderId: '586990309624',
  appId: '1:586990309624:web:e5a1b279559a6b9b00ab0d',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

export default app;
