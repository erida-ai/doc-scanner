import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD4XelDCsfhOa8acZ2qhuldAqyDvPKbUaI",
  authDomain: "nosql-doc-scanner.firebaseapp.com",
  projectId: "nosql-doc-scanner",
  storageBucket: "nosql-doc-scanner.firebasestorage.app",
  messagingSenderId: "171791220244",
  appId: "1:171791220244:web:1f3e79e32ba4c1780c3101",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// hd hint not set — multiple domains allowed (erida.ai, uni-sofia.eu)
