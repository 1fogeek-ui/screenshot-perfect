import { useMemo } from "react";
import { addDays, format, isWeekend } from "date-fns";
import { TODAY, dateKey, entryKey, type Employee } from "@/lib/team/data";
import { useTeam } from "@/lib/team/context";
import { Avatar, StatusBadge } from "./shared";

const HORIZON = 15;

interface Away {
  employee: Employee;
  holiday: string[];
  absence: string[];
}

/** Who is on leave or absent during the next 15 days (remote and office are not listed). */
export function AwayNext15() {
  const { employees, schedule, me } = useTeam();
  const list = useMemo(() => {
    const days = Array.from({ length: HORIZON }, (_, i) => addDays(TODAY, i)).filter(
      (d) => !isWeekend(d),
    );
    const result: Away[] = [];
    for (const employee of employees) {
      const row: Away = { employee, holiday: [], absence: [] };
      for (const day of days) {
        const status = schedule[entryKey(employee.id, day)]?.status;
        if (status === "holiday") row.holiday.push(dateKey(day));
        else if (status === "absence") row.absence.push(dateKey(day));
      }
      if (row.holiday.length || row.absence.length) result.push(row);
    }
    return result.sort(
      (a, b) =>
        (a.holiday[0] ?? a.absence[0] ?? "").localeCompare(b.holiday[0] ?? b.absence[0] ?? "") ||
        a.employee.name.localeCompare(b.employee.name),
    );
  }, [employees, schedule]);
  const range = (keys: string[]) => {
    const first = keys[0];
    const last = keys.at(-1);
    if (!first || !last) return "";
    const f = format(new Date(`${first}T12:00:00`), "d MMM");
    const l = format(new Date(`${last}T12:00:00`), "d MMM");
    return first === last ? f : `${f} – ${l}`;
  };
  const count = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  return (
    <section className="mb-5 rounded-lg border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Away in the next 15 days</h2>
        <p className="text-xs text-muted-foreground">
          {format(TODAY, "d MMM")} – {format(addDays(TODAY, HORIZON - 1), "d MMM")} · leave and
          absences only
        </p>
      </div>
      {list.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Nobody is on leave or absent. Everyone is around.
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(({ employee, holiday, absence }) => (
            <div key={employee.id} className="flex items-center gap-3 rounded-md border p-2.5">
              <Avatar employee={employee} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">
                  {employee.name}
                  {employee.id === me.id ? " (you)" : ""}
                </p>
                {holiday.length > 0 && (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <StatusBadge status="holiday" small />
                    {count(holiday.length)} · {range(holiday)}
                  </p>
                )}
                {absence.length > 0 && (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <StatusBadge status="absence" small />
                    {count(absence.length)} · {range(absence)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
