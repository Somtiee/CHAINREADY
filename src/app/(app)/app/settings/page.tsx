import type { Metadata } from "next";
import { AccountSettings } from "@/components/app/account-settings";
export const metadata: Metadata = { title: "Account settings" };
export default function SettingsPage() { return <AccountSettings/>; }

