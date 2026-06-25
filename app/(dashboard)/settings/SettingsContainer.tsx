"use client";

import { useState } from "react";
import SettingsForm from "./SettingsForm";
import UserAccounts from "./UserAccounts";
import BackupSettings from "./BackupSettings";
import { Building2, Users, Database } from "lucide-react";

interface SettingsContainerProps {
  initialSettings: any;
  userRole: string;
}

export default function SettingsContainer({ initialSettings, userRole }: SettingsContainerProps) {
  const [activeTab, setActiveTab] = useState<"company" | "users" | "backup">("company");
  const isAdmin = userRole === "admin";

  return (
    <div className="space-y-6">
      {/* Tabs Header - Only visible to admin users */}
      {isAdmin && (
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("company")}
            className={`flex items-center gap-2 pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "company"
                ? "border-emerald-500 text-zinc-900 dark:text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            <Building2 className="h-4 w-4" />
            Company Profile
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-2 pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "users"
                ? "border-emerald-500 text-zinc-900 dark:text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            <Users className="h-4 w-4" />
            User Accounts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("backup")}
            className={`flex items-center gap-2 pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "backup"
                ? "border-emerald-500 text-zinc-900 dark:text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300"
            }`}
          >
            <Database className="h-4 w-4" />
            Database Backup
          </button>
        </div>
      )}

      {/* Tab Panel contents */}
      {activeTab === "company" ? (
        <div className="max-w-xl mx-auto">
          <SettingsForm initialSettings={initialSettings} />
        </div>
      ) : activeTab === "users" ? (
        isAdmin && <UserAccounts />
      ) : (
        isAdmin && <BackupSettings />
      )}
    </div>
  );
}
