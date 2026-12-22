import { addDays } from "date-fns";

export type Country = "FR" | "ES" | "NL" | "PT";
export type Holiday = { country: Country; name: string };

export const countryNames: Record<Country, string> = {
  FR: "France",
  ES: "Spain",
  NL: "Netherlands",
  PT: "Portugal",
};

/** Easter Sunday (Gregorian computus). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const key = (month: number, day: number) => `${month}-${day}`;
const cache = new Map<number, Map<string, Holiday[]>>();

function build(year: number): Map<string, Holiday[]> {
  const map = new Map<string, Holiday[]>();
  const add = (country: Country, date: Date, name: string) => {
    const k = key(date.getMonth() + 1, date.getDate());
    map.set(k, [...(map.get(k) ?? []), { country, name }]);
  };
  const fixed = (country: Country, month: number, day: number, name: string) =>
    add(country, new Date(year, month - 1, day), name);
  const easter = easterSunday(year);
  const rel = (n: number) => addDays(easter, n);

  // France
  fixed("FR", 1, 1, "New Year's Day");
  add("FR", rel(1), "Easter Monday");
  fixed("FR", 5, 1, "Labour Day");
  fixed("FR", 5, 8, "Victory in Europe Day");
  add("FR", rel(39), "Ascension Day");
  add("FR", rel(50), "Whit Monday");
  fixed("FR", 7, 14, "Bastille Day");
  fixed("FR", 8, 15, "Assumption");
  fixed("FR", 11, 1, "All Saints' Day");
  fixed("FR", 11, 11, "Armistice Day");
  fixed("FR", 12, 25, "Christmas Day");

  // Spain (national holidays; regions add their own)
  fixed("ES", 1, 1, "New Year's Day");
  fixed("ES", 1, 6, "Epiphany");
  add("ES", rel(-2), "Good Friday");
  fixed("ES", 5, 1, "Labour Day");
  fixed("ES", 8, 15, "Assumption");
  fixed("ES", 10, 12, "National Day");
  fixed("ES", 11, 1, "All Saints' Day");
  fixed("ES", 12, 6, "Constitution Day");
  fixed("ES", 12, 8, "Immaculate Conception");
  fixed("ES", 12, 25, "Christmas Day");

  // Netherlands
  fixed("NL", 1, 1, "New Year's Day");
  add("NL", rel(0), "Easter Sunday");
  add("NL", rel(1), "Easter Monday");
  const king = new Date(year, 3, 27);
  add("NL", king.getDay() === 0 ? new Date(year, 3, 26) : king, "King's Day");
  fixed("NL", 5, 5, "Liberation Day");
  add("NL", rel(39), "Ascension Day");
  add("NL", rel(49), "Whit Sunday");
  add("NL", rel(50), "Whit Monday");
  fixed("NL", 12, 25, "Christmas Day");
  fixed("NL", 12, 26, "Boxing Day");

  // Portugal
  fixed("PT", 1, 1, "New Year's Day");
  add("PT", rel(-2), "Good Friday");
  add("PT", rel(0), "Easter Sunday");
  fixed("PT", 4, 25, "Freedom Day");
  fixed("PT", 5, 1, "Labour Day");
  add("PT", rel(60), "Corpus Christi");
  fixed("PT", 6, 10, "Portugal Day");
  fixed("PT", 8, 15, "Assumption");
  fixed("PT", 10, 5, "Republic Day");
  fixed("PT", 11, 1, "All Saints' Day");
  fixed("PT", 12, 1, "Restoration of Independence");
  fixed("PT", 12, 8, "Immaculate Conception");
  fixed("PT", 12, 25, "Christmas Day");
  return map;
}

/** Public holidays falling on a given day, for France, Spain, the Netherlands and Portugal. */
export function holidaysOn(day: Date): Holiday[] {
  const year = day.getFullYear();
  let map = cache.get(year);
  if (!map) {
    map = build(year);
    cache.set(year, map);
  }
  return map.get(key(day.getMonth() + 1, day.getDate())) ?? [];
}

export function holidayTitle(list: Holiday[]): string {
  return list.map((h) => `${countryNames[h.country]}: ${h.name}`).join("\n");
}

export const countries: Country[] = ["FR", "ES", "NL", "PT"];
export function isCountry(value: unknown): value is Country {
  return value === "FR" || value === "ES" || value === "NL" || value === "PT";
}
/** Public holidays that apply to someone living in `country`. */
export function holidayFor(country: Country | null, day: Date): Holiday | undefined {
  return country ? holidaysOn(day).find((h) => h.country === country) : undefined;
}
