import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { allProfilesQuery, currentProfileQuery, type AccessStatus } from "@/lib/auth/profile";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Access requests · CrossTeamSpace" },
      { name: "description", content: "Activate colleagues who signed in to CrossTeamSpace." },
      { property: "og:title", content: "Access requests · CrossTeamSpace" },
      { property: "og:description", content: "Manage who can enter the workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(currentProfileQuery);
    if (!profile?.isAdmin) throw redirect({ to: "/dashboard" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(allProfilesQuery),
  component: AdminPage,
});

const labels: Record<AccessStatus, string> = {
  pending: "Waiting",
  approved: "Active",
  rejected: "Declined",
};

function AdminPage() {
  const { data: profiles } = useSuspenseQuery(allProfilesQuery);
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: AccessStatus }) => {
      const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: allProfilesQuery.queryKey }),
  });
  const pending = profiles.filter((p) => p.status === "pending").length;
  return (
    <main className="px-9 py-8 max-md:px-4">
      <h1 className="text-2xl font-bold">Access requests</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {pending} {pending === 1 ? "person is" : "people are"} waiting for activation.
      </p>
      <div className="panel mt-6 divide-y">
        {profiles.map((p) => (
          <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 sm:flex">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{p.full_name ?? p.email}</p>
              <p className="truncate text-xs text-muted-foreground">{p.email}</p>
            </div>
            <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium">
              {labels[p.status]}
            </span>
            <div className="col-span-2 flex shrink-0 gap-2">
              {p.status !== "approved" && (
                <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ id: p.id, status: "approved" })}>
                  <Check /> Activate
                </Button>
              )}
              {p.status !== "rejected" && (
                <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: p.id, status: "rejected" })}>
                  <X /> {p.status === "approved" ? "Revoke" : "Decline"}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
