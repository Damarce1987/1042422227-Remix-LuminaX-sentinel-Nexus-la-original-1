import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

// Configuration placeholder that can be loaded dynamically or from env
const metaEnv = (import.meta as any).env || {};
const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || "mock-api-key-safe-for-preview",
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "sentinel-nexus-purifier.firebaseapp.com",
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "sentinel-nexus-purifier",
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "sentinel-nexus-purifier.appspot.com",
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: metaEnv.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef"
};

let dbInstance: any = null;

export function getSafeFirestore() {
  // If we don't have a real API key configured, avoid connecting to prevent 10-second Firestore timeouts
  if (!metaEnv.VITE_FIREBASE_API_KEY || metaEnv.VITE_FIREBASE_API_KEY === "mock-api-key-safe-for-preview") {
    return null;
  }
  try {
    // If we have custom env config or if it's running in AI Studio, try to connect
    if (!dbInstance) {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      dbInstance = getFirestore(app);
    }
    return dbInstance;
  } catch (error) {
    console.warn("Firebase failed to initialize. Falling back to LocalStorage.", error);
    return null;
  }
}

// Durable Cloud Persistence helpers with LocalStorage fallback
export async function saveResearchNote(note: {
  mya: number;
  epochName: string;
  researcher: string;
  note: string;
  timestamp: string;
  txHash: string;
  vibrationalFreq: number;
}) {
  const db = getSafeFirestore();
  if (db) {
    try {
      const colRef = collection(db, 'research_notes');
      await addDoc(colRef, note);
      return { success: true, mode: 'cloud' };
    } catch (e) {
      console.error("Error writing to Firestore:", e);
    }
  }

  // Local fallback
  const localNotes = JSON.parse(localStorage.getItem('research_notes') || '[]');
  localNotes.unshift(note);
  localStorage.setItem('research_notes', JSON.stringify(localNotes));
  return { success: true, mode: 'local' };
}

export async function getResearchNotes() {
  const db = getSafeFirestore();
  if (db) {
    try {
      const colRef = collection(db, 'research_notes');
      const q = query(colRef, orderBy('timestamp', 'desc'), limit(50));
      const querySnapshot = await getDocs(q);
      const notes: any[] = [];
      querySnapshot.forEach((doc) => {
        notes.push({ id: doc.id, ...doc.data() });
      });
      if (notes.length > 0) return notes;
    } catch (e) {
      console.error("Error reading from Firestore:", e);
    }
  }

  // Local fallback
  const localNotes = JSON.parse(localStorage.getItem('research_notes') || '[]');
  return localNotes;
}
