import { createFileRoute } from "@tanstack/react-router";
import { MySchedule } from "@/components/team/views";
export const Route = createFileRoute("/_authenticated/my-schedule")({
  head: () => ({
    meta: [
      { title: "My schedule · Workly" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Workly. My schedule for your team.",
      },
      { property: "og:title", content: "My schedule · Workly" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. My schedule in Workly.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MySchedule,
});
