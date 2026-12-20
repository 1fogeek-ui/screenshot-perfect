import { createFileRoute } from "@tanstack/react-router";
import { Teams } from "@/components/team/views";
export const Route = createFileRoute("/_authenticated/teams")({
  head: () => ({
    meta: [
      { title: "Teams · Workly" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Workly. Teams for your team.",
      },
      { property: "og:title", content: "Teams · Workly" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. Teams in Workly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Teams,
});
