import { createContext, useContext, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addTeam,
  assignMember,
  countMoods,
  createDemoMoods,
  createDemoSchedule,
  createDirectory,
  dateKey,
  initialsOf,
  removeMember,
  removeTeam,
  setManager,
  TODAY,
  updateEmployee,
  updateSchedule,
  type Directory,
  type Employee,
  type Mood,
  type MoodCounts,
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
  setManagerRemote,
  updateProfileRemote,
} from "./remote";
import { AUTH_DISABLED } from "@/lib/auth/config";
import type { CurrentProfile } from "@/lib/auth/profile";

/** In demo mode the signed-in person is the first fictional employee. */
const DEMO_ME_ID = "1";
/** The day moods belong to: the real date, or the fixed demo date in demo mode. */
export const moodDay = () => (AUTH_DISABLED ? dateKey(TODAY) : dateKey(new Date()));
const EMPTY: Directory = { employees: [], teams: [] };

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
  };
}

interface TeamState {
  schedule: Schedule;
  save: (days: string[], entry: ScheduleEntry | null) => void;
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
  /** Demo mode only: fictional answers for a team. Real data comes from the database. */
  demoMoodCounts: (teamName: string) => MoodCounts;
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
  const remote = !AUTH_DISABLED;
  const queryClient = useQueryClient();
  const meId = remote ? profile.id : DEMO_ME_ID;
  const [schedule, setSchedule] = useState<Schedule>(() => (remote ? {} : createDemoSchedule()));
  // Demo mode keeps everything in memory; otherwise the database is the source of truth.
  const [localDirectory, setLocalDirectory] = useState(createDirectory);
  const remoteDirectory = useQuery({ ...directoryQuery, enabled: remote });
  const directory = remote ? (remoteDirectory.data ?? EMPTY) : localDirectory;
  const [demoMoods, setDemoMoods] = useState(createDemoMoods);
  const day = moodDay();
  const remoteMood = useQuery({ ...myMoodQuery(day), enabled: remote });
  const myMood = (remote ? remoteMood.data : demoMoods[meId]) as Mood | null | undefined;
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<string[]>(() =>
    remote
      ? []
      : [
          "Sarah is back in the Lyon office today.",
          "Infrastructure / SRE has 3 people working remotely tomorrow.",
          "David is working from Paris this week.",
        ],
  );
  const notify = (message: string) => setNotifications((previous) => [message, ...previous]);
  const nameOf = (id: string) => directory.employees.find((e) => e.id === id)?.name ?? "Someone";
  const me = directory.employees.find((e) => e.id === meId) ?? placeholderFor(profile);

  /** Applies a change in memory (demo) or in the database, then reports the outcome. */
  function apply(
    local: (d: Directory) => Directory,
    saveRemote: () => Promise<void>,
    message: string,
  ) {
    if (!remote) {
      setLocalDirectory(local);
      notify(message);
      return;
    }
    setError(null);
    saveRemote()
      .then(() => queryClient.invalidateQueries({ queryKey: directoryQuery.queryKey }))
      .then(() => notify(message))
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "The change could not be saved."),
      );
  }
  function save(days: string[], entry: ScheduleEntry | null) {
    setSchedule((previous) => updateSchedule(previous, meId, days, entry));
    notify(`Your schedule was updated for ${days.length} ${days.length === 1 ? "day" : "days"}.`);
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
        myMood: myMood ?? null,
        setMyMood: (mood) => {
          if (!remote) {
            setDemoMoods((previous) => ({ ...previous, [meId]: mood }));
            return;
          }
          setError(null);
          saveMoodRemote(meId, day, mood)
            .then(() =>
              Promise.all([
                queryClient.invalidateQueries({ queryKey: ["my-mood"] }),
                queryClient.invalidateQueries({ queryKey: ["team-vibe"] }),
              ]),
            )
            .catch((e: unknown) =>
              setError(e instanceof Error ? e.message : "Your mood could not be saved."),
            );
        },
        demoMoodCounts: (teamName) =>
          countMoods(
            directory.employees
              .filter((e) => e.team === teamName)
              .flatMap((e) => (demoMoods[e.id] ? [demoMoods[e.id] as Mood] : [])),
          ),
        updateMyProfile: (patch) =>
          apply(
            (d) => updateEmployee(d, meId, patch),
            () => updateProfileRemote(meId, patch),
            "Your profile was updated.",
          ),
        createTeam: (name, managerId) =>
          guarded(() =>
            apply(
              (d) => addTeam(d, name, managerId),
              () => createTeamRemote(directory, name, managerId),
              `Team “${name.trim()}” was created.`,
            ),
          ),
        deleteTeam: (name) =>
          guarded(() =>
            apply(
              (d) => removeTeam(d, name),
              () => deleteTeamRemote(directory, name),
              `Team “${name}” was deleted. Its members are now unassigned.`,
            ),
          ),
        addMemberToTeam: (id, team) =>
          guarded(() =>
            apply(
              (d) => assignMember(d, id, team),
              () => assignMemberRemote(directory, id, team),
              `${nameOf(id)} joined ${team}.`,
            ),
          ),
        removeMemberFromTeam: (id) =>
          guarded(() =>
            apply(
              (d) => removeMember(d, id),
              () => assignMemberRemote(directory, id, null),
              `${nameOf(id)} was removed from their team.`,
            ),
          ),
        changeManager: (team, id) =>
          guarded(() =>
            apply(
              (d) => setManager(d, team, id),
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
