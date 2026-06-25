import { getSettings } from "@/features/settings/actions";
import { getCurrentUser } from "@/lib/auth";
import SettingsContainer from "./SettingsContainer";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/login");
  }

  // Sales representatives cannot access settings
  if (currentUser.role === "sales") {
    redirect("/");
  }

  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          System Settings
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Configure company profile information, manage user credentials, and assign roles.
        </p>
      </div>

      <SettingsContainer initialSettings={settings} userRole={currentUser.role} />
    </div>
  );
}
