import type { Metadata } from "next";
import { saveSettings } from "@/app/actions/admin";
import { Head } from "@/components/admin-ui";
import { requireAdmin } from "@/lib/auth";
import { getSettings, onlinePaymentReady } from "@/lib/settings";
import { SettingsForm } from "./settings-form";
export const metadata: Metadata = { title: "Settings" };
export default async function Settings() {
  await requireAdmin();
  const s = await getSettings();
  return <div className="max-w-3xl"><Head title="Settings" /><SettingsForm action={saveSettings} s={s} online={onlinePaymentReady()} /></div>;
}
