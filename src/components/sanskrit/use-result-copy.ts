import { useEffect, useRef, useState } from "react";

export function useResultCopy(text: string) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "failed">("idle");
  const attempt = useRef<symbol | null>(null);

  useEffect(() => {
    return () => {
      attempt.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== "copied") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 1400);
    return () => window.clearTimeout(timeout);
  }, [status]);

  function resetCopy() {
    attempt.current = null;
    setStatus("idle");
  }

  async function copy() {
    if (!text || status === "pending") return;
    const id = Symbol();
    attempt.current = id;
    setStatus("pending");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (id === attempt.current) setStatus("failed");
      return false;
    }
    if (id !== attempt.current) return;
    setStatus("copied");
    return true;
  }

  return {
    copy,
    resetCopy,
    copyLabel: status === "pending" ? "Copying…" : status === "copied" ? "Copied" : "Copy",
    copied: status === "copied",
    copyDisabled: !text || status === "pending",
    copyFailed: status === "failed",
  };
}
