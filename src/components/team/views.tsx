import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addDays, startOfWeek } from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  ArrowUpRight,
  Users,
  Building2,
  Bell,
  Check,
  Laptop,
  Layers,
  Shield,
  Crown,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TODAY,
  dateKey,
  entryKey,
  isManager,
  statuses,
  workingDaysFrom,
  initialsOf,
  type Employee,
} from "@/lib/team/data";
import { invitationsQuery } from "@/lib/team/remote";
import { useTeam } from "@/lib/team/context";
import {
  Avatar,
  EditProfileDialog,
  ProfileDialog,
  ScheduleEditor,
  StatusBadge,
  UpdateButton,
  Legend,
} from "./shared";
import { Planning } from "./planning";
import { AwayNext15 } from "./away";
import { CalendarArt, TeamArt } from "@/components/brand/icons";
import { TeamWeather } from "./vibe";
import { AddMemberPicker, ConfirmDelete, NewTeamDialog, RemoveMemberButton } from "./org-admin";
export function PlanningPage() {
  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <h1>Team planning</h1>
          <p>A shared view of where everyone will be. Better days start here.</p>
        </div>
        <UpdateButton />
      </div>
      <AwayNext15 />
      <Planning />
    </main>
  );
}
export function MySchedule() {
  const { schedule, me } = useTeam();
  const [anchor, setAnchor] = useState(TODAY);
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const days = Array.from({ length: 5 }, (_, i) =>
    addDays(startOfWeek(anchor, { weekStartsOn: 1 }), i),
  );
  const firstDay = days[0] ?? anchor;
  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <h1>My schedule</h1>
          <p>Your workweek, just the way you planned it.</p>
        </div>
        <CalendarArt className="ml-auto h-[88px] w-auto max-md:hidden" />
        <Button onClick={() => setOpen(true)}>
          <CalendarDays />
          Plan my days
        </Button>
      </div>
      <section>
        <div className="section-heading">
          <h2>
            {format(firstDay, "d MMM")} – {format(addDays(firstDay, 6), "d MMM yyyy")}
          </h2>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous week"
              onClick={() => {
                setAnchor(addDays(anchor, -7));
                setSelected([]);
              }}
            >
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAnchor(TODAY)}>
              This week
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Next week"
              onClick={() => {
                setAnchor(addDays(anchor, 7));
                setSelected([]);
              }}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div className="week-days">
          {days.map((day) => {
            const key = dateKey(day);
            const entry = schedule[entryKey(me.id, day)];
            return (
              <Button
                key={key}
                variant="outline"
                className="day-picker py-5"
                data-selected={selected.includes(key)}
                onClick={() =>
                  setSelected(
                    selected.includes(key) ? selected.filter((d) => d !== key) : [...selected, key],
                  )
                }
              >
                <span className="text-xs text-muted-foreground">{format(day, "EEEE")}</span>
                <span className="text-xl font-bold">{format(day, "d")}</span>
                {entry ? (
                  <StatusBadge status={entry.status} small />
                ) : (
                  <span className="text-[10px] text-muted-foreground">Not set</span>
                )}
              </Button>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {selected.length ? `${selected.length} days selected` : format(anchor, "MMMM yyyy")}
          </p>
          <Button disabled={!selected.length} onClick={() => setOpen(true)}>
            <Check />
            Update selected days
          </Button>
        </div>
      </section>
      <section className="mt-8">
        <div className="section-heading">
          <h2>My upcoming days</h2>
          <Legend />
        </div>
        <div className="border-t">
          {workingDaysFrom(TODAY, 10).map((day) => {
            const entry = schedule[entryKey(me.id, day)];
            return (
              <div
                className="flex items-center justify-between gap-4 border-b py-4"
                key={dateKey(day)}
              >
                <div className="flex flex-wrap items-center gap-4">
                  <p className="w-40 text-sm font-medium">{format(day, "EEEE, d MMM")}</p>
                  {entry && <StatusBadge status={entry.status} />}
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin size={13} />
                    {entry?.location ?? "Not set"}
                  </p>
                  {entry?.message && (
                    <p className="text-xs text-muted-foreground">{entry.message}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelected([dateKey(day)]);
                    setOpen(true);
                  }}
                >
                  Edit
                  <ArrowUpRight />
                </Button>
              </div>
            );
          })}
        </div>
      </section>
      {open && (
        <ScheduleEditor
          open
          onOpenChange={setOpen}
          {...(selected.length ? { initialDays: selected } : {})}
        />
      )}
    </main>
  );
}
export function Colleagues() {
  const { schedule, query, setQuery, employees, teams } = useTeam();
  const directory = { employees, teams };
  const [team, setTeam] = useState("all");
  const [person, setPerson] = useState<Employee | null>(null);
  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(query.toLowerCase()) && (team === "all" || e.team === team),
  );
  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <h1>Colleagues</h1>
          <p>Good people. Different places. One connected team.</p>
        </div>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users size={17} />
          {employees.length} colleagues
        </span>
      </div>
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <input
            className="form-control pl-9"
            aria-label="Search directory"
            placeholder="Search a colleague…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="form-control"
          aria-label="Directory team"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
        >
          <option value="all">All teams</option>
          {teams.map((t) => (
            <option key={t.name}>{t.name}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-3 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
        {filtered.map((e) => {
          const entry = schedule[entryKey(e.id, TODAY)];
          return (
            <Button
              variant="outline"
              className="block h-auto whitespace-normal p-5 text-left"
              key={e.id}
              onClick={() => setPerson(e)}
            >
              <div className="mb-4 flex items-center justify-between">
                <Avatar employee={e} size={53} />
                <ArrowUpRight className="text-muted-foreground" />
              </div>
              <h2 className="text-sm font-bold">{e.name}</h2>
              <p className="mb-1 mt-1 text-xs font-normal text-muted-foreground">{e.role}</p>
              <p className="mb-5 flex items-center gap-1.5 text-[10px] font-normal text-muted-foreground">
                {e.team || "No team"}
                {isManager(directory, e) && (
                  <span className="inline-flex items-center gap-1 font-semibold text-trip-ink">
                    <Crown size={10} /> Manager
                  </span>
                )}
              </p>
              <div className="flex items-center justify-between gap-2 border-t pt-3">
                {entry && <StatusBadge status={entry.status} />}
                <span className="text-[10px] font-normal text-muted-foreground">
                  {entry?.location}
                </span>
              </div>
            </Button>
          );
        })}
      </div>
      {!filtered.length && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No colleagues found. Try another name or team.
        </p>
      )}
      <ProfileDialog employee={person} onClose={() => setPerson(null)} />
    </main>
  );
}
export function Teams() {
  const {
    schedule,
    employees,
    teams,
    canManageTeams,
    changeManager,
    deleteTeam,
    error,
    dismissError,
  } = useTeam();
  const invitations = useQuery({ ...invitationsQuery, enabled: canManageTeams });
  const [selected, setSelected] = useState(teams[0]?.name ?? "");
  const [person, setPerson] = useState<Employee | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const current = teams.find((t) => t.name === selected) ?? teams[0];
  const team = current?.name ?? "";
  const members = employees.filter((e) => e.team === team);
  const manager = employees.find((e) => e.id === current?.managerId) ?? null;
  const unassigned = employees.filter((e) => !e.team);
  const invited = (invitations.data ?? []).filter((i) => !!current?.id && i.team_id === current.id);
  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <h1>Our teams</h1>
          <p>Find your people, and find your rhythm.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{teams.length} teams</span>
          {canManageTeams && (
            <Button onClick={() => setCreating(true)}>
              <Plus />
              New team
            </Button>
          )}
        </div>
      </div>
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card p-3 text-sm text-destructive"
        >
          <span>That change could not be saved: {error}</span>
          <Button variant="ghost" size="sm" onClick={dismissError}>
            Dismiss
          </Button>
        </div>
      )}
      <div className="mb-8 grid grid-cols-3 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {teams.map((t, i) => {
          const count = employees.filter((e) => e.team === t.name).length;
          const lead = employees.find((e) => e.id === t.managerId);
          return (
            <Button
              key={t.name}
              variant="outline"
              className={`h-auto justify-start gap-3 whitespace-normal p-4 text-left ${team === t.name ? "border-foreground bg-accent" : ""}`}
              onClick={() => setSelected(t.name)}
            >
              <span
                className={`status-${["office", "remote", "trip", "holiday", "absence", "remote"][i % 6] ?? "office"} flex size-10 shrink-0 items-center justify-center rounded-md`}
              >
                <Layers size={19} />
              </span>
              <span>
                <span className="block text-xs font-bold">{t.name}</span>
                <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                  {count} {count === 1 ? "member" : "members"}
                </span>
                <span className="mt-0.5 block text-[10px] font-normal text-muted-foreground">
                  Manager · {lead?.name ?? "none"}
                </span>
              </span>
            </Button>
          );
        })}
      </div>
      {!current && (
        <div className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
          <TeamArt className="mb-3 h-28 w-auto" />
          <p>No teams yet.{canManageTeams ? " Create the first one with “New team”." : ""}</p>
        </div>
      )}
      {current && (
        <>
          <div className="section-heading">
            <div>
              <h2>{team}</h2>
              <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                {manager ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 font-semibold text-foreground"
                    onClick={() => setPerson(manager)}
                  >
                    <Avatar employee={manager} size={20} />
                    Team manager · {manager.name}
                  </button>
                ) : (
                  <span>No manager assigned</span>
                )}
              </p>
            </div>
            <span className="rounded-md bg-trip px-3 py-1 text-xs text-trip-ink">
              {
                members.filter((e) =>
                  ["office", "remote", "trip", "other"].includes(
                    schedule[entryKey(e.id, TODAY)]?.status ?? "",
                  ),
                ).length
              }{" "}
              available today
            </span>
          </div>
          <div className="mb-5 max-w-xl">
            <TeamWeather team={current} />
          </div>
          {canManageTeams && (
            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-md border bg-card p-3">
              <label className="flex items-center gap-2 text-xs">
                <span className="label m-0">Manager</span>
                <select
                  className="form-control"
                  aria-label="Team manager"
                  value={current.managerId ?? ""}
                  onChange={(e) => changeManager(team, e.target.value || null)}
                >
                  <option value="">No manager</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </label>
              <AddMemberPicker team={team} />
              <Button variant="outline" className="ml-auto" onClick={() => setDeleting(true)}>
                <Trash2 />
                Delete team
              </Button>
            </div>
          )}
          <div className="border-t">
            {members.map((e) => {
              const entry = schedule[entryKey(e.id, TODAY)];
              return (
                <div
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b py-4"
                >
                  <Button
                    variant="ghost"
                    className="h-auto justify-start px-0"
                    onClick={() => setPerson(e)}
                  >
                    <Avatar employee={e} />
                    <span className="text-left">
                      <span className="flex items-center gap-1.5 text-xs font-semibold">
                        {e.name}
                        {e.id === current.managerId && (
                          <span className="inline-flex items-center gap-1 rounded bg-accent px-1.5 py-0.5 text-[9px] text-trip-ink">
                            <Crown size={10} /> Manager
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                        {e.role}
                      </span>
                    </span>
                  </Button>
                  <div className="flex flex-wrap items-center gap-5">
                    {entry && <StatusBadge status={entry.status} />}
                    <div className="flex gap-2">
                      {workingDaysFrom(TODAY, 5).map((day) => {
                        const status = schedule[entryKey(e.id, day)]?.status;
                        return (
                          <span
                            key={dateKey(day)}
                            title={status ? statuses[status].label : "Not set"}
                            className={`status-${status ?? "unavailable"} flex size-7 items-center justify-center rounded text-[9px]`}
                          >
                            {format(day, "EEEEE")}
                          </span>
                        );
                      })}
                    </div>
                    {canManageTeams && <RemoveMemberButton id={e.id} name={e.name} />}
                  </div>
                </div>
              );
            })}
            {invited.map((i) => {
              const name = `${i.first_name} ${i.last_name}`.trim() || i.email;
              return (
                <div
                  key={i.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b py-4 opacity-80"
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-[38px] place-items-center rounded-full border border-dashed text-xs font-semibold text-muted-foreground">
                      {initialsOf(name)}
                    </span>
                    <span className="text-left">
                      <span className="flex items-center gap-1.5 text-xs font-semibold">
                        {name}
                        {i.role === "manager" && (
                          <span className="inline-flex items-center gap-1 rounded bg-accent px-1.5 py-0.5 text-[9px] text-trip-ink">
                            <Crown size={10} /> Manager
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                        {i.job_title || "No job title"} · {i.email}
                      </span>
                    </span>
                  </span>
                  <span className="rounded-md bg-accent px-2 py-1 text-[10px] text-muted-foreground">
                    Invited · waiting for first sign-in
                  </span>
                </div>
              );
            })}
            {!members.length && !invited.length && (
              <div className="flex flex-col items-center border-b py-8 text-center text-sm text-muted-foreground">
                <TeamArt className="mb-2 h-24 w-auto" />
                <p>This team has no members yet.</p>
              </div>
            )}
          </div>
        </>
      )}
      {canManageTeams && unassigned.length > 0 && (
        <section className="mt-10 border-t pt-6">
          <div className="section-heading">
            <h2>Not in a team</h2>
            <span className="text-xs text-muted-foreground">{unassigned.length} people</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {unassigned.map((e) => (
              <Button key={e.id} variant="outline" onClick={() => setPerson(e)}>
                <Avatar employee={e} size={24} />
                {e.name}
              </Button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Pick a team above, then use “Add a member” to place them.
          </p>
        </section>
      )}
      {creating && <NewTeamDialog onClose={() => setCreating(false)} onCreated={setSelected} />}
      {deleting && current && (
        <ConfirmDelete
          title={`Delete “${team}”?`}
          description={`${members.length} ${members.length === 1 ? "person" : "people"} will stay in the directory but will no longer belong to a team.`}
          onConfirm={() => {
            deleteTeam(team);
            setSelected("");
          }}
          onClose={() => setDeleting(false)}
        />
      )}
      <ProfileDialog employee={person} onClose={() => setPerson(null)} />
    </main>
  );
}
export function SettingsPage() {
  const { me, isAdmin, canManageTeams } = useTeam();
  const [editing, setEditing] = useState(false);
  const accessLevel = isAdmin ? "Administrator" : canManageTeams ? "Manager" : "Member";
  return (
    <main className="page fade-in">
      <div className="page-heading">
        <div>
          <h1>Settings</h1>
          <p>Your account and your workspace.</p>
        </div>
      </div>
      <div className="max-w-2xl">
        <section className="border-t py-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-bold">
            <Building2 size={18} />
            My workspace
          </h2>
          <div className="grid grid-cols-2 gap-5 max-sm:grid-cols-1">
            <div>
              <p className="label">Workspace</p>
              <p className="text-sm">{me.team || "No team yet"}</p>
            </div>
            <div>
              <p className="label">Access level</p>
              <p className="text-sm">{accessLevel}</p>
            </div>
          </div>
        </section>
        <section className="border-t py-6">
          <h2 className="mb-5 flex items-center gap-2 text-base font-bold">
            <Shield size={18} />
            My account
          </h2>
          <div className="mb-5 flex items-center gap-4">
            <Avatar employee={me} size={53} />
            <div className="min-w-0">
              <p className="text-sm font-bold">{me.name}</p>
              <p className="text-xs text-muted-foreground">{me.role}</p>
              <p className="truncate text-xs text-muted-foreground">{me.email}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setEditing(true)}>
            Edit my profile
          </Button>
        </section>
        <section className="border-t py-6">
          <h2 className="mb-4 text-base font-bold">Work statuses</h2>
          <Legend />
        </section>
      </div>
      {editing && <EditProfileDialog onClose={() => setEditing(false)} />}
    </main>
  );
}
