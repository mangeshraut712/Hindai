"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { triggerHapticOnPress, triggerHapticOnSuccess } from "@/lib/haptics";

export function ReplyCopy({ content }: { content: string }) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    if (status === "pending") return;
    triggerHapticOnPress();
    setStatus("pending");
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      setStatus("failed");
      return;
    }
    setStatus("copied");
    triggerHapticOnSuccess();
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 px-2"
        aria-label="Copy reply"
        aria-disabled={status === "pending"}
        onClick={copy}
      >
        {status === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
      <span role="status" className="basis-full text-xs empty:sr-only">
        {status === "failed" &&
          "Could not copy. Select the reply and copy it manually, or try again."}
        {status === "pending" && "Copying reply…"}
        {status === "copied" && "Reply copied"}
      </span>
    </>
  );
}
