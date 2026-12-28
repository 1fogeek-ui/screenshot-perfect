import { useMemo, useState } from "react";
import { addDays, format, getDay, getDaysInMonth } from "date-fns";
import { CalendarPlus, ChevronLeft, ChevronRight, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarArt, HolidayFlags } from "@/components/brand/icons";
import { TODAY, dateKey, entryKey, statuses, type Status } from "@/lib/team/data";
import { holidaysOn, holidayFor, countryNames } from "@/lib/team/holidays";
import { useTeam } from "@/lib/team/context";
import { TeamLeaves } from "./leaves";
import { ScheduleEditor, StatusBadge, statusIcons } from "./shared";

const tint: Record<Status, string> = {
  office: "#FFF7DC",
  remote: "#F0EBFC",
  holiday: "#FFE2BD",
  absence: "#FDE1D8",
  trip: "#DDF2E3",
  other: "#FBE7EC",
  unavailable: "#E6EAF0",
};
const letters = ["S", "M", "T", "W", "T", "F", "S"];
/** Statuses that mean "not at work": counted as leave. */
const leaveStatuses: Status[] = ["holiday", "absence"];

export function YearCalendar() {
  const { schedule, me, employees } = useTeam();
  const [year, setYear] = useState(TODAY.getFullYear());
  const [selected, setSelected] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [showTeam, setShowTeam] = useState(false);
  const [tab, setTab] = useState<"calendar" | "leaves">("calendar");
  const colleagues = useMemo(() => employees.filter((e) => e.id !== me.id), [employees, me.id]);

  const leaveTaken = useMemo(() => {
    let past = 0;
    let planned = 0;
    for (const [key, entry] of Object.entries(schedule)) {
      if (!key.startsWith(`${me.id}:${year}-`) || !leaveStatuses.includes(entry.status)) continue;
      if (key.slice(me.id.length + 1) < dateKey(TODAY)) past++;
      else planned++;
    }
    return { past, planned };
  }, [schedule, me.id, year]);

  function toggle(day: Date, shift: boolean) {
    const key = dateKey(day);
    if (shift && last) {
      const [from, to] = last < key ? [last, key] : [key, last];
      const range: string[] = [];
      for (let d = new Date(`${from}T12:00:00`); dateKey(d) <= to; d = addDays(d, 1)) {
        if (![0, 6].includes(d.getDay())) range.push(dateKey(d));
      }
      setSelected(Array.from(new Set([...selected, ...range])));
    } else {
      setSelected(selected.includes(key) ? selected.filter((d) => d !== key) : [...selected, key]);
    }
    setLast(key);
  }

  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <h1>Year calendar</h1>
          <p>Plan your leave and see public holidays for the whole year.</p>
        </div>
        <CalendarArt className="ml-auto h-[88px] w-auto max-md:hidden" />
      </div>
      <div className="mb-5 flex gap-1 border-b">
        {(
          [
            ["calendar", "Calendar"],
            ["leaves", "Team leaves"],
          ] as const
        ).map(([id, text]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
              tab === id
                ? "border-[#F5C400] text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
      {tab === "leaves" ? (
        <TeamLeaves year={year} setYear={setYear} />
      ) : (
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
              <Button
                variant="outline"
                size="sm"
                className={showTeam ? "border-[#F5D36A] bg-[#FFF7D6] hover:bg-[#FFF7D6]" : ""}
                onClick={() => setShowTeam(!showTeam)}
              >
                <Users />
                Team leave
              </Button>
              <Button size="sm" disabled={!selected.length} onClick={() => setOpen(true)}>
                <CalendarPlus />
                Plan {selected.length || ""} {selected.length === 1 ? "day" : "days"}
              </Button>
              {selected.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
                  <X />
                  Clear
                </Button>
              )}
            </div>
          </div>
          <p className="mb-4 text-xs text-muted-foreground">
            <strong className="text-foreground">{leaveTaken.past}</strong> leave days taken ·{" "}
            <strong className="text-foreground">{leaveTaken.planned}</strong> planned · click days
            to select them (Shift+click for a range), then plan them.
            {me.country ? ` Public holidays shown for ${countryNames[me.country]}.` : ""}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
            {Array.from({ length: 12 }, (_, month) => (
              <div key={month} className="overflow-hidden rounded-lg border bg-card">
                <div className="bg-[#FFD84D] py-2 text-center text-xs font-bold uppercase tracking-wide">
                  {format(new Date(year, month, 1), "MMMM")}
                </div>
                {Array.from({ length: getDaysInMonth(new Date(year, month, 1)) }, (_, i) => {
                  const day = new Date(year, month, i + 1);
                  const key = dateKey(day);
                  const weekday = getDay(day);
                  const weekend = weekday === 0 || weekday === 6;
                  const holidays = holidaysOn(day);
                  const mine = holidayFor(me.country, day);
                  const entry = schedule[entryKey(me.id, day)];
                  const away = showTeam
                    ? colleagues.filter((c) => {
                        const s = schedule[entryKey(c.id, day)]?.status;
                        return s === "holiday" || s === "absence";
                      })
                    : [];
                  const isSelected = selected.includes(key);
                  const Icon = entry ? statusIcons[entry.status] : null;
                  const background = isSelected
                    ? "#FFE680"
                    : weekend
                      ? "#F3F1EC"
                      : mine
                        ? "#EDEDEA"
                        : entry
                          ? tint[entry.status]
                          : undefined;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={weekend}
                      onClick={(e) => toggle(day, e.shiftKey)}
                      style={{ background }}
                      className={`flex h-6 w-full items-center gap-1.5 border-t border-border/40 px-2 text-left text-[11px] leading-none first:border-t-0 ${
                        weekend ? "cursor-default text-muted-foreground" : "hover:brightness-95"
                      } ${key === dateKey(TODAY) ? "font-bold ring-1 ring-inset ring-foreground" : ""} ${
                        isSelected ? "ring-1 ring-inset ring-[#E0B000]" : ""
                      }`}
                    >
                      <span className="w-3 text-muted-foreground">{letters[weekday]}</span>
                      <span className="w-4 font-semibold tabular-nums">{i + 1}</span>
                      {holidays.length > 0 && (
                        <HolidayLabel holidays={holidays} highlight={!!mine} />
                      )}
                      {entry && !mine && !weekend && Icon && (
                        <span className="ml-auto flex items-center gap-1">
                          {entry.message && (
                            <span className="truncate text-[9px]">{entry.message}</span>
                          )}
                          <Icon size={14} />
                        </span>
                      )}
                      {away.length > 0 && (
                        <span
                          className="ml-auto rounded-full bg-foreground/80 px-1.5 py-0.5 text-[9px] font-semibold text-background"
                          title={away.map((a) => a.name).join(", ")}
                        >
                          {away.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {leaveStatuses.map((s) => (
              <StatusBadge key={s} status={s} small />
            ))}
            <span className="text-xs text-muted-foreground">
              {statuses.holiday.label} / {statuses.absence.label} days count as leave.
            </span>
          </div>
        </section>
      )}
      {open && (
        <ScheduleEditor
          open
          onOpenChange={(value) => {
            setOpen(value);
            if (!value) setSelected([]);
          }}
          initialDays={[...selected].sort()}
          defaultStatus="holiday"
        />
      )}
    </main>
  );
}

function HolidayLabel({
  holidays,
  highlight,
}: {
  holidays: ReturnType<typeof holidaysOn>;
  highlight: boolean;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => e.stopPropagation()}
          className={`flex min-w-0 items-center gap-1 ${highlight ? "font-semibold" : ""}`}
        >
          <HolidayFlags holidays={holidays} size={10} />
          {highlight && <span className="truncate">{holidays[0]?.name}</span>}
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-3 text-xs">
        {holidays.map((h) => (
          <p key={h.country}>
            <strong>{countryNames[h.country]}</strong> · {h.name}
          </p>
        ))}
      </PopoverContent>
    </Popover>
  );
}
