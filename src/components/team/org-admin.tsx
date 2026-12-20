import { useState, type FormEvent } from "react";
import { Plus, Trash2, UserPlus, X, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTeam } from "@/lib/team/context";

export function ConfirmDelete({
  title,
  description,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function NewTeamDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (name: string) => void;
}) {
  const { teams, employees, createTeam } = useTeam();
  const [name, setName] = useState("");
  const [manager, setManager] = useState("");
  const clean = name.trim().replace(/\s+/g, " ");
  const duplicate = teams.some((t) => t.name.toLowerCase() === clean.toLowerCase());
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!clean || duplicate) return;
    createTeam(clean, manager || null);
    onCreated(clean);
    onClose();
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>New team</DialogTitle>
        <DialogDescription>Name your team and choose who manages it.</DialogDescription>
        <form onSubmit={submit} className="grid gap-5 pt-3">
          <label>
            <span className="label">Team name</span>
            <input
              className="form-control w-full"
              value={name}
              maxLength={60}
              autoFocus
              onChange={(e) => setName(e.target.value)}
            />
            {duplicate && (
              <span className="mt-1 block text-xs text-destructive">This team already exists.</span>
            )}
          </label>
          <label>
            <span className="label">Team manager (optional)</span>
            <select
              className="form-control w-full"
              value={manager}
              onChange={(e) => setManager(e.target.value)}
            >
              <option value="">No manager yet</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!clean || duplicate}>
              <Plus /> Create team
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AddMemberPicker({ team }: { team: string }) {
  const { employees, addMemberToTeam } = useTeam();
  const [value, setValue] = useState("");
  const candidates = employees
    .filter((e) => e.team !== team)
    .sort((a, b) => Number(a.team !== "") - Number(b.team !== "") || a.name.localeCompare(b.name));
  return (
    <div className="flex gap-2">
      <select
        className="form-control"
        aria-label="Person to add"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="">Add a member…</option>
        {candidates.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
            {e.team ? ` · ${e.team}` : " · unassigned"}
          </option>
        ))}
      </select>
      <Button
        variant="outline"
        disabled={!value}
        onClick={() => {
          addMemberToTeam(value, team);
          setValue("");
        }}
      >
        <UserPlus /> Add
      </Button>
    </div>
  );
}

export function RemoveMemberButton({ id, name }: { id: string; name: string }) {
  const { removeMemberFromTeam } = useTeam();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Remove ${name} from the team`}
      title="Remove from team"
      onClick={() => removeMemberFromTeam(id)}
    >
      <X />
    </Button>
  );
}
