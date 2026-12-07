import { createContext, useContext, useState, type ReactNode } from "react";
import { createDemoSchedule, updateSchedule, type Schedule, type ScheduleEntry } from "./data";
interface TeamState {
  schedule: Schedule;
  save: (days: string[], entry: ScheduleEntry | null) => void;
  notifications: string[];
  clearNotifications: () => void;
  query: string;
  setQuery: (value: string) => void;
}
const TeamContext = createContext<TeamState | null>(null);
export function TeamProvider({ children }: { children: ReactNode }) {
  const [schedule, setSchedule] = useState(createDemoSchedule);
  const [query, setQuery] = useState("");
  const [notifications, setNotifications] = useState([
    "Sarah is back in the Lyon office today.",
    "Infrastructure / SRE has 3 people working remotely tomorrow.",
    "David is working from Paris this week.",
  ]);
  function save(days: string[], entry: ScheduleEntry | null) {
    setSchedule((previous) => updateSchedule(previous, 1, days, entry));
    setNotifications((previous) => [
      `Your schedule was updated for ${days.length} ${days.length === 1 ? "day" : "days"}.`,
      ...previous,
    ]);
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
