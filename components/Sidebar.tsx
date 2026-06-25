"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Package, 
  Layers, 
  Settings as SettingsIcon,
  MonitorCheck,
  Keyboard
} from "lucide-react";
import { clsx } from "clsx";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Quotations", href: "/quotations", icon: FileText },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Products", href: "/products", icon: Package },
  { name: "Categories", href: "/categories", icon: Layers },
  { name: "Shortcuts", href: "/shortcuts", icon: Keyboard },
  { name: "Settings", href: "/settings", icon: SettingsIcon },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setRole(data.user.role);
        }
      })
      .catch((err) => console.error("Failed to load sidebar user:", err));
  }, []);

  const visibleNavigation = navigation.filter((item) => {
    // Sales representatives cannot see or access settings
    if (item.href === "/settings" && role === "sales") {
      return false;
    }
    return true;
  });

  return (
    <aside className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col h-full text-zinc-300">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-zinc-800">
        <MonitorCheck className="h-6 w-6 text-emerald-500" />
        <div>
          <h1 className="font-bold text-sm text-white tracking-wide uppercase leading-none">
            Tech World BD
          </h1>
          <span className="text-[10px] text-zinc-400 font-medium tracking-wider">
            QUOTATION MANAGER
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        {visibleNavigation.map((item) => {
          // Exact match for dashboard, startswith for subpages
          const isActive = item.href === "/" 
            ? pathname === "/" 
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                isActive 
                  ? "bg-zinc-800 text-white shadow-sm ring-1 ring-white/10" 
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50"
              )}
            >
              <item.icon 
                className={clsx(
                  "h-4 w-4 transition-transform duration-200 group-hover:scale-110",
                  isActive ? "text-emerald-500" : "text-zinc-500 group-hover:text-zinc-300"
                )} 
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-zinc-800 text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-medium text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Offline SQLite Mode
        </div>
        <div className="text-[10px] text-zinc-550">
          Developed by{" "}
          <a
            href="https://github.com/tutulportal"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-500 hover:text-emerald-400 hover:underline transition-colors font-medium"
          >
            MD Shariful Islam Tutul
          </a>
        </div>
      </div>
    </aside>
  );
}
