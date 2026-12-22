import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Logo } from "@/components/brand/logo";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in · Workly" },
      { name: "description", content: "Sign in to Workly with your Google account." },
      { property: "og:title", content: "Sign in · Workly" },
      { property: "og:description", content: "Sign in to your team availability workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

const GOOGLE_CLIENT_ID = import.meta.env["VITE_GOOGLE_CLIENT_ID"] as string | undefined;

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (config: Record<string, unknown>) => void;
      renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

function loadGoogleScript(): Promise<GoogleIdentity> {
  const w = window as unknown as { google?: GoogleIdentity };
  if (w.google?.accounts) return Promise.resolve(w.google);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => (w.google ? resolve(w.google) : reject(new Error("no google")));
    script.onerror = () => reject(new Error("script"));
    document.head.appendChild(script);
  });
}

async function sha256Hex(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Google's own button, in a popup: the consent screen then says "Workly" instead of showing the
 * Supabase project address (which only appears with the redirect flow).
 */
function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    let cancelled = false;
    const raw = crypto.randomUUID();
    void (async () => {
      try {
        const [google, hashed] = await Promise.all([loadGoogleScript(), sha256Hex(raw)]);
        if (cancelled || !holder.current) return;
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: hashed,
          use_fedcm_for_prompt: true,
          callback: async (response: { credential: string }) => {
            const { error } = await supabase.auth.signInWithIdToken({
              provider: "google",
              token: response.credential,
              nonce: raw,
            });
            if (error) onError("La connexion avec Google n’a pas abouti. Veuillez réessayer.");
            else void navigate({ to: "/dashboard" });
          },
        });
        google.accounts.id.renderButton(holder.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          locale: "fr",
          width: 280,
        });
      } catch {
        onError("Google n’a pas pu être chargé. Vérifiez votre connexion.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate, onError]);
  return <div ref={holder} className="mt-7 flex min-h-11 justify-center" />;
}

function AuthPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function signIn() {
    setBusy(true);
    setError(null);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (oauthError) {
      setError("La connexion avec Google n’a pas abouti. Veuillez réessayer.");
      setBusy(false);
    }
    // On success the browser is redirected to Google, then back to /dashboard.
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="panel w-full max-w-sm p-8 text-center">
        <h1 className="mb-1 flex justify-center">
          <Logo height={44} />
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Connectez-vous avec votre compte Google. Les nouveaux comptes sont approuvés par un
          administrateur.
        </p>
        {GOOGLE_CLIENT_ID ? (
          <GoogleButton onError={setError} />
        ) : (
          <button
            type="button"
            onClick={signIn}
            disabled={busy}
            className="mt-7 flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] disabled:opacity-60"
          >
            <GoogleLogo />
            Continuer avec Google
          </button>
        )}
        {error && <p className="mt-4 text-xs text-absence-ink">{error}</p>}
      </div>
    </main>
  );
}
