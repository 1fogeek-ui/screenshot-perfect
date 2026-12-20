import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/team/dashboard";
export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · Worky" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Worky. Dashboard for your team.",
      },
      { property: "og:title", content: "Dashboard · Worky" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. Dashboard in Worky.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
