import { describe, expect, it } from "vitest";
import {
  companyFromEmail,
  computeVibe,
  entryKey,
  initialsOf,
  isManager,
  managerOf,
  updateSchedule,
  type Directory,
  type Employee,
  type Schedule,
} from "./data";

const person = (id: string, name: string, team: string): Employee => ({
  id,
  name,
  role: "Team member",
  team,
  initials: initialsOf(name),
  avatar: 0,
  email: "",
  company: "",
  photo: null,
  country: null,
});

describe("Planning", () => {
  const initial: Schedule = {
    [entryKey("b", "2026-12-07")]: { status: "office", location: "Office", message: "" },
  };
  it("sets a status on several days without touching colleagues", () => {
    const result = updateSchedule(initial, "a", ["2026-12-07", "2026-12-08"], {
      status: "remote",
      location: "Home",
      message: "Available",
    });
    expect(result["a:2026-12-07"]?.status).toBe("remote");
    expect(result["a:2026-12-08"]?.status).toBe("remote");
    expect(result["b:2026-12-07"]).toEqual(initial["b:2026-12-07"]);
  });
  it("removes an existing status", () => {
    const withStatus = updateSchedule(initial, "a", ["2026-12-07"], {
      status: "office",
      location: "Office",
      message: "",
    });
    expect(updateSchedule(withStatus, "a", ["2026-12-07"], null)["a:2026-12-07"]).toBeUndefined();
  });
  it("does not mutate the previous schedule", () => {
    const copy = { ...initial };
    updateSchedule(initial, "a", ["2026-12-09"], null);
    expect(initial).toEqual(copy);
  });
});

describe("Profile helpers", () => {
  it("builds initials from the first two words", () => {
    expect(initialsOf("  Ada   Lovelace ")).toBe("AL");
    expect(initialsOf("Cher")).toBe("C");
  });
  it("derives the company from a work email only", () => {
    expect(companyFromEmail("ada@shine.co")).toBe("Shine");
    expect(companyFromEmail("ada@gmail.com")).toBe("");
    expect(companyFromEmail("nonsense")).toBe("");
  });
});

describe("Team managers", () => {
  const directory: Directory = {
    employees: [person("1", "Ada Lovelace", "Core"), person("2", "Bob Stone", "Core")],
    teams: [{ id: "t", name: "Core", managerId: "1" }],
  };
  it("finds the manager of a team member, but not for the manager themself", () => {
    expect(managerOf(directory, directory.employees[1]!)?.name).toBe("Ada Lovelace");
    expect(managerOf(directory, directory.employees[0]!)).toBeNull();
  });
  it("knows who manages a team", () => {
    expect(isManager(directory, directory.employees[0]!)).toBe(true);
    expect(isManager(directory, directory.employees[1]!)).toBe(false);
  });
  it("returns no manager for someone without a team", () => {
    expect(managerOf(directory, person("3", "Cy Free", ""))).toBeNull();
  });
});

describe("Team weather", () => {
  it("stays hidden below the privacy threshold", () => {
    const vibe = computeVibe({ happy: 2 }, 5);
    expect(vibe.kind).toBe("waiting");
    expect(vibe.responses).toBe(2);
  });
  it("is buzzing when everyone is happy or motivated", () => {
    expect(computeVibe({ happy: 3, motivated: 2 }, 5).kind).toBe("buzzing");
  });
  it("goes into deep focus when half the team is in focus mode", () => {
    expect(computeVibe({ focus: 3, happy: 3 }, 6).kind).toBe("focus");
  });
  it("needs a breather when many are tired, stressed or unwell", () => {
    expect(computeVibe({ tired: 2, stressed: 1, happy: 3 }, 6).kind).toBe("breather");
  });
  it("is an easy flow for a calm, positive team", () => {
    expect(computeVibe({ calm: 3, happy: 1 }, 4).kind).toBe("flow");
  });
  it("is mixed when nothing dominates", () => {
    expect(computeVibe({ tired: 1, calm: 2, focus: 1, happy: 1 }, 5).kind).toBe("mixed");
  });
});

import { easterSunday, holidaysOn } from "./holidays";

describe("public holidays", () => {
  it("computes Easter", () => {
    expect(easterSunday(2026).toDateString()).toBe(new Date(2026, 3, 5).toDateString());
    expect(easterSunday(2025).toDateString()).toBe(new Date(2025, 3, 20).toDateString());
  });
  it("lists holidays per country", () => {
    const countries = (d: Date) =>
      holidaysOn(d)
        .map((h) => h.country)
        .sort();
    expect(countries(new Date(2026, 6, 14))).toEqual(["FR"]);
    expect(countries(new Date(2026, 11, 25))).toEqual(["ES", "FR", "NL", "PT"]);
    expect(countries(new Date(2026, 3, 27))).toEqual(["NL"]);
    expect(countries(new Date(2026, 3, 6))).toEqual(["FR", "NL"]);
    expect(countries(new Date(2026, 3, 3))).toEqual(["ES", "PT"]);
    expect(countries(new Date(2026, 6, 15))).toEqual([]);
  });
});

import { workingDaysFrom } from "./data";

describe("working days", () => {
  it("skips weekends", () => {
    const friday = new Date(2026, 11, 25);
    expect(workingDaysFrom(friday, 3, true).map((d) => d.getDate())).toEqual([28, 29, 30]);
    expect(workingDaysFrom(new Date(2026, 11, 26), 1).map((d) => d.getDate())).toEqual([28]);
  });
});

describe("Portugal holidays", () => {
  it("lists Portuguese holidays", () => {
    const pt = (d: Date) => holidaysOn(d).some((h) => h.country === "PT");
    expect(pt(new Date(2026, 5, 10))).toBe(true);
    expect(pt(new Date(2026, 3, 25))).toBe(true);
    expect(pt(new Date(2026, 5, 4))).toBe(true); // Corpus Christi 2026
    expect(pt(new Date(2026, 5, 12))).toBe(false);
  });
});
