import { addDays, format, startOfWeek } from "date-fns";

export const TODAY = new Date(2026, 11, 7);
export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const statuses = {
  office: { label: "Office", location: "Lyon office", icon: "building", tone: "office" },
  remote: { label: "Remote", location: "Home", icon: "laptop", tone: "remote" },
  holiday: { label: "Holiday", location: "On holiday", icon: "sun", tone: "holiday" },
  absence: { label: "Absent", location: "Away", icon: "coffee", tone: "absence" },
  trip: { label: "Business trip", location: "Paris", icon: "plane", tone: "trip" },
  other: { label: "Other location", location: "Coworking space", icon: "pin", tone: "trip" },
  unavailable: {
    label: "Unavailable",
    location: "Unavailable",
    icon: "minus",
    tone: "unavailable",
  },
} as const;
export type Status = keyof typeof statuses;
export interface Employee {
  id: string;
  name: string;
  role: string;
  team: string;
  initials: string;
  avatar: number;
  email: string;
  company: string;
  /** Uploaded or Google photo (URL or data URL). When null, the illustrated avatar is shown. */
  photo: string | null;
}
const people = [
  ["Fissal Benali", "Site Reliability Engineer", "Infrastructure / SRE", "FB"],
  ["Sarah Martin", "Product Designer", "Product Design", "SM"],
  ["Thomas Dubois", "Frontend Developer", "Development", "TD"],
  ["Julie Bernard", "People Partner", "IT Operations", "JB"],
  ["David Laurent", "Security Engineer", "Security", "DL"],
  ["Emma Petit", "Product Manager", "Product Design", "EP"],
  ["Lucas Moreau", "Backend Developer", "Development", "LM"],
  ["Chloé Robert", "IT Specialist", "IT Operations", "CR"],
  ["Alexandre Simon", "SRE Team Lead", "Infrastructure / SRE", "AS"],
  ["Léa Michel", "UX Researcher", "Product Design", "LM"],
  ["Hugo Garcia", "Software Engineer", "Development", "HG"],
  ["Camille Roux", "Operations Lead", "IT Operations", "CR"],
  ["Nathan Fournier", "Security Analyst", "Security", "NF"],
  ["Manon Girard", "Engineering Manager", "Management", "MG"],
  ["Louis André", "Cloud Engineer", "Infrastructure / SRE", "LA"],
  ["Inès Lefebvre", "Visual Designer", "Product Design", "IL"],
  ["Arthur Mercier", "DevOps Engineer", "Infrastructure / SRE", "AM"],
  ["Zoé François", "Office Coordinator", "IT Operations", "ZF"],
  ["Gabriel Legrand", "Technical Director", "Management", "GL"],
  ["Alice Gauthier", "QA Engineer", "Development", "AG"],
];
export const employees: Employee[] = people.map((p, index) => ({
  id: String(index + 1),
  name: p[0] ?? "",
  role: p[1] ?? "",
  team: p[2] ?? "",
  initials: p[3] ?? "",
  avatar: index % 8,
  email: "",
  company: "",
  photo: null,
}));
export interface ScheduleEntry {
  status: Status;
  location: string;
  message: string;
}
export type Schedule = Record<string, ScheduleEntry>;
export const entryKey = (id: string, day: Date | string) =>
  `${id}:${typeof day === "string" ? day : dateKey(day)}`;
const todayStatuses: Status[] = [
  "office",
  "office",
  "remote",
  "holiday",
  "trip",
  "office",
  "remote",
  "office",
  "office",
  "remote",
  "remote",
  "office",
  "absence",
  "office",
  "remote",
  "holiday",
  "remote",
  "office",
  "trip",
  "remote",
];
export function createDemoSchedule(): Schedule {
  const schedule: Schedule = {};
  const monday = startOfWeek(TODAY, { weekStartsOn: 1 });
  for (const employee of employees) {
    for (let offset = -14; offset < 45; offset++) {
      const day = addDays(monday, offset);
      if (day.getDay() === 0 || day.getDay() === 6) continue;
      const status =
        offset === 0
          ? (todayStatuses[Number(employee.id) - 1] ?? "office")
          : ((["office", "remote", "office", "remote", "office", "holiday", "trip"] as Status[])[
              (Number(employee.id) + offset + 14) % 7
            ] ?? "office");
      schedule[entryKey(employee.id, day)] = {
        status,
        location: statuses[status].location,
        message: employee.id === "2" ? "Happy to catch up over a coffee ☕" : "",
      };
    }
  }
  return schedule;
}
export function updateSchedule(
  schedule: Schedule,
  employeeId: string,
  days: string[],
  entry: ScheduleEntry | null,
): Schedule {
  const updated = { ...schedule };
  for (const day of days) {
    const key = entryKey(employeeId, day);
    if (entry) updated[key] = { ...entry };
    else delete updated[key];
  }
  return updated;
}

