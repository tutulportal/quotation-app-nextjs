"use client";

import { useEffect, useState } from "react";
import { Clock, Calendar, LogOut } from "lucide-react";

interface UserProfile {
  username: string;
  name: string | null;
  role: string;
}

export default function Header() {
  const [time, setTime] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Update live clock
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setDate(
        now.toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Fetch user details client-side
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
        }
      })
      .catch((err) => console.error("Failed to load header user:", err));

    return () => clearInterval(interval);
  }, []);

  const getRoleBadge = (roleName: string) => {
    switch (roleName) {
      case "admin":
        return "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900";
      case "manager":
        return "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900";
      default:
        return "bg-zinc-50 dark:bg-zinc-800/30 text-zinc-600 dark:text-zinc-450 border-zinc-200 dark:border-zinc-700";
    }
  };

  return (
    <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between px-8 shadow-sm">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          POS Workspace
        </h2>
        <span className="text-xs px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded border border-zinc-200 dark:border-zinc-700">
          v1.0.0
        </span>
      </div>

      <div className="flex items-center gap-6 text-zinc-550 dark:text-zinc-400 text-sm font-medium">
        {/* Date and Time widgets */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-400" />
            <span>{date || "Loading date..."}</span>
          </div>
          <div className="flex items-center gap-2 border-l border-zinc-200 dark:border-zinc-800 pl-4 h-5">
            <Clock className="h-4 w-4 text-emerald-500" />
            <span className="tabular-nums font-mono text-zinc-700 dark:text-zinc-300">
              {time || "00:00:00 AM"}
            </span>
          </div>
        </div>

        {/* User account profile metadata and log out trigger link */}
        {user && (
          <div className="flex items-center gap-4 border-l border-zinc-200 dark:border-zinc-800 pl-6 h-8">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 leading-tight">
                {user.name || `@${user.username}`}
              </span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider leading-none mt-0.5 border ${getRoleBadge(user.role)}`}>
                {user.role}
              </span>
            </div>

            <a
              href="/api/auth/logout"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-zinc-650 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-450 rounded-lg text-xs font-semibold transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
