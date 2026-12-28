"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Progress = {
  saved: number;
  failed: number;
  total: number;
  done: boolean;
  storageFull?: boolean;
  error?: string;
};

export function OfflineLibraryButton() {
  const [supported, setSupported] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);

  const startup = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSupported("serviceWorker" in navigator && process.env.NODE_ENV === "production");
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "OFFLINE_LIBRARY_PROGRESS") {
        setProgress(event.data as Progress);
      }
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);
    return () => {
      navigator.serviceWorker?.removeEventListener("message", onMessage);
      if (startup.current !== null) clearTimeout(startup.current);
      startup.current = null;
    };
  }, []);

  const save = async () => {
    if (startup.current !== null) return;
    setProgress({ saved: 0, failed: 0, total: 0, done: false });

    // ServiceWorkerContainer.ready can stay pending forever after a failed install.
    // Only the current attempt may start a download, even if activation arrives late.
    const fail = () => {
      if (startup.current !== timer) return;
      clearTimeout(timer);
      startup.current = null;
      setProgress({
        saved: 0,
        failed: 0,
        total: 0,
        done: true,
        error: "The offline reader could not start. Check your connection and try again.",
      });
    };
    const timer = setTimeout(fail, 15000);
    startup.current = timer;
    try {
      const workers = navigator.serviceWorker;
      const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const scope = new URL(base + "/", window.location.origin);
      let registration = await workers.getRegistration(scope.href);
      if (startup.current !== timer) return;
      if (registration?.scope !== scope.href || !registration.active) {
        registration = await workers.register(base + "/sw.js");
      }
      if (startup.current !== timer) return;
      if (!registration.active) registration = await workers.ready;
      if (startup.current !== timer) return;
      if (registration.scope !== scope.href || !registration.active) return fail();
      registration.active.postMessage({ type: "SAVE_OFFLINE_LIBRARY" });
      clearTimeout(timer);
      startup.current = null;
    } catch {
      fail();
    }
  };

  const label = progress?.error
    ? progress.error
    : progress?.done && progress.failed === 0
      ? "All exported site files are saved. External videos and AI still need internet."
      : progress?.done
        ? progress.storageFull
          ? "Device storage filled before the library finished."
          : "Some files could not be saved. Try again with a stable connection."
        : progress
          ? progress.total > 0
            ? "Saving " + progress.saved + " of " + progress.total + " files…"
            : "Preparing the library…"
          : "Download all exported pages, books, images and app files. External videos and AI require internet. This uses device storage.";

  return (
    <div className="border-border/60 bg-background/75 mt-5 rounded-2xl border p-4">
      <Button type="button" onClick={save} disabled={!supported || (!!progress && !progress.done)}>
        {progress?.done ? "Save again" : "Save full library offline"}
      </Button>
      <p role="status" className="text-muted-foreground mt-3 text-sm leading-6">
        {supported ? label : "Offline download is available on the published site."}
      </p>
      {progress && progress.total > 0 ? (
        <progress
          aria-label="Offline library download"
          className="mt-3 w-full"
          value={progress.saved + progress.failed}
          max={progress.total}
        />
      ) : null}
    </div>
  );
}
