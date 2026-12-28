import { useMemo, useState } from "react";
import { addDays, format, getDay } from "date-fns";
import { ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TODAY, dateKey, type Employee, type Status } from "@/lib/team/data";
import { useTeam } from "@/lib/team/context";
import { Avatar, StatusBadge } from "./shared";

type LeaveStatus = Extract<Status, "holiday" | "absence">;
interface Period {
  status: LeaveStatus;
  from: string;
  to: string;
  days: number;
}

const nextWorkingKey = (key: string) => {
  let d = addDays(new Date(`${key}T12:00:00`), 1);
  while (getDay(d) === 0 || getDay(d) === 6) d = addDays(d, 1);
  return dateKey(d);
};
const label = (key: string) => format(new Date(`${key}T12:00:00`), "d MMM");

export function TeamLeaves({ year, setYear }: { year: number; setYear: (year: number) => void }) {
  const { employees, schedule, me } = useTeam();
  const [team, setTeam] = useState("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const today = dateKey(TODAY);
  const teamNames = useMemo(
    () => Array.from(new Set(employees.map((e) => e.team).filter(Boolean))).sort(),
    [employees],
  );

  const rows = useMemo(() => {
    const byPerson = new Map<string, { key: string; status: LeaveStatus }[]>();
    for (const [k, entry] of Object.entries(schedule)) {
      if (entry.status !== "holiday" && entry.status !== "absence") continue;
      const i = k.indexOf(":");
      const day = k.slice(i + 1);
      if (!day.startsWith(`${year}-`)) continue;
      const id = k.slice(0, i);
      byPerson.set(id, [...(byPerson.get(id) ?? []), { key: day, status: entry.status }]);
    }
    return employees
      .filter(
        (e) =>
          (team === "all" || e.team === team) &&
          e.name.toLowerCase().includes(search.toLowerCase()),
      )
      .map((employee) => {
        const days = (byPerson.get(employee.id) ?? []).sort((a, b) => a.key.localeCompare(b.key));
        const periods: Period[] = [];
        for (const d of days) {
          const last = periods.at(-1);
          if (last && last.status === d.status && nextWorkingKey(last.to) === d.key) {
            last.to = d.key;
            last.days++;
          } else periods.push({ status: d.status, from: d.key, to: d.key, days: 1 });
        }
        const taken = days.filter((d) => d.key < today).length;
        const planned = days.length - taken;
        const next = periods.find((p) => p.to >= today);
        return { employee, periods, taken, planned, next };
      })
      .sort(
        (a, b) =>
          Number(!!b.next) - Number(!!a.next) ||
          (a.next?.from ?? "").localeCompare(b.next?.from ?? "") ||
          a.employee.name.localeCompare(b.employee.name),
      );
  }, [employees, schedule, team, search, year, today]);

  const count = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  return (
    <section>
      <div className="section-heading">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous year"
            onClick={() => setYear(year - 1)}
          >
            <ChevronLeft />
          </Button>
          <h2 className="w-16 text-center">{year}</h2>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next year"
            onClick={() => setYear(year + 1)}
          >
            <ChevronRight />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setYear(TODAY.getFullYear())}>
            This year
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              className="form-control h-9 pl-8"
              placeholder="Search a colleague"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <select
            className="form-control h-9 w-auto"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            aria-label="Team"
          >
            <option value="all">All teams</option>
            {teamNames.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="hidden grid-cols-[1fr_90px_90px_170px_28px] gap-3 border-b bg-muted/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground md:grid">
          <span>Colleague</span>
          <span>Taken</span>
          <span>Planned</span>
          <span>Next leave</span>
          <span />
        </div>
        {rows.length === 0 && (
          <p className="p-6 text-center text-xs text-muted-foreground">No colleague found.</p>
        )}
        {rows.map(({ employee, periods, taken, planned, next }) => (
          <Row
            key={employee.id}
            employee={employee}
            isMe={employee.id === me.id}
            periods={periods}
            taken={taken}
            planned={planned}
            next={next}
            open={openId === employee.id}
            toggle={() => setOpenId(openId === employee.id ? null : employee.id)}
            count={count}
          />
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Only “Holiday” and “Absent” days are counted, on working days. Remote and office days are
        not listed.
      </p>
    </section>
  );
}

function Row({
  employee,
  isMe,
  periods,
  taken,
  planned,
  next,
  open,
  toggle,
  count,
}: {
  employee: Employee;
  isMe: boolean;
  periods: Period[];
  taken: number;
  planned: number;
  next: Period | undefined;
  open: boolean;
  toggle: () => void;
  count: (n: number) => string;
}) {
  const range = (p: Period) =>
    p.from === p.to ? label(p.from) : `${label(p.from)} – ${label(p.to)}`;
  return (
    <div className="border-b last:border-b-0">
      <button
        type="button"
        onClick={toggle}
        disabled={!periods.length}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 md:grid-cols-[1fr_90px_90px_170px_28px]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Avatar employee={employee} size={32} />
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold">
              {employee.name}
              {isMe ? " (you)" : ""}
            </span>
            <span className="block truncate text-[10px] text-muted-foreground">
              {employee.role}
              {employee.team ? ` · ${employee.team}` : ""}
            </span>
          </span>
        </span>
        <span className="text-xs md:hidden">
          {taken + planned ? `${taken} taken · ${planned} planned` : "—"}
        </span>
        <span className="hidden text-xs md:block">{taken ? count(taken) : "—"}</span>
        <span className="hidden text-xs md:block">{planned ? count(planned) : "—"}</span>
        <span className="hidden items-center gap-1.5 text-xs md:flex">
          {next ? (
            <>
              <StatusBadge status={next.status} small />
              {range(next)}
            </>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </span>
        <ChevronDown
          size={16}
          className={`hidden text-muted-foreground transition-transform md:block ${open ? "rotate-180" : ""} ${periods.length ? "" : "opacity-0"}`}
        />
      </button>
      {open && (
        <ul className="flex flex-wrap gap-2 bg-muted/20 px-4 pb-3 pt-1 md:pl-[60px]">
          {periods.map((p) => (
            <li
              key={`${p.status}${p.from}`}
              className={`flex items-center gap-2 rounded-md border bg-card px-2.5 py-1.5 text-[11px] ${p.to < dateKey(TODAY) ? "opacity-60" : ""}`}
            >
              <StatusBadge status={p.status} small />
              <span className="font-medium">{range(p)}</span>
              <span className="text-muted-foreground">{count(p.days)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
