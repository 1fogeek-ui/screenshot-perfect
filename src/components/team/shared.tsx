import { useRef, useState } from "react";
import {
  Building2,
  Laptop,
  Sun,
  Coffee,
  Plane,
  MapPin,
  Minus,
  Check,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Trash2,
  Crown,
} from "lucide-react";
import { format, addDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  TODAY,
  statuses,
  dateKey,
  entryKey,
  isManager,
  managerOf,
  type Status,
  type Employee,
} from "@/lib/team/data";
import { useTeam } from "@/lib/team/context";
export const statusIcons = {
  office: Building2,
  remote: Laptop,
  holiday: Sun,
  absence: Coffee,
  trip: Plane,
  other: MapPin,
  unavailable: Minus,
};
export function StatusBadge({ status, small = false }: { status: Status; small?: boolean }) {
  const Icon = statusIcons[status];
  return (
    <span
      className={`status-${status} inline-flex items-center gap-1.5 rounded-md px-2 py-1 ${small ? "text-[10px]" : "text-xs"}`}
    >
      <Icon size={12} />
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
  return (
    <svg
      className="desk-art"
      viewBox="0 0 240 145"
      aria-label="A sunny workspace with a laptop and plant"
      role="img"
    >
      <g stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" fill="none">
        <path d="M35 104h178M51 105l-8 31m153-31 8 31" />
        <rect x="69" y="38" width="88" height="59" rx="5" className="avatar-bg-2" />
        <path d="M73 94h84l14 10H58z" className="portrait-shirt" />
        <path d="M79 49h43m-43 8h58m-58 8h27m-27 8h51" />
        <rect x="137" y="26" width="31" height="38" rx="4" className="avatar-bg-0" />
        <path d="m145 47 5 5 10-13" />
        <path d="M183 104l-5-27h27l-5 27z" className="avatar-bg-3" />
        <path
          d="M191 77V48m0 17c-15 0-22-12-12-17 8-2 12 17 12 17zm1-9c0-19 13-26 17-17 4 10-17 17-17 17z"
          className="avatar-bg-3"
        />
        <path d="M35 103V82h15v21m0-16c14-3 13 12 0 10" className="avatar-bg-4" />
        <path d="M44 71c-7-7 5-9 0-16" />
        <circle cx="197" cy="20" r="7" className="avatar-bg-4" />
        <path d="M197 7V3m0 34v-4m13-13h4m-34 0h4m23-10 3-3m-25 25 3-3" />
      </g>
      <path d="m25 37 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" className="avatar-bg-4" />
    </svg>
  );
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
    </div>
  );
}
export function ScheduleEditor({
  open,
  onOpenChange,
  initialDays,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDays?: string[];
}) {
  const { schedule, save, me } = useTeam();
  const existing = schedule[entryKey(me.id, initialDays?.[0] ?? dateKey(TODAY))];
  const [status, setStatus] = useState<Status>(existing?.status ?? "office");
  const [start, setStart] = useState(initialDays?.[0] ?? dateKey(TODAY));
  const [end, setEnd] = useState(initialDays?.at(-1) ?? dateKey(TODAY));
  const [location, setLocation] = useState(existing?.location ?? "Lyon office");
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
  function submit(remove = false) {
    const selected = days();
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
            const Icon = statusIcons[s];
            return (
              <Button
                key={s}
                variant="outline"
                className={
                  status === s ? `status-${s} border-foreground justify-start` : "justify-start"
                }
                onClick={() => {
                  setStatus(s);
                  setLocation(statuses[s].location);
                }}
              >
                <Icon />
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
            <p className="label">Work location</p>
            <p className="text-sm">{entry?.location ?? "Not set"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {entry && <StatusBadge status={entry.status} />}
          <span className="text-sm text-muted-foreground">{entry?.message}</span>
        </div>
        <p className="label mt-2">Upcoming availability</p>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }, (_, i) => addDays(day, i + 1)).map((d) => {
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
            className={entry?.status === status ? `status-${status} border-transparent` : "bg-card"}
            onClick={() =>
              save([dateKey(TODAY)], { status, location: statuses[status].location, message: "" })
            }
          >
            <Icon />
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
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <CalendarDays />
        Update my status
        <ArrowUpRight />
      </Button>
      {open && <ScheduleEditor open={open} onOpenChange={setOpen} />}
    </>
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
              updateMyProfile({ name, role, photo });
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
