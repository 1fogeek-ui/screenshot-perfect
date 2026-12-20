import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  computeVibe,
  moodKeys,
  moods,
  type Mood,
  type MoodCounts,
  type Team,
  type Vibe,
  type VibeKind,
} from "@/lib/team/data";
import { moodDay, useTeam } from "@/lib/team/context";
import { teamVibeQuery } from "@/lib/team/remote";
import { AUTH_DISABLED } from "@/lib/auth/config";

const tones: Record<VibeKind, string> = {
  waiting: "status-unavailable",
  buzzing: "status-office",
  flow: "status-remote",
  focus: "status-trip",
  mixed: "status-holiday",
  breather: "status-absence",
};

export function MoodPicker() {
  const { myMood, setMyMood } = useTeam();
  return (
    <section aria-labelledby="mood-title" className="panel p-5">
      <h2 id="mood-title" className="text-base font-bold">
        How are you feeling today?
      </h2>
      <p className="mb-4 mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock size={12} />
        Only your team’s overall weather is shared, never your own answer.
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Your mood today">
        {moodKeys.map((key: Mood) => (
          <Button
            key={key}
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={myMood === key}
            className={myMood === key ? "border-foreground bg-accent" : "bg-card"}
            onClick={() => setMyMood(key)}
          >
            <span aria-hidden>{moods[key].emoji}</span>
            {moods[key].label}
          </Button>
        ))}
      </div>
    </section>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[10px] text-muted-foreground">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-foreground/70" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function WeatherCard({ team, vibe, counts }: { team: string; vibe: Vibe; counts: MoodCounts }) {
  const waiting = vibe.kind === "waiting";
  return (
    <section aria-label={`Weather for ${team}`} className="panel p-5">
      <p className="label mb-3">Team weather · {team}</p>
      <div className="flex items-start gap-4">
        <span
          className={`${tones[vibe.kind]} flex size-14 shrink-0 items-center justify-center rounded-xl text-3xl`}
          aria-hidden
        >
          {vibe.emoji}
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-bold">{vibe.title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{vibe.tip}</p>
        </div>
      </div>
      {!waiting && (
        <>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <Meter label="Energy" value={vibe.energy} />
            <Meter label="Positivity" value={vibe.positivity} />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs">
            {moodKeys
              .filter((key) => (counts[key] ?? 0) > 0)
              .map((key) => (
                <span key={key} title={moods[key].label}>
                  {moods[key].emoji} {counts[key]}
                </span>
              ))}
          </div>
        </>
      )}
      <p className="mt-4 text-[10px] text-muted-foreground">
        {vibe.responses} of {vibe.members} answered today
      </p>
    </section>
  );
}

/** Weather for one team. Real mode asks the database for totals only; demo mode uses fictional answers. */
export function TeamWeather({ team }: { team: Team | undefined }) {
  const { demoMoodCounts, employees } = useTeam();
  const remote = !AUTH_DISABLED;
  const reading = useQuery({
    ...teamVibeQuery(team?.id ?? "none", moodDay()),
    enabled: remote && Boolean(team?.id),
  });
  if (!team) return null;
  const members = employees.filter((e) => e.team === team.name).length;
  if (!remote) {
    const counts = demoMoodCounts(team.name);
    return <WeatherCard team={team.name} vibe={computeVibe(counts, members)} counts={counts} />;
  }
  if (reading.isError) {
    return (
      <section className="panel p-5 text-xs text-muted-foreground">
        The weather for {team.name} is not available to you.
      </section>
    );
  }
  const counts = (reading.data?.counts ?? {}) as MoodCounts;
  const vibe = computeVibe(counts, reading.data?.members ?? members);
  // Below the privacy threshold the server hides the mix but still reports how many answered.
  return (
    <WeatherCard
      team={team.name}
      vibe={{ ...vibe, responses: reading.data?.responses ?? 0 }}
      counts={counts}
    />
  );
}
