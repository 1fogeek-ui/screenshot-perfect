import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/team/views";
export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Workly" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Workly. Settings for your team.",
      },
      { property: "og:title", content: "Settings · Workly" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. Settings in Workly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});
