import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { AUTH_DISABLED } from "@/lib/auth/config";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in · Worky" },
      { name: "description", content: "Sign in to Worky with your Google account." },
      { property: "og:title", content: "Sign in · Worky" },
      { property: "og:description", content: "Sign in to your team availability workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async () => {
    if (AUTH_DISABLED) throw redirect({ to: "/dashboard" });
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
        queryParams: { prompt: "select_account", hd: "shine.co" },
      },
    });
    if (oauthError) {
      setError("Google sign-in didn't complete. Please try again.");
      setBusy(false);
    }
    // On success the browser is redirected to Google, then back to /dashboard.
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="panel w-full max-w-sm p-8 text-center">
        <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-xl bg-primary">
          <Sparkles size={26} />
        </span>
        <h1 className="brand text-2xl font-extrabold">Worky</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in with your Google account. New accounts are activated by an administrator.
        </p>
        <button
          type="button"
          onClick={signIn}
          disabled={busy}
          className="mt-7 flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] disabled:opacity-60"
        >
          <GoogleLogo />
          Continue with Google
        </button>
        {error && <p className="mt-4 text-xs text-absence-ink">{error}</p>}
      </div>
    </main>
  );
}
