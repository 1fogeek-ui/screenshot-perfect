import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Workspace access · Workly" },
      { name: "description", content: "Open your Workly workspace." },
      { property: "og:title", content: "Workspace access · Workly" },
      { property: "og:description", content: "Open your team availability workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
});
