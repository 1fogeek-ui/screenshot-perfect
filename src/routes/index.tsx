import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workly · Your team, connected" },
      { name: "description", content: "See where your colleagues are working this week." },
      { property: "og:title", content: "Workly · Your team, connected" },
      {
        property: "og:description",
        content: "Plan your workweek and see where your colleagues are working.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
