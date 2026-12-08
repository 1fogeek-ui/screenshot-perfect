import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AccessStatus = "pending" | "approved" | "rejected";
export interface CurrentProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  status: AccessStatus;
  isAdmin: boolean;
}

export const currentProfileQuery = queryOptions({
  queryKey: ["current-profile"],
  queryFn: async (): Promise<CurrentProfile | null> => {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return null;
    const [{ data: profile, error }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    if (error) throw error;
    return {
      id: user.id,
      email: profile?.email ?? user.email ?? "",
      fullName: profile?.full_name ?? null,
      avatarUrl: profile?.avatar_url ?? null,
      status: profile?.status ?? "pending",
      isAdmin: (roles ?? []).some((r) => r.role === "admin"),
    };
  },
});

export const allProfilesQuery = queryOptions({
  queryKey: ["all-profiles"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});
