import type { Metadata } from "next";
import { AppOverview } from "@/components/app/app-overview";

export const metadata: Metadata = {
  title: "Workspace overview",
};

export default function AppPage() {
  return <AppOverview />;
}
