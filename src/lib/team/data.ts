import type { Country } from "./holidays";
import { addDays, format, startOfDay } from "date-fns";

/** Today, in the visitor's own time zone. */
export const TODAY = startOfDay(new Date());
export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const statuses = {
  office: { label: "Office", location: "Office", icon: "building", tone: "office" },
  remote: { label: "Remote", location: "Home", icon: "laptop", tone: "remote" },
  holiday: { label: "Holiday", location: "On holiday", icon: "sun", tone: "holiday" },
  absence: { label: "Absent", location: "Away", icon: "door", tone: "absence" },
  trip: { label: "Business trip", location: "Business trip", icon: "plane", tone: "trip" },
  other: { label: "Other location", location: "Other location", icon: "pin", tone: "trip" },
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
  /** Country whose public holidays apply to this person (null = none shown). */
  country: Country | null;
}
export interface ScheduleEntry {
  status: Status;
  location: string;
  message: string;
}
export type Schedule = Record<string, ScheduleEntry>;
export const entryKey = (id: string, day: Date | string) =>
  `${id}:${typeof day === "string" ? day : dateKey(day)}`;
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
  /** Database id; absent until the team is saved. */
  id?: string;
  name: string;
  managerId: string | null;
}
export interface Directory {
  employees: Employee[];
  teams: Team[];
}
const norm = (value: string) => value.trim().replace(/\s+/g, " ");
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
export interface ProfilePatch {
  name?: string;
  role?: string;
  photo?: string | null;
  country?: Country | null;
}
const PERSONAL_DOMAINS = ["gmail", "googlemail", "outlook", "hotmail", "yahoo", "icloud", "live"];
/** "ada@shine.co" -> "Shine"; personal mailboxes have no company. */
export function companyFromEmail(email: string): string {
  const domain = email.split("@")[1]?.toLowerCase().split(".")[0] ?? "";
  if (!domain || PERSONAL_DOMAINS.includes(domain)) return "";
  return domain.charAt(0).toUpperCase() + domain.slice(1);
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

/** The next `count` Monday–Friday days, starting at `from` (included when it is a working day). */
export function workingDaysFrom(from: Date, count: number, skipFirst = false): Date[] {
  const result: Date[] = [];
  let day = skipFirst ? addDays(from, 1) : from;
  while (result.length < count) {
    if (day.getDay() !== 0 && day.getDay() !== 6) result.push(day);
    day = addDays(day, 1);
  }
  return result;
}
