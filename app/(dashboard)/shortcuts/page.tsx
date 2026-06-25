import React from "react";
import { Keyboard, ArrowRight, CornerDownLeft, Info, HelpCircle } from "lucide-react";

export const metadata = {
  title: "Keyboard Shortcuts - Tech World BD",
  description: "Reference guide for Tech World BD Quotation Manager keyboard shortcuts",
};

interface ShortcutItem {
  keys: string[];
  fallbackKeys?: string[];
  action: string;
  description: string;
}

interface ShortcutGroup {
  title: string;
  description: string;
  items: ShortcutItem[];
}

export default function ShortcutsPage() {
  const shortcutGroups: ShortcutGroup[] = [
    {
      title: "Global Navigation Shortcuts",
      description: "Quickly hop between the core sections of the application from anywhere.",
      items: [
        {
          keys: ["Ctrl", "N"],
          fallbackKeys: ["Alt", "N"],
          action: "Navigate to Create New Quotation page",
          description: "Opens a blank quotation draft form directly.",
        },
        {
          keys: ["Ctrl", "L"],
          fallbackKeys: ["Alt", "L"],
          action: "Navigate to Quotations Registry List",
          description: "Shows all drafted and finalized quotations.",
        },
      ],
    },
    {
      title: "Customer & Product Autocomplete",
      description: "Operate search suggestions dropdowns fluidly without a mouse.",
      items: [
        {
          keys: ["↓"],
          action: "Navigate Down",
          description: "Highlights the next suggestion in the dropdown registry list.",
        },
        {
          keys: ["↑"],
          action: "Navigate Up",
          description: "Highlights the previous suggestion in the dropdown registry list.",
        },
        {
          keys: ["Enter"],
          action: "Select Highlighted Option",
          description: "Confirms and autocompletes matching details (inserts data and closes list).",
        },
        {
          keys: ["Esc"],
          action: "Close Suggestions Menu",
          description: "Closes the suggestions overlay immediately without modifying field text.",
        },
      ],
    },
    {
      title: "Form Workflow Navigation",
      description: "Accelerate keyboard typing inside input details fields.",
      items: [
        {
          keys: ["Enter"],
          action: "Advance to Next Field",
          description: "Moves focus automatically to the next sequential input, dropdown, or text area.",
        },
      ],
    },
  ];

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Keyboard className="h-6 w-6 text-emerald-500" />
          System Keyboard Shortcuts
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Boost your productivity and draft quotations faster using built-in keyboard navigation hotkeys.
        </p>
      </div>

      {/* Shortcuts List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {shortcutGroups.map((group, gIdx) => (
          <div 
            key={gIdx} 
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow"
          >
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                {group.title}
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">{group.description}</p>
            </div>

            <div className="space-y-3.5 pt-2">
              {group.items.map((item, idx) => (
                <div key={idx} className="flex items-start justify-between gap-4 text-xs">
                  <div className="space-y-0.5 max-w-[65%]">
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                      {item.action}
                    </div>
                    <p className="text-[11px] text-zinc-550 dark:text-zinc-450 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      {item.keys.map((k, kIdx) => (
                        <React.Fragment key={kIdx}>
                          {kIdx > 0 && <span className="text-zinc-400 font-medium">+</span>}
                          <kbd className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded text-[10px] font-bold text-zinc-700 dark:text-zinc-300 shadow-sm font-mono leading-none">
                            {k}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </div>
                    {item.fallbackKeys && (
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] text-zinc-400 mr-0.5 font-medium">Or</span>
                        {item.fallbackKeys.map((k, kIdx) => (
                          <React.Fragment key={kIdx}>
                            {kIdx > 0 && <span className="text-zinc-400 font-medium">+</span>}
                            <kbd className="px-1.5 py-0.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-750 rounded text-[9px] font-semibold text-zinc-500 dark:text-zinc-400 font-mono leading-none">
                              {k}
                            </kbd>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Info Warning Alert Banner */}
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl flex items-start gap-3">
        <Info className="h-5 w-5 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1.5">
          <span className="font-bold text-emerald-800 dark:text-emerald-300">
            Modifier Keys Warning
          </span>
          <p className="text-emerald-700 dark:text-emerald-400/90 leading-relaxed">
            In some browsers, default system configurations may reserve <kbd className="px-1 py-0.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded font-semibold text-[10px] shadow-sm font-mono">Ctrl + N</kbd> or <kbd className="px-1 py-0.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded font-semibold text-[10px] shadow-sm font-mono">Ctrl + L</kbd> for system shortcuts. 
            If they do not trigger redirection in your browser, please use the alternative <kbd className="px-1 py-0.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded font-semibold text-[10px] shadow-sm font-mono">Alt + N</kbd> and <kbd className="px-1 py-0.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded font-semibold text-[10px] shadow-sm font-mono">Alt + L</kbd> hotkeys.
          </p>
        </div>
      </div>
    </div>
  );
}
