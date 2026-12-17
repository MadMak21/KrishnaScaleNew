import { createFileRoute } from "@tanstack/react-router";
import { Showroom } from "@/components/Showroom";
export const Route = createFileRoute("/custom-weighing-scales")({
  component: () => <Showroom page="custom" />,
});
