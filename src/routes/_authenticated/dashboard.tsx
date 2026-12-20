import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/team/dashboard";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · Workly" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Workly. Dashboard for your team.",
      },
      { property: "og:title", content: "Dashboard · Workly" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. Dashboard in Workly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
