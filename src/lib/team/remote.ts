import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { addDays } from "date-fns";
import {
  TODAY,
  companyFromEmail,
  dateKey,
  entryKey,
  initialsOf,
  type Directory,
  type Employee,
  type Schedule,
  type ScheduleEntry,
  type Status,
  type Team,
} from "./data";

/**
 * Rows as stored in Workly's own database. `teams`, `profiles.team_id` and `profiles.job_title`
 * were added after Lovable generated the typed client, so they are declared here.
 */
interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  job_title: string | null;
  team_id: string | null;
  country?: string | null;
  status: "pending" | "approved" | "rejected";
}
interface TeamRow {
  id: string;
  name: string;
  manager_id: string | null;
}

import { isCountry, type Country } from "./holidays";

const DEFAULT_TITLE = "Team member";

function hash(value: string) {
  let h = 0;
  for (const char of value) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

export function toDirectory(profiles: ProfileRow[], teams: TeamRow[]): Directory {
  const teamName = new Map(teams.map((t) => [t.id, t.name]));
  const employees: Employee[] = profiles.map((p) => {
    const name = p.full_name?.trim() || p.email;
    return {
      id: p.id,
      name,
      role: p.job_title?.trim() || DEFAULT_TITLE,
      team: (p.team_id && teamName.get(p.team_id)) || "",
      initials: initialsOf(name),
      avatar: hash(p.id) % 8,
      email: p.email,
      company: companyFromEmail(p.email),
      photo: p.avatar_url,
      country: isCountry(p.country) ? p.country : null,
    };
  });
  const mapped: Team[] = teams.map((t) => ({ id: t.id, name: t.name, managerId: t.manager_id }));
  return { employees, teams: mapped };
}

export const directoryQuery = queryOptions({
  queryKey: ["directory"],
  queryFn: async (): Promise<Directory> => {
    const [profiles, teams] = await Promise.all([
      supabase.from("profiles").select("*").eq("status", "approved").order("full_name"),
      supabase.from("teams").select("id, name, manager_id").order("name"),
    ]);
    if (profiles.error) throw profiles.error;
    if (teams.error) throw teams.error;
    return toDirectory(
      profiles.data as unknown as ProfileRow[],
      teams.data as unknown as TeamRow[],
    );
  },
});

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
const teamId = (directory: Directory, name: string) => {
  const id = directory.teams.find((t) => t.name === name)?.id;
  if (!id) throw new Error(`Unknown team “${name}”.`);
  return id;
};

export async function createTeamRemote(
  directory: Directory,
  name: string,
  managerId: string | null,
) {
  const { data, error } = await supabase
    .from("teams")
    .insert({ name: name.trim().replace(/\s+/g, " "), manager_id: managerId } as never)
    .select("id")
    .single();
  fail(error);
  if (managerId) {
    const created = (data as unknown as { id: string }).id;
    fail(
      (
        await supabase
          .from("profiles")
          .update({ team_id: created } as never)
          .eq("id", managerId)
      ).error,
    );
  }
  void directory;
}
export async function deleteTeamRemote(directory: Directory, name: string) {
  fail((await supabase.from("teams").delete().eq("id", teamId(directory, name))).error);
}
export async function assignMemberRemote(directory: Directory, id: string, team: string | null) {
  const previous = directory.employees.find((e) => e.id === id)?.team;
  const previousTeam = directory.teams.find((t) => t.name === previous);
  fail(
    (
      await supabase
        .from("profiles")
        .update({ team_id: team ? teamId(directory, team) : null } as never)
        .eq("id", id)
    ).error,
  );
  // Someone who leaves a team no longer manages it.
  if (previousTeam?.id && previousTeam.managerId === id && previous !== team) {
    fail(
      (
        await supabase
          .from("teams")
          .update({ manager_id: null } as never)
          .eq("id", previousTeam.id)
      ).error,
    );
  }
}
export async function setManagerRemote(directory: Directory, team: string, id: string | null) {
  const target = teamId(directory, team);
  fail(
    (
      await supabase
        .from("teams")
        .update({ manager_id: id } as never)
        .eq("id", target)
    ).error,
  );
  if (id)
    fail(
      (
        await supabase
          .from("profiles")
          .update({ team_id: target } as never)
          .eq("id", id)
      ).error,
    );
}
export async function updateProfileRemote(
  id: string,
  patch: { name?: string; role?: string; photo?: string | null; country?: Country | null },
) {
  const row: Record<string, unknown> = {};
  if (patch.name?.trim()) row["full_name"] = patch.name.trim();
  if (patch.role?.trim()) row["job_title"] = patch.role.trim();
  if (patch.photo !== undefined) row["avatar_url"] = patch.photo;
  if (patch.country !== undefined) row["country"] = patch.country;
  if (!Object.keys(row).length) return;
  fail(
    (
      await supabase
        .from("profiles")
        .update(row as never)
        .eq("id", id)
    ).error,
  );
}

export const teamOptionsQuery = queryOptions({
  queryKey: ["team-options"],
  queryFn: async (): Promise<{ id: string; name: string }[]> => {
    const { data, error } = await supabase.from("teams").select("id, name").order("name");
    if (error) throw error;
    return data as unknown as { id: string; name: string }[];
  },
});

/** Moves a person to a team (or none). They stop managing the team they leave. */
export async function setPersonTeam(id: string, teamId: string | null) {
  fail(
    (
      await supabase
        .from("profiles")
        .update({ team_id: teamId } as never)
        .eq("id", id)
    ).error,
  );
  const left = supabase
    .from("teams")
    .update({ manager_id: null } as never)
    .eq("manager_id", id);
  fail((await (teamId ? left.neq("id", teamId) : left)).error);
}

// ---- Team weather ----
export const myMoodQuery = (day: string) =>
  queryOptions({
    queryKey: ["my-mood", day],
    queryFn: async (): Promise<string | null> => {
      // Row level security only ever returns your own answer.
      const { data, error } = await supabase
        .from("moods")
        .select("mood")
        .eq("day", day)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as { mood: string } | null)?.mood ?? null;
    },
  });
