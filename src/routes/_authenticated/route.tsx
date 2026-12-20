import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { currentProfileQuery } from "@/lib/auth/profile";
import { AUTH_DISABLED } from "@/lib/auth/config";
import { directoryQuery } from "@/lib/team/remote";
import { signOut } from "@/lib/auth/sign-out";
import { AppShell } from "@/components/team/shell";
import { TeamProvider } from "@/lib/team/context";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    if (AUTH_DISABLED) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  loader: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(currentProfileQuery);
    // Real mode: load the team directory up front so every page opens with it.
    if (!AUTH_DISABLED && profile?.status === "approved") {
      await context.queryClient.ensureQueryData(directoryQuery);
    }
    return profile;
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { data: profile } = useSuspenseQuery({
    ...currentProfileQuery,
    // Someone who is waiting is re-checked every 10 seconds, so they get in as soon as they are approved.
    refetchInterval: (query) => (query.state.data?.status === "pending" ? 10_000 : false),
  });
  const { queryClient } = Route.useRouteContext();
  if (!profile || profile.status !== "approved") {
    const rejected = profile?.status === "rejected";
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="panel w-full max-w-md p-8 text-center">
          <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-xl bg-primary">
            {rejected ? <Sparkles size={24} /> : <Clock size={24} />}
          </span>
          <h1 className="text-xl font-bold">
            {rejected ? "Accès refusé" : "En attente d’approbation"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {rejected
              ? "Un administrateur a refusé l’accès à ce compte."
              : "Votre compte est bien créé. Un administrateur doit l’approuver avant que vous puissiez accéder à Worky."}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {rejected
              ? "An administrator declined access for this account."
              : "Your account is waiting for approval by an administrator."}
          </p>
          {profile?.email && (
            <p className="mt-4 rounded-md bg-muted px-3 py-2 text-xs font-medium">
              {profile.email}
            </p>
          )}
          {!rejected && (
            <p className="mt-4 text-[11px] text-muted-foreground">
              Cette page se met à jour toute seule dès que vous êtes approuvé(e).
            </p>
          )}
          <div className="mt-6 flex justify-center gap-2">
            {!rejected && (
              <Button variant="outline" onClick={() => queryClient.invalidateQueries()}>
                Vérifier maintenant
              </Button>
            )}
            <Button variant="ghost" onClick={() => signOut(queryClient)}>
              Se déconnecter
            </Button>
          </div>
        </div>
      </main>
    );
  }
  return (
    <TeamProvider profile={profile}>
      <AppShell profile={profile}>
        <Outlet />
      </AppShell>
    </TeamProvider>
  );
}
