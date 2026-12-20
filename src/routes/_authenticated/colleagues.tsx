import { createFileRoute } from "@tanstack/react-router";
import { Colleagues } from "@/components/team/views";
export const Route = createFileRoute("/_authenticated/colleagues")({
  head: () => ({
    meta: [
      { title: "Colleagues · Worky" },
      {
        name: "description",
        content:
          "Plan work locations and stay connected with your colleagues in Worky. Colleagues for your team.",
      },
      { property: "og:title", content: "Colleagues · Worky" },
      {
        property: "og:description",
        content: "A shared view of team availability and work locations. Colleagues in Worky.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Colleagues,
});
