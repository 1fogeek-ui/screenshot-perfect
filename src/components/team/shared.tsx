import { useRef, useState } from "react";
import {
  Check,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Trash2,
  Crown,
  MessageSquareText,
  Repeat,
} from "lucide-react";
import { format, addDays, startOfWeek } from "date-fns";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  TODAY,
  statuses,
  dateKey,
  entryKey,
  isManager,
  workingDaysFrom,
  managerOf,
  type Status,
  type Employee,
} from "@/lib/team/data";
import { useTeam } from "@/lib/team/context";
import {
  LaptopArt,
  HolidayFlags,
  Flag,
  OfficeGlyph,
  RemoteGlyph,
  HolidayGlyph,
  AbsentGlyph,
  TripGlyph,
  OtherGlyph,
  UnavailableGlyph,
} from "@/components/brand/icons";
import { countries, countryNames, holidayFor, type Country } from "@/lib/team/holidays";
export const statusIcons = {
  office: OfficeGlyph,
  remote: RemoteGlyph,
  holiday: HolidayGlyph,
  absence: AbsentGlyph,
  trip: TripGlyph,
  other: OtherGlyph,
  unavailable: UnavailableGlyph,
};
const tileColors: Record<Status, string> = {
  office: "#FFF7DC",
  remote: "#F0EBFC",
  holiday: "#FFEBD2",
  absence: "#FDEBE5",
  trip: "#E3F5E8",
  other: "#FBE7EC",
  unavailable: "#ECEFF3",
};
export function StatusTile({ status }: { status: Status }) {
  const Icon = statusIcons[status];
  return (
    <span
      className="grid size-10 shrink-0 place-items-center rounded-xl"
      style={{
        background: tileColors[status],
      }}
    >
      <Icon size={28} />
    </span>
  );
}
export function StatusBadge({ status, small = false }: { status: Status; small?: boolean }) {
  const Icon = statusIcons[status];
  return (
    <span
      className={`status-${status} inline-flex items-center gap-1.5 rounded-md px-2 py-1 ${small ? "text-[10px]" : "text-xs"}`}
    >
      <Icon size={small ? 16 : 22} />
      {statuses[status].label}
    </span>
  );
}
export function Avatar({ employee, size = 38 }: { employee: Employee; size?: number }) {
  const variant = employee.avatar;
  if (employee.photo) {
    return (
      <img
        className={`avatar avatar-${size}`}
        src={employee.photo}
        width={size}
        height={size}
        alt={employee.name}
        style={{ objectFit: "cover" }}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <svg
      className={`avatar avatar-${size}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={employee.name}
    >
      <circle cx="32" cy="32" r="32" className={`avatar-bg-${variant}`} />
      <path
        d="M11 65c0-17 9-25 21-25s21 8 21 25"
        className={variant % 2 === 0 ? "portrait-ink" : "portrait-shirt"}
      />
      <path d="M26 37v9q6 7 12 0v-9" className="portrait-skin" />
      {variant % 2 === 1 && <path d="M15 40V25C15 4 49 4 49 25v19z" className="portrait-hair" />}
      <ellipse
        cx="32"
        cy="28"
        rx="13"
        ry="16"
        className={
          variant === 4 || variant === 0
            ? "portrait-skin-deep"
            : variant % 2
              ? "portrait-skin-light"
              : "portrait-skin"
        }
      />
      <path
        d={
          variant % 2
            ? "M18 25c0-18 27-21 28 0-8-2-11-10-13-11-3 7-9 9-15 11"
            : "M18 23c-2-17 30-18 28 1-8-2-19-1-25-7l-3 6"
        }
        className="portrait-hair"
      />
      <circle cx="27" cy="29" r="1.2" className="portrait-ink" />
      <circle cx="37" cy="29" r="1.2" className="portrait-ink" />
      <path d="M29 36q3 2 6 0" className="portrait-line" strokeWidth="1.2" />
      {variant === 0 && (
        <g className="portrait-line" strokeWidth="1.3">
          <rect x="22" y="26" width="8" height="6" rx="2" />
          <rect x="34" y="26" width="8" height="6" rx="2" />
          <path d="M30 28h4" />
        </g>
      )}
    </svg>
  );
}
export function DeskArt() {
  return <LaptopArt className="desk-art" />;
}
export function Legend() {
  return (
    <div className="legend">
      {(Object.keys(statuses) as Status[])
        .filter((s) => s !== "other")
        .map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span className={`status-${status} rounded-full p-1`}>
              <span className="status-dot block" />
            </span>
            {statuses[status].label}
          </span>
        ))}
      <span className="flex items-center gap-1.5">
        <HolidayFlags
          holidays={[{ country: "FR" }, { country: "ES" }, { country: "NL" }, { country: "PT" }]}
        />
        Public holiday
      </span>
    </div>
  );
}
export function ScheduleEditor({
  open,
  onOpenChange,
  initialDays,
  defaultStatus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDays?: string[];
  /** Status preselected when the first day has nothing planned yet. */
  defaultStatus?: Status;
}) {
  const { schedule, save, me } = useTeam();
  const existing = schedule[entryKey(me.id, initialDays?.[0] ?? dateKey(TODAY))];
  const [status, setStatus] = useState<Status>(existing?.status ?? defaultStatus ?? "office");
  const [start, setStart] = useState(initialDays?.[0] ?? dateKey(TODAY));
  const [end, setEnd] = useState(initialDays?.at(-1) ?? dateKey(TODAY));
  const [location, setLocation] = useState(
    existing?.location ?? statuses[defaultStatus ?? "office"].location,
  );
  const [message, setMessage] = useState(existing?.message ?? "");
  const [error, setError] = useState("");
  const days = () => {
    if (initialDays && initialDays.length > 1) return initialDays;
    const result: string[] = [];
    const from = new Date(`${start}T12:00:00`);
    const until = new Date(`${end}T12:00:00`);
    for (let day = from; day <= until && result.length < 366; day = addDays(day, 1))
      result.push(dateKey(day));
    return result;
  };
  /** Monday–Friday of the week containing the start date, skipping my public holidays. */
  const weekDays = () => {
    const monday = startOfWeek(new Date(`${start}T12:00:00`), { weekStartsOn: 1 });
    return Array.from({ length: 5 }, (_, i) => addDays(monday, i))
      .filter((d) => !holidayFor(me.country, d))
      .map(dateKey);
  };
  function submit(remove = false, wholeWeek = false) {
    const selected = wholeWeek ? weekDays() : days();
    if (!selected.length) {
      setError("Please choose an end date on or after the start date.");
      return;
    }
    save(
      selected,
      remove
        ? null
        : {
            status,
            location: location.trim() || statuses[status].location,
            message: message.trim(),
          },
    );
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[480px]">
        <DialogTitle>Update my schedule</DialogTitle>
        <DialogDescription>
          {initialDays && initialDays.length > 1
            ? `${initialDays.length} selected days`
            : "Where will you be working?"}
        </DialogDescription>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(statuses) as Status[]).map((s) => {
            return (
              <Button
                key={s}
                variant="outline"
                className={
                  status === s
                    ? "h-11 justify-start border-[#F5D36A] bg-[#FFF7D6] text-foreground hover:bg-[#FFF7D6]"
                    : "h-11 justify-start"
                }
                onClick={() => {
                  setStatus(s);
                  setLocation(statuses[s].location);
                }}
              >
                <StatusTile status={s} />
                {statuses[s].label}
                {status === s && <Check className="ml-auto" />}
              </Button>
            );
          })}
        </div>
        {!(initialDays && initialDays.length > 1) && (
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="label">From</span>
              <input
                className="form-control"
                aria-label="From date"
                type="date"
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  if (e.target.value > end) setEnd(e.target.value);
                }}
              />
            </label>
            <label>
              <span className="label">To</span>
              <input
                className="form-control"
                aria-label="To date"
                type="date"
                min={start}
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
          </div>
        )}
        {!(initialDays && initialDays.length > 1) &&
          (() => {
            const h = holidayFor(me.country, new Date(`${start}T12:00:00`));
            return (
              h && (
                <p className="flex items-center gap-2 rounded-lg bg-[#FFF7D6] px-3 py-2 text-xs">
                  <Flag country={h.country} size={16} />
                  Public holiday in {countryNames[h.country]}: {h.name}
                </p>
              )
            );
          })()}
        <label>
          <span className="label">Location</span>
          <input
            className="form-control"
            maxLength={100}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
        <label>
          <span className="label">
            A little note <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <textarea
            className="form-control"
            placeholder="e.g. Available for a coffee after 2pm"
            maxLength={180}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {!(initialDays && initialDays.length > 1) && (
          <Button
            variant="outline"
            className="w-full justify-center border-dashed"
            onClick={() => submit(false, true)}
          >
            <CalendarDays />
            Apply to the whole week (Mon–Fri)
          </Button>
        )}
        <div className="flex justify-between gap-3">
          <Button variant="ghost" onClick={() => submit(true)}>
            Remove status
          </Button>
          <Button onClick={() => submit()}>
            <Check />
            Save schedule
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function ProfileDialog({
  employee,
  onClose,
  day = TODAY,
}: {
  employee: Employee | null;
  onClose: () => void;
  day?: Date;
}) {
  const { schedule, employees, teams } = useTeam();
  if (!employee) return null;
  const directory = { employees, teams };
  const manager = managerOf(directory, employee);
  const entry = schedule[entryKey(employee.id, day)];
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>Colleague profile</DialogTitle>
        <DialogDescription>{format(day, "EEEE, d MMMM")}</DialogDescription>
        <div className="flex items-center gap-4 py-3">
          <Avatar employee={employee} size={70} />
          <div>
            <h2 className="text-xl font-bold">{employee.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{employee.role}</p>
            {isManager(directory, employee) && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-trip-ink">
                <Crown size={12} /> Team manager
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5 border-y py-5">
          <div>
            <p className="label">Team</p>
            <p className="text-sm">{employee.team || "No team"}</p>
          </div>
          <div>
            <p className="label">Manager</p>
            <p className="text-sm">{manager?.name ?? "—"}</p>
          </div>
          {(employee.company || employee.email) && (
            <div>
              <p className="label">Company</p>
              <p className="text-sm">
                {employee.company || "—"}
                {employee.email && (
                  <span className="block truncate text-xs text-muted-foreground">
                    {employee.email}
                  </span>
                )}
              </p>
            </div>
          )}
          <div>
            <p className="label">Location</p>
            <p className="flex items-center gap-2 text-sm">
              {employee.country ? (
                <>
                  <Flag country={employee.country} size={18} />
                  {countryNames[employee.country]}
                </>
              ) : (
                "—"
              )}
            </p>
          </div>
          <div>
            <p className="label">Work location</p>
            <p className="text-sm">{entry?.location ?? "Not set"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold">{format(day, "EEEE d MMMM")}</span>
          {entry && <StatusBadge status={entry.status} />}
        </div>
        {entry?.message && (
          <p className="mt-2 flex items-start gap-2 rounded-lg bg-[#FFF7D6] px-3 py-2 text-sm">
            <MessageSquareText size={16} className="mt-0.5 shrink-0" />
            {entry.message}
          </p>
        )}
        <p className="label mt-2">Upcoming availability</p>
        <div className="flex flex-wrap gap-2">
          {workingDaysFrom(day, 5, true).map((d) => {
            const future = schedule[entryKey(employee.id, d)];
            return (
              <div key={dateKey(d)} className="rounded-md border p-2 text-center">
                <p className="mb-2 text-xs text-muted-foreground">{format(d, "EEE d")}</p>
                {future ? (
                  <StatusBadge status={future.status} small />
                ) : (
                  <span className="text-xs text-muted-foreground">Not set</span>
                )}
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function QuickStatus() {
  const { schedule, save, me } = useTeam();
  const entry = schedule[entryKey(me.id, TODAY)];
  return (
    <div className="flex flex-wrap gap-2">
      {(["office", "remote", "absence"] as Status[]).map((status) => {
        const Icon = statusIcons[status];
        return (
          <Button
            key={status}
            variant="outline"
            size="sm"
            className={
              entry?.status === status ? "border-[#F5D36A] bg-[#FFF7D6] text-foreground" : "bg-card"
            }
            onClick={() =>
              save([dateKey(TODAY)], { status, location: statuses[status].location, message: "" })
            }
          >
            <Icon size={22} />
            {status === "office"
              ? "At the office"
              : status === "remote"
                ? "Working remotely"
                : "Away today"}
            {entry?.status === status && <Check />}
          </Button>
        );
      })}
    </div>
  );
}
export function UpdateButton() {
  const [model, setModel] = useState(false);
  return (
    <>
      <Button onClick={() => setModel(true)}>
        <Repeat />
        Weekly model
      </Button>
      {model && <WeekModelDialog onClose={() => setModel(false)} />}
    </>
  );
}

const weekdayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const weekChoices = [1, 2, 4, 8, 12];

/** A reusable Monday–Friday pattern, applied to this week and the weeks that follow. */
export function WeekModelDialog({ onClose }: { onClose: () => void }) {
  const { schedule, saveMany, me } = useTeam();
  const monday = startOfWeek(TODAY, { weekStartsOn: 1 });
  // Start from what is already planned this week so the model is easy to tweak.
  const [model, setModel] = useState<(Status | "")[]>(() =>
    weekdayNames.map((_, i) => schedule[entryKey(me.id, addDays(monday, i))]?.status ?? ""),
  );
  const [weeks, setWeeks] = useState(4);
  const [skipHolidays, setSkipHolidays] = useState(true);
  const chosen = model.filter(Boolean).length;
  function apply() {
    const byStatus = new Map<Status, string[]>();
    for (let w = 0; w < weeks; w++) {
      model.forEach((status, i) => {
        const day = addDays(monday, w * 7 + i);
        if (!status || day < TODAY) return;
        if (skipHolidays && holidayFor(me.country, day)) return;
        byStatus.set(status, [...(byStatus.get(status) ?? []), dateKey(day)]);
      });
    }
    const changes = [...byStatus].map(([status, days]) => ({
      days,
      entry: { status, location: statuses[status].location, message: "" },
    }));
    if (changes.length) saveMany(changes);
    onClose();
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-[480px]">
        <DialogTitle>Weekly model</DialogTitle>
        <DialogDescription>
          Pick a status for each weekday, then apply the pattern to this week and the following
          ones.
        </DialogDescription>
        <div className="grid gap-2">
          {weekdayNames.map((name, i) => (
            <label key={name} className="flex items-center gap-3">
              <span className="w-24 text-sm font-semibold">{name}</span>
              {model[i] && <StatusTile status={model[i]} />}
              <select
                className="form-control flex-1"
                aria-label={name}
                value={model[i]}
                onChange={(e) =>
                  setModel(model.map((v, j) => (j === i ? (e.target.value as Status | "") : v)))
                }
              >
                <option value="">Leave unchanged</option>
                {(Object.keys(statuses) as Status[]).map((s) => (
                  <option key={s} value={s}>
                    {statuses[s].label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <label>
          <span className="label">Apply to</span>
          <select
            className="form-control w-full"
            value={weeks}
            onChange={(e) => setWeeks(Number(e.target.value))}
          >
            {weekChoices.map((n) => (
              <option key={n} value={n}>
                {n === 1
                  ? "This week only"
                  : `This week and the next ${n - 1} week${n > 2 ? "s" : ""}`}
              </option>
            ))}
          </select>
        </label>
        {me.country && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={skipHolidays}
              onChange={(e) => setSkipHolidays(e.target.checked)}
            />
            Skip public holidays in {countryNames[me.country]}
          </label>
        )}
        <p className="text-xs text-muted-foreground">
          Days already passed are not changed. Existing statuses on the chosen days are replaced.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!chosen} onClick={apply}>
            <Check />
            Apply model
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const PHOTO_SIZE = 256;
/** Crops to a centred square and shrinks the image so it stays light in memory. */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PHOTO_SIZE;
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("Canvas unavailable"));
      context.drawImage(
        image,
        (image.width - side) / 2,
        (image.height - side) / 2,
        side,
        side,
        0,
        0,
        PHOTO_SIZE,
        PHOTO_SIZE,
      );
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This file is not a readable image."));
    };
    image.src = url;
  });
}
export function EditProfileDialog({ onClose }: { onClose: () => void }) {
  const { me, googlePhoto, updateMyProfile } = useTeam();
  const [name, setName] = useState(me.name);
  const [role, setRole] = useState(me.role);
  const [photo, setPhoto] = useState<string | null>(me.photo);
  const [country, setCountry] = useState<Country | "">(me.country ?? "");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const preview = { ...me, name: name || me.name, photo };
  async function pick(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    try {
      setPhoto(await readPhoto(file));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "This image could not be read.");
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>My profile</DialogTitle>
        <DialogDescription>
          Your name and photo are shown to your colleagues. Changes last for this session.
        </DialogDescription>
        <div className="flex items-center gap-4 py-3">
          <Avatar employee={preview} size={70} />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => input.current?.click()}
            >
              <Camera /> Upload a photo
            </Button>
            {googlePhoto && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={photo === googlePhoto}
                onClick={() => setPhoto(googlePhoto)}
              >
                Use my Google photo
              </Button>
            )}
            {photo && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                <Trash2 /> Remove
              </Button>
            )}
            <input
              ref={input}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Profile photo"
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <div className="grid grid-cols-2 gap-5 border-t py-5 max-sm:grid-cols-1">
          <label>
            <span className="label">Full name</span>
            <input
              className="form-control w-full"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            <span className="label">Job title</span>
            <input
              className="form-control w-full"
              value={role}
              maxLength={80}
              onChange={(e) => setRole(e.target.value)}
            />
          </label>
          <div className="col-span-2 max-sm:col-span-1">
            <p className="label">Location (country) · used for public holidays</p>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => (
                <Button
                  key={c}
                  type="button"
                  variant="outline"
                  className={
                    country === c ? "border-[#F5D36A] bg-[#FFF7D6] text-foreground" : "bg-card"
                  }
                  onClick={() => setCountry(country === c ? "" : c)}
                >
                  <Flag country={c} size={18} />
                  {countryNames[c]}
                  {country === c && <Check />}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <p className="label">Email</p>
            <p className="text-sm">{me.email || "—"}</p>
          </div>
          <div>
            <p className="label">Company</p>
            <p className="text-sm">{me.company || "—"}</p>
          </div>
          <div>
            <p className="label">Team</p>
            <p className="text-sm">{me.team || "No team"}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!name.trim() || !role.trim()}
            onClick={() => {
              updateMyProfile({ name, role, photo, country: country || null });
              onClose();
            }}
          >
            <Check /> Save profile
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
