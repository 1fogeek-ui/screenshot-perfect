import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { AUTH_DISABLED } from "./config";

export type AccessStatus = "pending" | "approved" | "rejected";
export interface CurrentProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  status: AccessStatus;
  isAdmin: boolean;
  isManager: boolean;
  /** Admins and managers: may approve people and manage teams. */
  canManage: boolean;
}
/** Roles stored in user_roles. "manager" was added after the generated types, hence the string compare. */
export type AppRole = "admin" | "manager" | "user";

export const currentProfileQuery = queryOptions({
  queryKey: ["current-profile"],
  queryFn: async (): Promise<CurrentProfile | null> => {
    if (AUTH_DISABLED) {
      return {
        id: "demo-user",
        email: "demo@worky.local",
        fullName: "Demo Admin",
        avatarUrl: null,
        status: "approved",
        isAdmin: true,
        isManager: false,
        canManage: true,
      };
    }
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return null;
    const [{ data: profile, error }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);
    if (error) throw error;
    const names = (roles ?? []).map((r) => r.role as string);
    const isAdmin = names.includes("admin");
    const isManager = names.includes("manager");
    return {
      id: user.id,
      email: profile?.email ?? user.email ?? "",
      fullName: profile?.full_name ?? null,
      avatarUrl: profile?.avatar_url ?? null,
      status: profile?.status ?? "pending",
      isAdmin,
      isManager,
      canManage: isAdmin || isManager,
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

export const allRolesQuery = queryOptions({
  queryKey: ["all-roles"],
  queryFn: async () => {
    const { data, error } = await supabase.from("user_roles").select("user_id, role");
    if (error) throw error;
    const byUser: Record<string, AppRole[]> = {};
    for (const row of data) (byUser[row.user_id] ??= []).push(row.role as string as AppRole);
    return byUser;
  },
});
