import { createFileRoute } from "@tanstack/react-router";
import { YearCalendar } from "@/components/team/year";
export const Route = createFileRoute("/_authenticated/team-leaves")({
  head: () => ({
    meta: [
      { title: "Team leaves · Workly" },
      {
        name: "description",
        content: "See who is on leave and plan your own days off across the year in Workly.",
      },
      { property: "og:title", content: "Team leaves · Workly" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: YearCalendar,
});
