"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        className="h-10 w-10 rounded-full border border-border bg-card"
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="h-10 w-10 rounded-full border border-border bg-card text-foreground transition-all duration-200 hover:border-brand hover:bg-accent dark:hover:text-brand"
    >
      {isDark ? (
        <HugeiconsIcon
          icon={Sun03Icon}
          size={18}
          strokeWidth={1.8}
          className="transition-transform duration-200 rotate-0 scale-100"
        />
      ) : (
        <HugeiconsIcon
          icon={Moon02Icon}
          size={18}
          strokeWidth={1.8}
          className="transition-transform duration-200 rotate-0 scale-100"
        />
      )}
    </Button>
  );
}