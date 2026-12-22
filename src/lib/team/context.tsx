import { createContext, useContext, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  dateKey,
  initialsOf,
  updateSchedule,
  type Directory,
  type Employee,
  type Mood,
  type ProfilePatch,
  type Schedule,
  type ScheduleEntry,
} from "./data";
import {
  assignMemberRemote,
  createTeamRemote,
  deleteTeamRemote,
  directoryQuery,
  myMoodQuery,
  saveMoodRemote,
  saveScheduleRemote,
  scheduleQuery,
  setManagerRemote,
  updateProfileRemote,
} from "./remote";
import type { CurrentProfile } from "@/lib/auth/profile";

/** The day moods belong to. */
export const moodDay = () => dateKey(new Date());
const EMPTY: Directory = { employees: [], teams: [] };
const NO_SCHEDULE: Schedule = {};

function placeholderFor(profile: CurrentProfile): Employee {
  const name = profile.fullName ?? profile.email;
  return {
    id: profile.id,
    name,
    role: "Team member",
    team: "",
    initials: initialsOf(name),
    avatar: 0,
    email: profile.email,
    company: "",
    photo: profile.avatarUrl,
    country: null,
  };
}

interface TeamState {
  schedule: Schedule;
  save: (days: string[], entry: ScheduleEntry | null) => void;
  saveMany: (changes: { days: string[]; entry: ScheduleEntry | null }[]) => void;
  notifications: string[];
  clearNotifications: () => void;
  query: string;
  setQuery: (value: string) => void;
  employees: Employee[];
  teams: Directory["teams"];
  me: Employee;
  isAdmin: boolean;
  /** Admins and managers may create teams and manage members. */
  canManageTeams: boolean;
  /** Google photo of the signed-in account, when there is one. */
  googlePhoto: string | null;
  /** Last failed save, shown as a banner until dismissed. */
  error: string | null;
  dismissError: () => void;
  myMood: Mood | null;
  setMyMood: (mood: Mood) => void;
  updateMyProfile: (patch: ProfilePatch) => void;
  createTeam: (name: string, managerId: string | null) => void;
  deleteTeam: (name: string) => void;
  addMemberToTeam: (id: string, team: string) => void;
  removeMemberFromTeam: (id: string) => void;
  changeManager: (team: string, id: string | null) => void;
}
const TeamContext = createContext<TeamState | null>(null);
export function TeamProvider({
  children,
  profile,
}: {
  children: ReactNode;
  profile: CurrentProfile;
}) {
  const queryClient = useQueryClient();
  const meId = profile.id;
  const directoryData = useQuery(directoryQuery);
  const directory = directoryData.data ?? EMPTY;
  const scheduleData = useQuery(scheduleQuery);
  const schedule = scheduleData.data ?? NO_SCHEDULE;
  const day = moodDay();
  const moodData = useQuery(myMoodQuery(day));
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);
  const notify = (message: string) => setNotifications((previous) => [message, ...previous]);
  const nameOf = (id: string) => directory.employees.find((e) => e.id === id)?.name ?? "Someone";
  const me = directory.employees.find((e) => e.id === meId) ?? placeholderFor(profile);
  const failed = (e: unknown, fallback: string) =>
    setError(e instanceof Error ? e.message : fallback);

  /** Saves a directory change in the database, refreshes the lists and reports the outcome. */
  function apply(saveRemote: () => Promise<void>, message: string) {
    setError(null);
    saveRemote()
      .then(() => queryClient.invalidateQueries({ queryKey: directoryQuery.queryKey }))
      .then(() => notify(message))
      .catch((e: unknown) => failed(e, "The change could not be saved."));
  }
  function saveMany(changes: { days: string[]; entry: ScheduleEntry | null }[]) {
    setError(null);
    // Show the change straight away, then confirm it with the database.
    queryClient.setQueryData<Schedule>(scheduleQuery.queryKey, (previous) =>
      changes.reduce(
        (current, c) => updateSchedule(current, meId, c.days, c.entry),
        previous ?? NO_SCHEDULE,
      ),
    );
    const total = changes.reduce((sum, c) => sum + c.days.length, 0);
    Promise.all(changes.map((c) => saveScheduleRemote(meId, c.days, c.entry)))
      .then(() => notify(`Your schedule was updated for ${total} ${total === 1 ? "day" : "days"}.`))
      .catch((e: unknown) => {
        failed(e, "Your schedule could not be saved.");
        void queryClient.invalidateQueries({ queryKey: scheduleQuery.queryKey });
      });
  }
  function save(days: string[], entry: ScheduleEntry | null) {
    saveMany([{ days, entry }]);
  }
  /** Team management is for admins and managers; the database enforces the same rule. */
  function guarded(action: () => void) {
    if (profile.canManage) action();
  }
  return (
    <TeamContext.Provider
      value={{
        schedule,
        save,
        saveMany,
        notifications,
        clearNotifications: () => setNotifications([]),
        query,
        setQuery,
        employees: directory.employees,
        teams: directory.teams,
        me,
        isAdmin: profile.isAdmin,
        canManageTeams: profile.canManage,
        googlePhoto: profile.avatarUrl,
        error,
        dismissError: () => setError(null),
        myMood: (moodData.data ?? null) as Mood | null,
        setMyMood: (mood) => {
          setError(null);
          queryClient.setQueryData(myMoodQuery(day).queryKey, mood);
          saveMoodRemote(meId, day, mood)
            .then(() => queryClient.invalidateQueries({ queryKey: ["team-vibe"] }))
            .catch((e: unknown) => {
              failed(e, "Your mood could not be saved.");
              void queryClient.invalidateQueries({ queryKey: ["my-mood"] });
            });
        },
        updateMyProfile: (patch) =>
          apply(() => updateProfileRemote(meId, patch), "Your profile was updated."),
        createTeam: (name, managerId) =>
          guarded(() =>
            apply(
              () => createTeamRemote(directory, name, managerId),
              `Team “${name.trim()}” was created.`,
            ),
          ),
        deleteTeam: (name) =>
          guarded(() =>
            apply(
              () => deleteTeamRemote(directory, name),
              `Team “${name}” was deleted. Its members are now unassigned.`,
            ),
          ),
        addMemberToTeam: (id, team) =>
          guarded(() =>
            apply(() => assignMemberRemote(directory, id, team), `${nameOf(id)} joined ${team}.`),
          ),
        removeMemberFromTeam: (id) =>
          guarded(() =>
            apply(
              () => assignMemberRemote(directory, id, null),
              `${nameOf(id)} was removed from their team.`,
            ),
          ),
        changeManager: (team, id) =>
          guarded(() =>
            apply(
              () => setManagerRemote(directory, team, id),
              id === null ? `${team} has no manager.` : `${nameOf(id)} now manages ${team}.`,
            ),
          ),
      }}
    >
      {children}
    </TeamContext.Provider>
  );
}
export function useTeam() {
  const context = useContext(TeamContext);
  if (!context) throw new Error("TeamProvider is required");
  return context;
}