export interface Team {
  /** Database id; absent for the session-only demo teams. */
  id?: string;
  name: string;
  managerId: string | null;
}
export interface Directory {
  employees: Employee[];
  teams: Team[];
}
const seedManagers: Record<string, string> = { "Infrastructure / SRE": "9" };
const DEFAULT_MANAGER_ID = "14";
export function createDirectory(): Directory {
  const teams: Team[] = [];
  for (const e of employees) {
    if (teams.some((t) => t.name === e.team)) continue;
    teams.push({
      name: e.team,
      managerId: seedManagers[e.team] ?? DEFAULT_MANAGER_ID,
    });
  }
  return {
    employees: employees.map((e) => ({ ...e })),
    teams,
  };
}
const norm = (value: string) => value.trim().replace(/\s+/g, " ");
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const initialsOf = (name: string) =>
  norm(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
export function managerOf(directory: Directory, employee: Employee): Employee | null {
  const team = directory.teams.find((t) => t.name === employee.team);
  if (!team || team.managerId === null || team.managerId === employee.id) return null;
  return directory.employees.find((e) => e.id === team.managerId) ?? null;
}
export function isManager(directory: Directory, employee: Employee): boolean {
  return directory.teams.some((t) => t.managerId === employee.id);
}
export function assignMember(directory: Directory, id: string, teamName: string): Directory {
  const target = directory.teams.find((t) => t.name === teamName);
  if (!target) return directory;
  return {
    ...directory,
    teams: directory.teams.map((t) =>
      t.managerId === id && t.name !== teamName ? { ...t, managerId: null } : t,
    ),
    employees: directory.employees.map((e) => (e.id === id ? { ...e, team: target.name } : e)),
  };
}
export function removeMember(directory: Directory, id: string): Directory {
  return {
    ...directory,
    teams: directory.teams.map((t) => (t.managerId === id ? { ...t, managerId: null } : t)),
    employees: directory.employees.map((e) => (e.id === id ? { ...e, team: "" } : e)),
  };
}
export function addTeam(directory: Directory, name: string, managerId: string | null): Directory {
  const clean = norm(name);
  if (!clean || directory.teams.some((t) => same(t.name, clean))) return directory;
  const withTeam = {
    ...directory,
    teams: [...directory.teams, { name: clean, managerId }],
  };
  return managerId === null ? withTeam : assignMember(withTeam, managerId, clean);
}
/** Members of a removed team stay in the directory, without a team. */
export function removeTeam(directory: Directory, name: string): Directory {
  return {
    ...directory,
    teams: directory.teams.filter((t) => t.name !== name),
    employees: directory.employees.map((e) => (e.team === name ? { ...e, team: "" } : e)),
  };
}
export function setManager(directory: Directory, teamName: string, id: string | null): Directory {
  if (!directory.teams.some((t) => t.name === teamName)) return directory;
  const next = {
    ...directory,
    teams: directory.teams.map((t) => (t.name === teamName ? { ...t, managerId: id } : t)),
  };
  return id === null ? next : assignMember(next, id, teamName);
}
export interface ProfilePatch {
  name?: string;
  role?: string;
  photo?: string | null;
}
export function updateEmployee(directory: Directory, id: string, patch: ProfilePatch): Directory {
  return {
    ...directory,
    employees: directory.employees.map((e) => {
      if (e.id !== id) return e;
      const name = patch.name !== undefined && norm(patch.name) ? norm(patch.name) : e.name;
      return {
        ...e,
        name,
        initials: initialsOf(name),
        role: patch.role !== undefined && norm(patch.role) ? norm(patch.role) : e.role,
        photo: patch.photo !== undefined ? patch.photo : e.photo,
      };
    }),
  };
}
const PERSONAL_DOMAINS = ["gmail", "googlemail", "outlook", "hotmail", "yahoo", "icloud", "live"];
/** "ada@shine.co" -> "Shine"; personal mailboxes have no company. */
export function companyFromEmail(email: string): string {
  const domain = email.split("@")[1]?.toLowerCase().split(".")[0] ?? "";
  if (!domain || PERSONAL_DOMAINS.includes(domain)) return "";
  return domain.charAt(0).toUpperCase() + domain.slice(1);
}
export interface Account {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
}
/** Fills the signed-in person's entry from their Google account (name, email, photo, company). */
export function applyAccount(directory: Directory, id: string, account: Account): Directory {
  const named = account.fullName
    ? updateEmployee(directory, id, { name: account.fullName, photo: account.avatarUrl })
    : updateEmployee(directory, id, { photo: account.avatarUrl });
  return {
    ...named,
    employees: named.employees.map((e) =>
      e.id === id ? { ...e, email: account.email, company: companyFromEmail(account.email) } : e,
    ),
  };
}

// ---------------------------------------------------------------------------
// Team weather: a daily mood per person, shown only as a team-level reading.
// ---------------------------------------------------------------------------
export const moods = {
  motivated: { label: "Motivated", emoji: "🚀", positivity: 0.8, energy: 1 },
  happy: { label: "Happy", emoji: "😊", positivity: 1, energy: 0.7 },
  focus: { label: "Focus mode", emoji: "🎧", positivity: 0.4, energy: 0.8 },
  calm: { label: "Calm", emoji: "🌿", positivity: 0.6, energy: 0.3 },
  tired: { label: "Tired", emoji: "🥱", positivity: -0.4, energy: 0.1 },
  stressed: { label: "Stressed", emoji: "😵", positivity: -0.7, energy: 0.8 },
  sick: { label: "Not well", emoji: "🤒", positivity: -0.8, energy: 0 },
} as const;
export type Mood = keyof typeof moods;
export const moodKeys = Object.keys(moods) as Mood[];
export type MoodCounts = Partial<Record<Mood, number>>;
/** Below this many answers nothing is shown, so nobody can be singled out. */
export const MIN_VIBE_RESPONSES = 3;

export type VibeKind = "waiting" | "buzzing" | "flow" | "focus" | "mixed" | "breather";
export interface Vibe {
  kind: VibeKind;
  title: string;
  emoji: string;
  tip: string;
  responses: number;
  members: number;
  /** 0–100, from calm to charged. */
  energy: number;
  /** 0–100, from heavy to bright. */
  positivity: number;
}
const share = (counts: MoodCounts, keys: Mood[], total: number) =>
  keys.reduce((sum, key) => sum + (counts[key] ?? 0), 0) / total;

/** Turns today's answers into the team's weather. Pure, so the rules can be tested. */
export function computeVibe(counts: MoodCounts, members: number): Vibe {
  const responses = moodKeys.reduce((sum, key) => sum + (counts[key] ?? 0), 0);
  const base = { responses, members, energy: 0, positivity: 0 };
  if (responses < MIN_VIBE_RESPONSES) {
    return {
      ...base,
      kind: "waiting",
      title: "Forecast loading",
      emoji: "🔭",
      tip: `Needs at least ${MIN_VIBE_RESPONSES} answers today to protect everyone's privacy.`,
    };
  }
  let energy = 0;
  let positivity = 0;
  for (const key of moodKeys) {
    const n = counts[key] ?? 0;
    energy += moods[key].energy * n;
    positivity += moods[key].positivity * n;
  }
  energy /= responses;
  positivity /= responses;
  const shaped = {
    ...base,
    energy: Math.round(energy * 100),
    positivity: Math.round(((positivity + 1) / 2) * 100),
  };
  if (share(counts, ["focus"], responses) >= 0.5) {
    return {
      ...shaped,
      kind: "focus",
      title: "Deep focus",
      emoji: "🌙",
      tip: "Heads down. Keep meetings and pings for later.",
    };
  }
  if (share(counts, ["tired", "stressed", "sick"], responses) >= 0.4) {
    return {
      ...shaped,
      kind: "breather",
      title: "Needs a breather",
      emoji: "🌧",
      tip: "Lighten the load today and take a moment to check in.",
    };
  }
  if (positivity >= 0.6 && energy >= 0.6) {
    return {
      ...shaped,
      kind: "buzzing",
      title: "Buzzing",
      emoji: "☀️",
      tip: "Great moment to kick off something ambitious.",
    };
  }
  if (positivity >= 0.45) {
    return {
      ...shaped,
      kind: "flow",
      title: "Easy flow",
      emoji: "🌤",
      tip: "A steady, friendly day. Good for planning and catching up.",
    };
  }
  return {
    ...shaped,
    kind: "mixed",
    title: "Mixed weather",
    emoji: "⛅",
    tip: "A bit of everything. Keep things light and flexible.",
  };
}

/** Demo-only: fictional answers so the weather card has something to show. */
export function createDemoMoods(): Record<string, Mood> {
  const cycle: Mood[] = ["happy", "motivated", "focus", "calm", "happy", "tired", "motivated"];
  const result: Record<string, Mood> = {};
  for (const e of employees) {
    if (Number(e.id) % 4 !== 0) result[e.id] = cycle[Number(e.id) % cycle.length] ?? "calm";
  }
  return result;
}
export function countMoods(values: Mood[]): MoodCounts {
  const counts: MoodCounts = {};
  for (const mood of values) counts[mood] = (counts[mood] ?? 0) + 1;
  return counts;
}
