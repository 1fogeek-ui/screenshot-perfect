import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { format, addDays } from "date-fns";
import { ArrowRight, MapPin, CalendarDays, ArrowUpRight, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TODAY, dateKey, entryKey, statuses, type Status, type Employee } from "@/lib/team/data";
import { useTeam } from "@/lib/team/context";
import {
  Avatar,
  DeskArt,
  QuickStatus,
  UpdateButton,
  StatusBadge,
  ProfileDialog,
  statusIcons,
} from "./shared";
import { WavingBuddy } from "@/components/brand/icons";
import { Planning } from "./planning";
import { MoodPicker, TeamWeather } from "./vibe";
export function Dashboard() {
  const { schedule, employees, me, teams } = useTeam();
  const [filter, setFilter] = useState<Status | null>(null);
  const [person, setPerson] = useState<Employee | null>(null);
  const categories: { status: Status; label: string; caption: string }[] = [
    { status: "office", label: "At the office", caption: "A little in-person energy" },
    { status: "remote", label: "Working remotely", caption: "Connected from anywhere" },
    { status: "absence", label: "Absent today", caption: "Taking some time away" },
    { status: "holiday", label: "On holiday", caption: "A well-deserved break" },
    { status: "trip", label: "Working elsewhere", caption: "Out and about" },
  ];
  // The next five working days, with who plans to be where (only what people have shared).
  const upcoming = Array.from({ length: 10 }, (_, i) => addDays(TODAY, i + 1))
    .filter((day) => day.getDay() !== 0 && day.getDay() !== 6)
    .slice(0, 5)
    .map((day) => {
      const statusesThatDay = employees.map((e) => schedule[entryKey(e.id, day)]?.status);
      const count = (list: (Status | undefined)[]) =>
        statusesThatDay.filter((st) => st && list.includes(st)).length;
      return {
        day,
        office: count(["office"]),
        remote: count(["remote", "trip", "other"]),
        away: count(["holiday", "absence", "unavailable"]),
      };
    });
  const available = employees.filter((e) => {
    const status = schedule[entryKey(e.id, TODAY)]?.status;
    return filter
      ? status === filter || (filter === "trip" && status === "other")
      : status === "office";
  });
  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] text-muted-foreground">
            <CalendarDays size={13} />
            {format(TODAY, "EEEE, d MMMM yyyy")}
          </div>
          <h1 className="flex items-center gap-2">
            Hello {me.name.split(" ")[0]}!
            <WavingBuddy size={52} />
          </h1>
          <p>A new week, a little more together. Here’s where everyone is today.</p>
        </div>
        <UpdateButton />
      </div>
      <section className="welcome-band mb-7 flex items-center justify-between px-6 py-5">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary">
              <Sparkles size={13} />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.07em]">
              Your day, your way
            </span>
          </div>
          <h2 className="mb-1 text-[20px] font-bold">Where are you working today?</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Let your team know where to find you.
          </p>
          <QuickStatus />
        </div>
        <DeskArt />
      </section>
      <div className="mb-8 grid grid-cols-2 gap-4 max-lg:grid-cols-1">
        <MoodPicker />
        <TeamWeather team={teams.find((t) => t.name === me.team)} />
      </div>
      <div className="section-heading">
        <h2>Today at a glance</h2>
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Users size={13} />
          {employees.length} colleagues
        </span>
      </div>
      <div className="summary-grid mb-8 grid grid-cols-5 gap-3">
        {categories.map((category) => {
          const Icon = statusIcons[category.status];
          const count = employees.filter((e) => {
            const status = schedule[entryKey(e.id, TODAY)]?.status;
            return status === category.status || (category.status === "trip" && status === "other");
          }).length;
          return (
            <Button
              variant="ghost"
              key={category.status}
              className={`summary-card status-${category.status} block h-auto w-full whitespace-normal text-left ${filter === category.status ? "ring-1 ring-foreground" : ""}`}
              onClick={() => setFilter(filter === category.status ? null : category.status)}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-foreground">{category.label}</span>
                <Icon size={28} />
              </div>
              <div className="count">{count.toString().padStart(2, "0")}</div>
              <p className="mt-0.5 text-[9px] font-normal text-muted-foreground">
                {category.caption}
              </p>
            </Button>
          );
        })}
      </div>
      <Planning preview />
      <div className="dashboard-bottom mt-8 grid grid-cols-[1.4fr_1fr] gap-6">
        <section>
          <div className="section-heading">
            <h2>{filter ? `${statuses[filter].label} today` : "A familiar face at the office"}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/colleagues">
                All colleagues
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            {available.slice(0, 4).map((employee) => {
              const entry = schedule[entryKey(employee.id, TODAY)];
              return (
                <Button
                  variant="outline"
                  className="h-auto justify-start whitespace-normal p-4 text-left"
                  key={employee.id}
                  onClick={() => setPerson(employee)}
                >
                  <Avatar employee={employee} size={41} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">{employee.name}</p>
                    <p className="mb-2 mt-1 text-[10px] font-normal text-muted-foreground">
                      {employee.team}
                    </p>
                    <span className="flex items-center gap-1 text-[10px] font-normal text-muted-foreground">
                      <MapPin size={10} />
                      {entry?.location}
                    </span>
                  </div>
                  <ArrowUpRight className="ml-auto self-start text-muted-foreground" />
                </Button>
              );
            })}
            {!available.length && (
              <p className="col-span-2 py-5 text-sm text-muted-foreground">
                No colleagues with this status today.
              </p>
            )}
          </div>
        </section>
        <section>
          <div className="section-heading">
            <h2>Looking ahead</h2>
            <span className="rounded bg-trip px-2 py-1 text-[9px] text-trip-ink">Next 5 days</span>
          </div>
          <div className="border-t">
            {upcoming.map(({ day, office, remote, away }) => (
              <div className="flex items-center gap-3 border-b py-3.5" key={dateKey(day)}>
                <span className="status-office flex size-10 shrink-0 flex-col items-center justify-center rounded-md">
                  <span className="text-[8px] uppercase">{format(day, "MMM")}</span>
                  <span className="text-sm font-semibold leading-tight">{format(day, "d")}</span>
                </span>
                <div>
                  <p className="text-[11px] font-semibold">{format(day, "EEEE")}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {office + remote + away === 0
                      ? "No plans shared yet"
                      : `${office} at the office · ${remote} remote · ${away} away`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      {person && <ProfileDialog employee={person} onClose={() => setPerson(null)} />}
    </main>
  );
}
