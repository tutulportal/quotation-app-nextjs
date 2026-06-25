"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function GlobalShortcuts() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Support both Ctrl (or Command) and Alt keys as fallback
      const hasModifier = e.ctrlKey || e.metaKey || e.altKey;
      // Do not trigger if Shift is pressed
      if (hasModifier && !e.shiftKey) {
        const key = e.key.toLowerCase();
        if (key === "n") {
          e.preventDefault();
          router.push("/quotations/new");
        } else if (key === "l") {
          e.preventDefault();
          router.push("/quotations");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [router]);

  return null;
}
