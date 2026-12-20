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
  const { data: profile } = useSuspenseQuery(currentProfileQuery);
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
            {rejected ? "Access not granted" : "Waiting for activation"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {rejected
              ? "An administrator declined access for this account."
              : "Your account was created. An administrator needs to activate it before you can enter Worky."}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">{profile?.email}</p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" onClick={() => queryClient.invalidateQueries()}>
              Check again
            </Button>
            <Button variant="ghost" onClick={() => signOut(queryClient)}>
              Sign out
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
