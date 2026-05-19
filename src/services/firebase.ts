import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// PASTE YOUR FIREBASE CONFIG HERE (from console.firebase.google.com → Project Settings → Your apps)
const FIREBASE_CONFIG = {
  apiKey:            'PASTE_API_KEY_HERE',
  authDomain:        'PASTE_PROJECT_ID.firebaseapp.com',
  projectId:         'PASTE_PROJECT_ID',
  storageBucket:     'PASTE_PROJECT_ID.appspot.com',
  messagingSenderId: 'PASTE_SENDER_ID',
  appId:             'PASTE_APP_ID',
};

export function isFirebaseConfigured() {
  return FIREBASE_CONFIG.apiKey !== 'PASTE_API_KEY_HERE';
}

let app: ReturnType<typeof initializeApp> | null = null;
let db: ReturnType<typeof getFirestore> | null = null;

export function getDB() {
  if (!isFirebaseConfigured()) return null;
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);
  }
  return db;
}
