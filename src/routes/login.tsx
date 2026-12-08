import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Workspace access · CrossTeamSpace" },
      { name: "description", content: "Open the CrossTeamSpace demo workspace." },
      { property: "og:title", content: "Workspace access · CrossTeamSpace" },
      { property: "og:description", content: "Open your team availability workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
});
