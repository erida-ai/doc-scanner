import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  projectId: "erida-tools",
  appId: "1:380461089834:web:7ae127316ad0c9a1a5af53",
  storageBucket: "erida-tools.firebasestorage.app",
  apiKey: "AIzaSyCS__phnQuNqlnViwpXOZXuwZeFQAVt7ho",
  authDomain: "erida-tools.firebaseapp.com",
  messagingSenderId: "380461089834",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({ hd: "erida.ai" });
