import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

const ALLOWED_DOMAINS = ["erida.ai", "uni-sofia.eu"];
const DEV_BYPASS = import.meta.env.VITE_DEV_BYPASS_AUTH === "true";

type AuthState = "loading" | "unauthenticated" | "wrong_domain" | "authenticated";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(DEV_BYPASS ? "authenticated" : "loading");
  const [error, setError] = useState("");
  const wrongDomainRef = useRef(false);

  useEffect(() => {
    if (DEV_BYPASS) return;
    return onAuthStateChanged(auth, (u) => {
      if (!u) {
        // Keep wrong_domain visible after signOut completes
        setState(wrongDomainRef.current ? "wrong_domain" : "unauthenticated");
      } else if (!ALLOWED_DOMAINS.some(d => u.email?.endsWith(`@${d}`))) {
        wrongDomainRef.current = true;
        signOut(auth);
        setState("wrong_domain");
      } else {
        wrongDomainRef.current = false;
        setState("authenticated");
      }
    });
  }, []);

  const handleSignIn = async () => {
    setError("");
    wrongDomainRef.current = false;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!msg.includes("popup-closed")) setError("Грешка при вход. Опитай отново.");
    }
  };

  if (state === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-dark">
        <div className="w-8 h-8 border-2 border-brand-green border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (state === "authenticated") return <>{children}</>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-dark">
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(7,151,177,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col items-center gap-8 px-10 py-10 rounded-2xl border border-brand-border bg-brand-panel shadow-2xl w-full max-w-sm">
        {/* Logo */}
        <img src="/logo.webp" alt="Erida" className="h-16 w-auto" />

        <div className="text-center">
          <h1 className="text-white text-lg font-semibold tracking-tight">Дигиталният Архивар</h1>
          <p className="text-gray-400 text-sm mt-1">Вход с @erida.ai или @uni-sofia.eu акаунт</p>
        </div>

        {state === "wrong_domain" && (
          <div className="w-full rounded-lg px-4 py-3 text-sm text-red-300 bg-red-900/30 border border-red-800 text-center">
            Само <strong>@erida.ai</strong> и <strong>@uni-sofia.eu</strong> акаунти са разрешени.
          </div>
        )}

        {error && (
          <div className="w-full rounded-lg px-4 py-3 text-sm text-red-300 bg-red-900/30 border border-red-800 text-center">
            {error}
          </div>
        )}

        <button
          onClick={handleSignIn}
          className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl
                     font-semibold text-white bg-brand-green
                     hover:brightness-110 active:scale-95 transition-all"
        >
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            <path fill="none" d="M0 0h48v48H0z"/>
          </svg>
          Влез с Google
        </button>
      </div>
    </div>
  );
}
