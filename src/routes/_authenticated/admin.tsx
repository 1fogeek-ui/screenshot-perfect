import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Crown, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  allProfilesQuery,
  allRolesQuery,
  currentProfileQuery,
  type AccessStatus,
} from "@/lib/auth/profile";
import { Button } from "@/components/ui/button";
import { ConfirmDelete } from "@/components/team/org-admin";
import { PreRegister } from "@/components/team/preregister";
import { directoryQuery, setPersonTeam, teamOptionsQuery } from "@/lib/team/remote";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Access requests · Workly" },
      { name: "description", content: "Activate colleagues who signed in to Workly." },
      { property: "og:title", content: "Access requests · Workly" },
      { property: "og:description", content: "Manage who can enter the workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(currentProfileQuery);
    if (!profile?.canManage) throw redirect({ to: "/dashboard" });
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(allProfilesQuery),
      context.queryClient.ensureQueryData(allRolesQuery),
      context.queryClient.ensureQueryData(teamOptionsQuery),
    ]),
  component: AdminPage,
});

const labels: Record<AccessStatus, string> = {
  pending: "Waiting",
  approved: "Active",
  rejected: "Declined",
};

function AdminPage() {
  const { data: profiles } = useSuspenseQuery(allProfilesQuery);
  const { data: roles } = useSuspenseQuery(allRolesQuery);
  const { data: me } = useSuspenseQuery(currentProfileQuery);
  const { data: teamOptions } = useSuspenseQuery(teamOptionsQuery);
  /** Team chosen for someone who is not active yet; it is applied when they are activated. */
  const [picked, setPicked] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: async ({
      id,
      status,
      teamId,
    }: {
      id: string;
      status: AccessStatus;
      teamId?: string | null;
    }) => {
      const { error } = await supabase
        .from("profiles")
        .update(teamId === undefined ? { status } : { status, team_id: teamId })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: allProfilesQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: directoryQuery.queryKey }),
      ]),
  });
  const assignTeam = useMutation({
    mutationFn: ({ id, teamId }: { id: string; teamId: string | null }) =>
      setPersonTeam(id, teamId),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: allProfilesQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: directoryQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: teamOptionsQuery.queryKey }),
      ]),
  });
  const toggleManager = useMutation({
    mutationFn: async ({ id, makeManager }: { id: string; makeManager: boolean }) => {
      // "manager" was added to the enum after the generated types were produced.
      const role = "manager" as never;
      const { error } = makeManager
        ? await supabase.from("user_roles").insert({ user_id: id, role })
        : await supabase.from("user_roles").delete().eq("user_id", id).eq("role", role);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: allRolesQuery.queryKey }),
  });
  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);
  const deleteUser = useMutation({
    mutationFn: async (id: string) => {
      // delete_user was added after the generated types were produced.
      const { error } = await supabase.rpc("delete_user" as never, { _user_id: id } as never);
      if (error) throw error;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: allProfilesQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: allRolesQuery.queryKey }),
      ]),
  });
  const pending = profiles.filter((p) => p.status === "pending").length;
  const failure = update.error ?? toggleManager.error ?? deleteUser.error ?? assignTeam.error;
  return (
    <main className="px-9 py-8 max-md:px-4">
      <h1 className="text-2xl font-bold">Access requests</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {pending} {pending === 1 ? "person is" : "people are"} waiting for activation.
      </p>
      {failure && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          That change could not be saved: {failure.message}
        </p>
      )}
      <PreRegister existingEmails={profiles.map((p) => p.email.toLowerCase())} />
      <h2 className="mt-10 text-base font-bold">Accounts</h2>
      <div className="panel mt-3 divide-y">
        {profiles.map((p) => {
          const userRoles = roles[p.id] ?? [];
          const isAdminRow = userRoles.includes("admin");
          const isManagerRow = userRoles.includes("manager");
          return (
            <div
              key={p.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 sm:flex"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.full_name ?? p.email}</p>
                <p className="truncate text-xs text-muted-foreground">{p.email}</p>
              </div>
              {(isAdminRow || isManagerRow) && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium">
                  <Crown size={11} /> {isAdminRow ? "Admin" : "Manager"}
                </span>
              )}
              <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium">
                {labels[p.status as AccessStatus]}
              </span>
              {!isAdminRow && (
                <select
                  className="form-control h-8 shrink-0 text-xs"
                  aria-label={`Team for ${p.full_name ?? p.email}`}
                  value={picked[p.id] ?? p.team_id ?? ""}
                  disabled={assignTeam.isPending}
                  onChange={(e) => {
                    const teamId = e.target.value || null;
                    if (p.status === "approved") assignTeam.mutate({ id: p.id, teamId });
                    else setPicked((previous) => ({ ...previous, [p.id]: e.target.value }));
                  }}
                >
                  <option value="">No team yet</option>
                  {teamOptions.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              )}
              <div className="col-span-2 flex shrink-0 gap-2">
                {!isAdminRow && p.status !== "approved" && (
                  <Button
                    size="sm"
                    disabled={update.isPending}
                    onClick={() =>
                      update.mutate({
                        id: p.id,
                        status: "approved",
                        teamId: (picked[p.id] ?? p.team_id ?? "") || null,
                      })
                    }
                  >
                    <Check /> Activate
                  </Button>
                )}
                {!isAdminRow && p.status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={update.isPending}
                    onClick={() => update.mutate({ id: p.id, status: "rejected" })}
                  >
                    <X /> {p.status === "approved" ? "Revoke" : "Decline"}
                  </Button>
                )}
                {me?.isAdmin && !isAdminRow && p.id !== me.id && (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${p.full_name ?? p.email}`}
                    disabled={deleteUser.isPending}
                    onClick={() => setToDelete({ id: p.id, name: p.full_name ?? p.email })}
                  >
                    <Trash2 /> Delete
                  </Button>
                )}
                {me?.isAdmin && !isAdminRow && p.status === "approved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={toggleManager.isPending}
                    onClick={() => toggleManager.mutate({ id: p.id, makeManager: !isManagerRow })}
                  >
                    <Crown /> {isManagerRow ? "Remove manager role" : "Make manager"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {toDelete && (
        <ConfirmDelete
          title={`Delete ${toDelete.name}?`}
          description="Their account, profile and roles are removed for good. If they sign in with Google again, they will arrive as a new request waiting for approval."
          onConfirm={() => deleteUser.mutate(toDelete.id)}
          onClose={() => setToDelete(null)}
        />
      )}
    </main>
  );
}
