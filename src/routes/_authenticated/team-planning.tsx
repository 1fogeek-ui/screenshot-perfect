import { createFileRoute } from "@tanstack/react-router";
import { PlanningPage } from "@/components/team/views";
export const Route = createFileRoute("/_authenticated/team-planning")({
  head: () => ({
    meta: [
      { title: "Team planning · Workly" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Workly. Team planning for your team.",
      },
      { property: "og:title", content: "Team planning · Workly" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. Team planning in Workly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlanningPage,
});
