import type { Metadata } from "next";
import { CloudDashboard } from "@/components/app/cloud-dashboard";
export const metadata: Metadata = { title: "Cloud dashboard" };
export default function CloudPage() { return <CloudDashboard/>; }

