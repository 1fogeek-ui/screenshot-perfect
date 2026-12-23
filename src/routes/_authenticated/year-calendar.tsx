import { createFileRoute } from "@tanstack/react-router";
import { YearCalendar } from "@/components/team/year";
export const Route = createFileRoute("/_authenticated/year-calendar")({
  head: () => ({
    meta: [
      { title: "Year calendar · Workly" },
      {
        name: "description",
        content: "Plan your leave and see public holidays across the whole year in Workly.",
      },
      { property: "og:title", content: "Year calendar · Workly" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: YearCalendar,
});
