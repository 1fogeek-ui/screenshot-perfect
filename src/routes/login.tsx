import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Workspace access · Worky" },
      { name: "description", content: "Open the Worky demo workspace." },
      { property: "og:title", content: "Workspace access · Worky" },
      { property: "og:description", content: "Open your team availability workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
});
