import { createClient } from "@supabase/supabase-js";

/**
 * Workly's own Supabase project. Set in .env.local (local) or the host's environment variables (Vercel):
 *   VITE_WORKY_SUPABASE_URL=https://celrithpbldaefqxmjxp.supabase.co
 *   VITE_WORKY_SUPABASE_KEY=<publishable key, sb_publishable_…>
 * Only the publishable key belongs here — never a secret / service_role key.
 */
const url =
  import.meta.env["VITE_WORKY_SUPABASE_URL"] ?? "https://celrithpbldaefqxmjxp.supabase.co";
const key = import.meta.env["VITE_WORKY_SUPABASE_KEY"];

export const supabaseConfigured = Boolean(key);
if (!key && typeof window !== "undefined") {
  console.warn("Workly: VITE_WORKY_SUPABASE_KEY is not set, so sign-in and data are unavailable.");
}

// Untyped on purpose: the generated types predate the teams table and the manager role.
const browser = typeof window !== "undefined";
export const supabase = createClient(url, key ?? "missing-publishable-key", {
  auth: { persistSession: browser, autoRefreshToken: browser, detectSessionInUrl: browser },
});
