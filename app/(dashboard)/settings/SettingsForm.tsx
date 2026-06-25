"use client";

import { useState } from "react";
import { Save, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { updateSettings } from "@/features/settings/actions";

interface Settings {
  companyName: string;
  address: string;
  email: string;
  phone: string;
  website: string;
}

interface SettingsFormProps {
  initialSettings: Settings;
}

export default function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [companyName, setCompanyName] = useState(initialSettings.companyName);
  const [address, setAddress] = useState(initialSettings.address);
  const [email, setEmail] = useState(initialSettings.email);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [website, setWebsite] = useState(initialSettings.website);

  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return showToast("Company Name is required", "warning");
    if (!address.trim()) return showToast("Address is required", "warning");
    if (!phone.trim()) return showToast("Phone is required", "warning");

    setLoading(true);
    try {
      await updateSettings({
        companyName,
        address,
        email,
        phone,
        website,
      });
      showToast("Company settings updated successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to update settings", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter") {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA"
      ) {
        // Exclude buttons and submit fields
        if (
          target.tagName === "INPUT" &&
          ((target as HTMLInputElement).type === "submit" ||
            (target as HTMLInputElement).type === "button")
        ) {
          return;
        }

        e.preventDefault();
        const form = e.currentTarget;
        const index = Array.prototype.indexOf.call(form.elements, target);
        
        for (let i = index + 1; i < form.elements.length; i++) {
          const nextEl = form.elements[i] as HTMLElement;
          if (
            (nextEl.tagName === "INPUT" ||
              nextEl.tagName === "SELECT" ||
              nextEl.tagName === "TEXTAREA") &&
            !(nextEl as any).disabled &&
            (nextEl as any).tabIndex !== -1
          ) {
            nextEl.focus();
            break;
          }
        }
      }
    }
  };

  const handleResetToDefault = () => {
    setCompanyName("Tech World BD");
    setAddress(
      "Shop-1015, Level-10, ECS Computer City Center (Multiplan Center), New Elephant Road, Dhaka - 1205"
    );
    setEmail("techworldbd2022@gmail.com");
    setPhone("01850-158889");
    setWebsite("www.techworld-bd.com");
    showToast("Form reset to Tech World BD defaults. Remember to save changes.", "info");
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
      <form onSubmit={handleSave} onKeyDown={handleKeyDown} className="p-6 space-y-4">
        {/* Company Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
            Company Name *
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 font-medium text-zinc-800 dark:text-zinc-150"
            required
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
            Company Address *
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 font-medium text-zinc-800 dark:text-zinc-150"
            required
          />
        </div>

        {/* Contact details grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Phone Number *
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 font-medium text-zinc-800 dark:text-zinc-150"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 font-medium text-zinc-800 dark:text-zinc-150"
            />
          </div>
        </div>

        {/* Website */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
            Website URL
          </label>
          <input
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm bg-zinc-50 dark:bg-zinc-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200 font-medium text-zinc-800 dark:text-zinc-150"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-5 border-t border-zinc-200 dark:border-zinc-800 mt-6">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg text-xs font-medium transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-200 dark:text-zinc-950 text-white rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
