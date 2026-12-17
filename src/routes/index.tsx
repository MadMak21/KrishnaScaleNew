import { createFileRoute } from "@tanstack/react-router";
import { Showroom } from "@/components/Showroom";
export const Route = createFileRoute("/")({
  component: () => <Showroom page="home" />,
});
