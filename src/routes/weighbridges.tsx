import { createFileRoute } from "@tanstack/react-router";
import { Showroom } from "@/components/Showroom";
export const Route = createFileRoute("/weighbridges")({
  component: () => <Showroom page="bridge" />,
});
