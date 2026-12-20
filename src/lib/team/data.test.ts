import { describe, expect, it } from "vitest";
import {
  addTeam,
  applyAccount,
  assignMember,
  companyFromEmail,
  computeVibe,
  countMoods,
  createDemoMoods,
  createDemoSchedule,
  createDirectory,
  employees,
  managerOf,
  removeMember,
  removeTeam,
  setManager,
  updateEmployee,
  updateSchedule,
} from "./data";
describe("Team availability rules", () => {
  it("includes 20 fictional employees", () => {
    expect(employees).toHaveLength(20);
  });
  it("sets a personal status on multiple selected days without changing colleagues", () => {
    const initial = createDemoSchedule();
    const result = updateSchedule(initial, "1", ["2026-12-07", "2026-12-08"], {
      status: "remote",
      location: "Home",
      message: "Available",
    });
    expect(result["1:2026-12-07"]?.status).toBe("remote");
    expect(result["1:2026-12-08"]?.status).toBe("remote");
    expect(result["2:2026-12-07"]).toEqual(initial["2:2026-12-07"]);
  });
  it("removes an existing status", () => {
    expect(
      updateSchedule(createDemoSchedule(), "1", ["2026-12-07"], null)["1:2026-12-07"],
    ).toBeUndefined();
  });
});
describe("Organization management", () => {
  it("starts with a manager for every seeded team", () => {
    const directory = createDirectory();
    expect(directory.teams).toHaveLength(6);
    const sre = directory.employees.find((e) => e.id === "1");
    expect(managerOf(directory, sre!)?.name).toBe("Alexandre Simon");
  });
  it("creates a team and puts its manager in it", () => {
    const next = addTeam(createDirectory(), "Key accounts", "3");
    const thomas = next.employees.find((e) => e.id === "3");
    expect(thomas?.team).toBe("Key accounts");
    expect(next.teams.find((t) => t.name === "Key accounts")?.managerId).toBe("3");
  });
  it("rejects duplicate and blank team names", () => {
    const base = createDirectory();
    expect(addTeam(base, "security", null)).toBe(base);
    expect(addTeam(base, "   ", null)).toBe(base);
  });
  it("moves a member and clears the manager of the team they leave", () => {
    const base = createDirectory();
    const moved = assignMember(base, "9", "Security");
    expect(moved.employees.find((e) => e.id === "9")?.team).toBe("Security");
    expect(moved.teams.find((t) => t.name === "Infrastructure / SRE")?.managerId).toBeNull();
  });
  it("removes a member without deleting them", () => {
    const next = removeMember(createDirectory(), "2");
    expect(next.employees).toHaveLength(20);
    expect(next.employees.find((e) => e.id === "2")?.team).toBe("");
  });
  it("deletes a team and leaves its members unassigned", () => {
    const next = removeTeam(createDirectory(), "Security");
    expect(next.teams.some((t) => t.name === "Security")).toBe(false);
    expect(next.employees.filter((e) => e.team === "")).toHaveLength(2);
    expect(next.employees).toHaveLength(20);
  });
  it("changes the manager and brings them into the team", () => {
    const next = setManager(createDirectory(), "Security", "2");
    expect(next.teams.find((t) => t.name === "Security")?.managerId).toBe("2");
    expect(next.employees.find((e) => e.id === "2")?.team).toBe("Security");
  });
});
describe("Profile", () => {
  it("updates name, title and photo, and recomputes initials", () => {
    const next = updateEmployee(createDirectory(), "1", {
      name: "  Ada   Lovelace ",
      role: "Engineer",
      photo: "data:image/jpeg;base64,abc",
    });
    const me = next.employees.find((e) => e.id === "1");
    expect(me).toMatchObject({ name: "Ada Lovelace", initials: "AL", role: "Engineer" });
    expect(me?.photo).toBe("data:image/jpeg;base64,abc");
  });
  it("ignores blank names and titles", () => {
    const me = updateEmployee(createDirectory(), "1", { name: " ", role: "" }).employees[0];
    expect(me?.name).toBe("Fissal Benali");
  });
  it("derives the company from a work email only", () => {
    expect(companyFromEmail("ada@shine.co")).toBe("Shine");
    expect(companyFromEmail("ada@gmail.com")).toBe("");
  });
  it("fills the signed-in person from their Google account", () => {
    const next = applyAccount(createDirectory(), "1", {
      email: "ada@shine.co",
      fullName: "Ada Lovelace",
      avatarUrl: "https://example.com/ada.jpg",
    });
    expect(next.employees[0]).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@shine.co",
      company: "Shine",
      photo: "https://example.com/ada.jpg",
    });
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
  it("counts answers and seeds demo moods for most people", () => {
    expect(countMoods(["happy", "happy", "calm"])).toEqual({ happy: 2, calm: 1 });
    expect(Object.keys(createDemoMoods()).length).toBeGreaterThan(10);
  });
});
