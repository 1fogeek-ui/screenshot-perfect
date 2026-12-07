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
  id: number;
  name: string;
  role: string;
  department: string;
  team: string;
  manager: string;
  initials: string;
  avatar: number;
}
const people = [
  ["Fissal Benali", "Site Reliability Engineer", "Engineering", "Infrastructure / SRE", "FB"],
  ["Sarah Martin", "Product Designer", "Product & Design", "Product Design", "SM"],
  ["Thomas Dubois", "Frontend Developer", "Engineering", "Development", "TD"],
  ["Julie Bernard", "People Partner", "Operations", "IT Operations", "JB"],
  ["David Laurent", "Security Engineer", "Engineering", "Security", "DL"],
  ["Emma Petit", "Product Manager", "Product & Design", "Product Design", "EP"],
  ["Lucas Moreau", "Backend Developer", "Engineering", "Development", "LM"],
  ["Chloé Robert", "IT Specialist", "Operations", "IT Operations", "CR"],
  ["Alexandre Simon", "SRE Team Lead", "Engineering", "Infrastructure / SRE", "AS"],
  ["Léa Michel", "UX Researcher", "Product & Design", "Product Design", "LM"],
  ["Hugo Garcia", "Software Engineer", "Engineering", "Development", "HG"],
  ["Camille Roux", "Operations Lead", "Operations", "IT Operations", "CR"],
  ["Nathan Fournier", "Security Analyst", "Engineering", "Security", "NF"],
  ["Manon Girard", "Engineering Manager", "Management", "Management", "MG"],
  ["Louis André", "Cloud Engineer", "Engineering", "Infrastructure / SRE", "LA"],
  ["Inès Lefebvre", "Visual Designer", "Product & Design", "Product Design", "IL"],
  ["Arthur Mercier", "DevOps Engineer", "Engineering", "Infrastructure / SRE", "AM"],
  ["Zoé François", "Office Coordinator", "Operations", "IT Operations", "ZF"],
  ["Gabriel Legrand", "Technical Director", "Management", "Management", "GL"],
  ["Alice Gauthier", "QA Engineer", "Engineering", "Development", "AG"],
];
export const employees: Employee[] = people.map((p, index) => ({
  id: index + 1,
  name: p[0] ?? "",
  role: p[1] ?? "",
  department: p[2] ?? "",
  team: p[3] ?? "",
  manager: p[3] === "Infrastructure / SRE" ? "Alexandre Simon" : "Manon Girard",
  initials: p[4] ?? "",
  avatar: index % 8,
}));
export interface ScheduleEntry {
  status: Status;
  location: string;
  message: string;
}
export type Schedule = Record<string, ScheduleEntry>;
export const entryKey = (id: number, day: Date | string) =>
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
          ? (todayStatuses[employee.id - 1] ?? "office")
          : ((["office", "remote", "office", "remote", "office", "holiday", "trip"] as Status[])[
              (employee.id + offset + 14) % 7
            ] ?? "office");
      schedule[entryKey(employee.id, day)] = {
        status,
        location: statuses[status].location,
        message: employee.id === 2 ? "Happy to catch up over a coffee ☕" : "",
      };
    }
  }
  return schedule;
}
export function updateSchedule(
  schedule: Schedule,
  employeeId: number,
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
export const teamNames = [...new Set(employees.map((e) => e.team))];
export const departments = [...new Set(employees.map((e) => e.department))];
