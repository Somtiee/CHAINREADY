"use client";

import { useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/utils";

export function CopyButton({
  value,
  label = "Copy",
  className,
  size = "icon-sm",
}: {
  value: string;
  label?: string;
  className?: string;
  size?: "icon-sm" | "sm";
}) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    try {
      await copyText(value);
      setState("copied");
      window.setTimeout(() => setState("idle"), 1600);
    } catch {
      setState("error");
      window.setTimeout(() => setState("idle"), 2200);
    }
  }

  const Icon = state === "copied" ? Check : state === "error" ? TriangleAlert : Copy;

  if (size === "sm") {
    return (
      <Button type="button" variant="ghost" size="sm" onClick={handleCopy} className={className}>
        <Icon className="size-3.5" aria-hidden="true" />
        {state === "copied" ? "Copied" : label}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={handleCopy}
      className={className}
      aria-label={state === "copied" ? "Copied" : label}
      title={state === "error" ? "Clipboard unavailable" : label}
    >
      <Icon className="size-3.5" aria-hidden="true" />
    </Button>
  );
}
