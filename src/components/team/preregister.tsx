import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Crown, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { currentProfileQuery } from "@/lib/auth/profile";
import {
  createInvitation,
  deleteInvitation,
  invitationsQuery,
  teamOptionsQuery,
  type NewInvitation,
} from "@/lib/team/remote";

const EMPTY: NewInvitation = {
  email: "",
  firstName: "",
  lastName: "",
  jobTitle: "",
  teamId: null,
  role: "user",
};
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/**
 * Prepare people before they ever sign in. When that email signs in with Google, the database approves them
 * straight away with the name, job title, team and role entered here.
 */
export function PreRegister({ existingEmails }: { existingEmails: string[] }) {
  const queryClient = useQueryClient();
  const { data: me } = useSuspenseQuery(currentProfileQuery);
  const { data: teams = [] } = useQuery(teamOptionsQuery);
  const { data: invitations = [] } = useQuery(invitationsQuery);
  const [form, setForm] = useState<NewInvitation>(EMPTY);
  const [problem, setProblem] = useState<string | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: invitationsQuery.queryKey });
  const add = useMutation({
    mutationFn: (input: NewInvitation) => createInvitation(input, me?.id ?? ""),
    onSuccess: async () => {
      setForm(EMPTY);
      setProblem(null);
      await refresh();
    },
    onError: (e: Error) => setProblem(e.message),
  });
  const remove = useMutation({ mutationFn: deleteInvitation, onSuccess: refresh });
  const teamName = (id: string | null) => teams.find((t) => t.id === id)?.name ?? "No team yet";
  const set = <K extends keyof NewInvitation>(key: K, value: NewInvitation[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!looksLikeEmail(email)) return setProblem("Enter a valid email address.");
    if (!form.firstName.trim() || !form.lastName.trim()) {
      return setProblem("First name and last name are required.");
    }
    if (existingEmails.includes(email)) {
      return setProblem("This person already has an account. Manage them in the list below.");
    }
    setProblem(null);
    add.mutate({ ...form, email });
  }

  return (
    <section className="mt-6" aria-labelledby="prereg-title">
      <h2 id="prereg-title" className="flex items-center gap-2 text-base font-bold">
        <UserPlus size={18} /> Add a member in advance
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        When they sign in with Google using this email, they get in directly, without waiting for
        approval, with the details below.
      </p>
      <form onSubmit={submit} className="panel mt-4 grid grid-cols-2 gap-4 p-5 max-sm:grid-cols-1">
        <label>
          <span className="label">First name</span>
          <input
            className="form-control w-full"
            value={form.firstName}
            maxLength={60}
            onChange={(e) => set("firstName", e.target.value)}
          />
        </label>
        <label>
          <span className="label">Last name</span>
          <input
            className="form-control w-full"
            value={form.lastName}
            maxLength={60}
            onChange={(e) => set("lastName", e.target.value)}
          />
        </label>
        <label>
          <span className="label">Email</span>
          <input
            type="email"
            className="form-control w-full"
            value={form.email}
            maxLength={120}
            onChange={(e) => set("email", e.target.value)}
          />
        </label>
        <label>
          <span className="label">Job title</span>
          <input
            className="form-control w-full"
            value={form.jobTitle}
            maxLength={80}
            onChange={(e) => set("jobTitle", e.target.value)}
          />
        </label>
        <label>
          <span className="label">Team</span>
          <select
            className="form-control w-full"
            value={form.teamId ?? ""}
            onChange={(e) => set("teamId", e.target.value || null)}
          >
            <option value="">No team yet</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        {me?.isAdmin && (
          <label>
            <span className="label">Role</span>
            <select
              className="form-control w-full"
              value={form.role}
              onChange={(e) => set("role", e.target.value as "user" | "manager")}
            >
              <option value="user">Member</option>
              <option value="manager">Manager</option>
            </select>
          </label>
        )}
        <div className="col-span-2 flex flex-wrap items-center gap-3 max-sm:col-span-1">
          <Button type="submit" disabled={add.isPending}>
            <UserPlus /> Add member
          </Button>
          {problem && (
            <p role="alert" className="text-xs text-destructive">
              {problem}
            </p>
          )}
        </div>
      </form>

      {invitations.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 text-sm font-bold">
            Waiting for their first sign-in ({invitations.length})
          </h3>
          <div className="panel divide-y">
            {invitations.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {i.first_name} {i.last_name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {i.email} · {i.job_title || "No job title"} · {teamName(i.team_id)}
                  </p>
                </div>
                {i.role === "manager" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium">
                    <Crown size={11} /> Manager
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${i.first_name} ${i.last_name}`}
                  title="Remove"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(i.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
