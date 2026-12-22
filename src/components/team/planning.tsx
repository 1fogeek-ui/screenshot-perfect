import { useState } from "react";
import {
  addDays,
  addMonths,
  format,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  Search,
  ArrowRight,
} from "lucide-react";
import { Flag, HolidayFlags, PublicHolidayGlyph } from "@/components/brand/icons";
import { countries, countryNames, holidayFor, holidaysOn } from "@/lib/team/holidays";
import { Info, MessageSquareText } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { TODAY, dateKey, entryKey, type Employee } from "@/lib/team/data";
import { useTeam } from "@/lib/team/context";
import { Avatar, Legend, ProfileDialog, ScheduleEditor, statusIcons } from "./shared";
import { statuses } from "@/lib/team/data";
/** True when nobody works: every country has the holiday, or every person shown is off. */
function isCommonHoliday(day: Date, people: Employee[]) {
  const list = holidaysOn(day);
  if (!list.length) return false;
  if (countries.every((c) => list.some((h) => h.country === c))) return true;
  return people.length > 0 && people.every((p) => holidayFor(p.country, day));
}
function dayClass(day: Date, people: Employee[]) {
  return [
    isSameDay(day, TODAY) ? "today-column" : "",
    isCommonHoliday(day, people) ? "holiday-column" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Flags plus an info button; clicking it lists each public holiday of that day. */
function HolidayMark({ day }: { day: Date }) {
  const list = holidaysOn(day);
  if (!list.length) return null;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Public holiday on ${format(day, "d MMMM")}: show details`}
          className="mx-auto mt-0.5 flex items-center gap-1 rounded px-1 py-0.5 hover:bg-accent"
        >
          <HolidayFlags holidays={list} size={13} />
          <Info size={13} className="text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3 text-left">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
          <PublicHolidayGlyph size={16} />
          Public holiday · {format(day, "EEEE d MMMM")}
        </p>
        <ul className="grid gap-1.5">
          {list.map((h) => (
            <li key={h.country} className="flex items-center gap-2 text-xs">
              <Flag country={h.country} size={16} />
              <span>
                <strong>{countryNames[h.country]}</strong> · {h.name}
              </span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

const isWorkingDay = (d: Date) => d.getDay() !== 0 && d.getDay() !== 6;
/** Next (or previous) Monday–Friday day, skipping weekends. */
function stepWorkingDay(from: Date, direction: number) {
  let d = addDays(from, direction);
  while (!isWorkingDay(d)) d = addDays(d, direction);
  return d;
}

export function Planning({ preview = false }: { preview?: boolean }) {
  const [anchor, setAnchor] = useState(isWorkingDay(TODAY) ? TODAY : stepWorkingDay(TODAY, 1));
  const [view, setView] = useState("Week");
  const [team, setTeam] = useState("all");
  const [search, setSearch] = useState("");
  const [extraFilters, setExtraFilters] = useState(false);
  const [scope, setScope] = useState("all");
  const [selected, setSelected] = useState<{ employee: Employee; day: Date } | null>(null);
  const [editDay, setEditDay] = useState<string | null>(null);
  const { schedule, query, employees, teams, me } = useTeam();
  const days =
    view === "Day"
      ? [anchor]
      : view === "Month"
        ? eachDayOfInterval({ start: startOfMonth(anchor), end: endOfMonth(anchor) }).filter(
            isWorkingDay,
          )
        : Array.from({ length: 5 }, (_, i) => addDays(startOfWeek(anchor, { weekStartsOn: 1 }), i));
  const filtered = employees.filter(
    (e) =>
      (team === "all" || e.team === team) &&
      (scope !== "me" || e.id === me.id) &&
      e.name.toLowerCase().includes((search || query).toLowerCase()),
  );
  const visible = preview ? filtered.slice(0, 5) : filtered;
  const firstDay = days[0] ?? anchor;
  const lastDay = days.at(-1) ?? anchor;
  function navigate(direction: number) {
    setAnchor(
      view === "Month"
        ? addMonths(anchor, direction)
        : view === "Day"
          ? stepWorkingDay(anchor, direction)
          : addDays(anchor, direction * 7),
    );
  }
  function choose(employee: Employee, day: Date) {
    if (employee.id === me.id) setEditDay(dateKey(day));
    else setSelected({ employee, day });
  }
  return (
    <section>
      <div className="section-heading">
        <div className="flex items-center gap-2.5">
          <h2>{preview ? "Your team, this week" : "Team calendar"}</h2>
          <span className="rounded bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
            {filtered.length} people
          </span>
        </div>
        {preview && (
          <Button variant="ghost" size="sm" asChild>
            <Link to="/team-planning">
              View full planning
              <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
      <div className="panel overflow-hidden">
        <div className="calendar-toolbar flex min-h-[73px] items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous period"
              onClick={() => navigate(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next period"
              onClick={() => navigate(1)}
            >
              <ChevronRight />
            </Button>
            <span className="ml-1 whitespace-nowrap text-xs font-semibold">
              {view === "Month"
                ? format(anchor, "MMMM yyyy")
                : view === "Day"
                  ? format(anchor, "d MMM yyyy")
                  : `${format(firstDay, "d")} – ${format(lastDay, "d MMM yyyy")}`}
            </span>
            <Button variant="outline" size="sm" className="ml-2" onClick={() => setAnchor(TODAY)}>
              Today
            </Button>
          </div>
          <div className="flex items-center gap-2">
            {!preview && (
              <div className="flex rounded-md bg-muted p-1">
                {["Day", "Week", "Month"].map((mode) => (
                  <Button
                    key={mode}
                    size="sm"
                    variant={view === mode ? "outline" : "ghost"}
                    className="h-7 px-3 text-[11px]"
                    onClick={() => setView(mode)}
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            )}
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              aria-label="More filters"
              onClick={() => setExtraFilters(!extraFilters)}
            >
              <SlidersHorizontal />
            </Button>
          </div>
        </div>
        {extraFilters && (
          <div className="flex flex-wrap gap-3 border-t bg-background p-4">
            <select
              className="form-control"
              aria-label="Filter by team"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
            >
              <option value="all">All teams</option>
              {teams
                .map((t) => t.name)
                .map((t) => (
                  <option key={t}>{t}</option>
                ))}
            </select>
            <select
              className="form-control"
              aria-label="Employee scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <option value="all">Entire company</option>
              <option value="me">Only me</option>
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <input
                className="form-control pl-9"
                placeholder="Find a colleague"
                aria-label="Find a colleague"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                setTeam("all");
                setScope("all");
                setSearch("");
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
        <div className="calendar-scroll">
          {view === "Month" ? (
            <div className="month-grid">
              {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => (
                <div
                  className="border-b bg-background p-3 text-center text-xs text-muted-foreground"
                  key={d}
                >
                  {d}
                </div>
              ))}
              {Array.from({ length: Math.min((firstDay.getDay() + 6) % 7, 4) }, (_, i) => (
                <div className="month-day bg-background" key={`empty-${i}`} />
              ))}
              {days.map((day) => (
                <div
                  className={`month-day ${isCommonHoliday(day, visible) ? "holiday-column" : isSameDay(day, TODAY) ? "bg-banner" : ""}`}
                  key={dateKey(day)}
                >
                  <p className="mb-1 text-xs font-semibold">{format(day, "d")}</p>
                  <HolidayMark day={day} />
                  {visible.slice(0, 3).map((e) => {
                    const entry = schedule[entryKey(e.id, day)];
                    return (
                      entry && (
                        <Button
                          key={e.id}
                          variant="ghost"
                          className={`status-${entry.status} mb-1 h-6 w-full justify-start px-1.5 text-[10px]`}
                          onClick={() => choose(e, day)}
                        >
                          {e.name.split(" ")[0]} · {statuses[entry.status].label}
                        </Button>
                      )
                    );
                  })}
                  {visible.length > 3 && (
                    <Button
                      variant="ghost"
                      className="h-5 px-0 text-[10px] text-muted-foreground"
                      onClick={() => {
                        setView("Day");
                        setAnchor(day);
                      }}
                    >
                      View day
                      <ChevronDown />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <table className="planning-table">
              <thead>
                <tr>
                  <th>
                    Colleague <span className="ml-1 text-muted-foreground">↓</span>
                  </th>
                  {days.map((day) => (
                    <th className={dayClass(day, visible)} key={dateKey(day)}>
                      {format(day, "EEE")}
                      <strong>
                        {format(day, "d")}
                        {isSameDay(day, TODAY) && (
                          <span className="ml-1.5 inline-block size-1.5 rounded-full bg-office-ink" />
                        )}
                      </strong>
                      <HolidayMark day={day} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <Button
                        variant="ghost"
                        className="h-auto w-full justify-start gap-2.5 p-0 text-left"
                        onClick={() => setSelected({ employee, day: anchor })}
                      >
                        <Avatar employee={employee} size={32} />
                        <span className="min-w-0">
                          <span className="block text-[11px] font-semibold">
                            {employee.name}
                            {employee.id === me.id && (
                              <span className="ml-1 text-[9px] text-muted-foreground">(you)</span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[10px] font-normal text-foreground/80">
                            {employee.role}
                          </span>
                          {employee.team && (
                            <span className="block text-[9px] font-normal text-muted-foreground">
                              {employee.team}
                            </span>
                          )}
                        </span>
                      </Button>
                    </td>
                    {days.map((day) => {
                      const entry = schedule[entryKey(employee.id, day)];
                      const Icon = entry ? statusIcons[entry.status] : null;
                      const holiday = holidayFor(employee.country, day);
                      return (
                        <td className={dayClass(day, visible)} key={dateKey(day)}>
                          <Button
                            variant="ghost"
                            className={`calendar-status ${entry ? `status-${entry.status}` : holiday ? "holiday-cell" : "text-muted-foreground"}`}
                            title={
                              entry?.message
                                ? `${entry.location ? `${entry.location} — ` : ""}${entry.message}`
                                : holiday
                                  ? `${countryNames[holiday.country]}: ${holiday.name}`
                                  : undefined
                            }
                            aria-label={`${employee.name}, ${format(day, "d MMM")}, ${entry ? statuses[entry.status].label : holiday ? `Public holiday: ${holiday.name}` : "Not set"}`}
                            onClick={() => choose(employee, day)}
                          >
                            {Icon && <Icon />}
                            {!entry && holiday && <Flag country={holiday.country} size={14} />}
                            <span>
                              {entry ? statuses[entry.status].label : holiday ? holiday.name : "—"}
                            </span>
                            {entry && holiday && <Flag country={holiday.country} size={11} />}
                            {entry?.message && (
                              <MessageSquareText className="note-dot" aria-label="Has a note" />
                            )}
                          </Button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {!visible.length && (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No colleagues match these filters.
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
          <Legend />
          {preview && (
            <span className="text-[10px] text-muted-foreground">
              +{Math.max(0, filtered.length - 5)} more colleagues
            </span>
          )}
        </div>
      </div>
      {selected && (
        <ProfileDialog
          employee={selected.employee}
          day={selected.day}
          onClose={() => setSelected(null)}
        />
      )}
      {editDay && (
        <ScheduleEditor
          key={editDay}
          open
          initialDays={[editDay]}
          onOpenChange={(open) => {
            if (!open) setEditDay(null);
          }}
        />
      )}
    </section>
  );
}
