import { createFileRoute } from "@tanstack/react-router";
import { Showroom } from "@/components/Showroom";
export const Route = createFileRoute("/heavy-duty-scales")({
  component: () => <Showroom page="scales" />,
});
