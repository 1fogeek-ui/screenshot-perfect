import { describe, expect, it } from "vitest";
import { createDemoSchedule, employees, updateSchedule } from "./data";
describe("Team availability rules", () => {
  it("includes 20 fictional employees", () => {
    expect(employees).toHaveLength(20);
  });
  it("sets a personal status on multiple selected days without changing colleagues", () => {
    const initial = createDemoSchedule();
    const result = updateSchedule(initial, 1, ["2026-12-07", "2026-12-08"], {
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
      updateSchedule(createDemoSchedule(), 1, ["2026-12-07"], null)["1:2026-12-07"],
    ).toBeUndefined();
  });
});