export async function saveMoodRemote(userId: string, day: string, mood: string) {
  fail(
    (
      await supabase
        .from("moods")
        .upsert({ user_id: userId, day, mood } as never, { onConflict: "user_id,day" })
    ).error,
  );
}
export interface VibeReading {
  members: number;
  responses: number;
  counts: Record<string, number>;
}
export const teamVibeQuery = (teamId: string, day: string) =>
  queryOptions({
    queryKey: ["team-vibe", teamId, day],
    queryFn: async (): Promise<VibeReading> => {
      const { data, error } = await supabase.rpc("team_vibe", { _team_id: teamId, _day: day });
      if (error) throw error;
      return data as unknown as VibeReading;
    },
    refetchInterval: 60_000,
  });

// ---- Planning ----
const PAGE = 1000;
/** Window of days kept in memory: the recent past and the next few months. */
export const scheduleQuery = queryOptions({
  queryKey: ["schedule"],
  queryFn: async (): Promise<Schedule> => {
    const from = dateKey(addDays(TODAY, -30));
    const to = dateKey(addDays(TODAY, 120));
    const schedule: Schedule = {};
    // The API returns at most 1000 rows at a time, so read page after page.
    for (let offset = 0; ; offset += PAGE) {
      const { data, error } = await supabase
        .from("schedule_entries")
        .select("user_id, day, status, location, message")
        .gte("day", from)
        .lte("day", to)
        .order("day")
        .order("user_id")
        .range(offset, offset + PAGE - 1);
      if (error) throw error;
      const rows = data as unknown as {
        user_id: string;
        day: string;
        status: Status;
        location: string;
        message: string;
      }[];
      for (const row of rows) {
        schedule[entryKey(row.user_id, row.day)] = {
          status: row.status,
          location: row.location,
          message: row.message,
        };
      }
      if (rows.length < PAGE) break;
    }
    return schedule;
  },
  refetchInterval: 60_000,
});
export async function saveScheduleRemote(
  userId: string,
  days: string[],
  entry: ScheduleEntry | null,
) {
  if (!days.length) return;
  if (entry) {
    const rows = days.map((day) => ({
      user_id: userId,
      day,
      status: entry.status,
      location: entry.location,
      message: entry.message,
      updated_at: new Date().toISOString(),
    }));
    fail(
      (await supabase.from("schedule_entries").upsert(rows as never, { onConflict: "user_id,day" }))
        .error,
    );
  } else {
    fail(
      (await supabase.from("schedule_entries").delete().eq("user_id", userId).in("day", days))
        .error,
    );
  }
}

// ---- Pre-registered members ----
export interface InvitationRow {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  team_id: string | null;
  role: "user" | "manager";
  created_at: string;
}
export const invitationsQuery = queryOptions({
  queryKey: ["invitations"],
  queryFn: async (): Promise<InvitationRow[]> => {
    const { data, error } = await supabase
      .from("invitations")
      .select("id, email, first_name, last_name, job_title, team_id, role, created_at")
      .is("claimed_at", null)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data as unknown as InvitationRow[];
  },
});
export interface NewInvitation {
  email: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  teamId: string | null;
  role: "user" | "manager";
}
export async function createInvitation(input: NewInvitation, createdBy: string) {
  const { error } = await supabase.from("invitations").insert({
    email: input.email.trim().toLowerCase(),
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    job_title: input.jobTitle.trim() || null,
    team_id: input.teamId,
    role: input.role,
    created_by: createdBy,
  } as never);
  if (error) {
    // 23505 = unique violation: the email is already pre-registered.
    if ((error as { code?: string }).code === "23505") {
      throw new Error("This email is already pre-registered.");
    }
    throw new Error(error.message);
  }
}
export async function deleteInvitation(id: string) {
  fail((await supabase.from("invitations").delete().eq("id", id)).error);
}
