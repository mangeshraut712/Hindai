"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, Download, GraduationCap, Share2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicUrl } from "@/lib/site";
import { studyPaths } from "@/lib/study-paths";

const STORAGE_KEY = "hindai.study-path-progress";

type SavedState = Record<
  string,
  {
    saved: boolean;
    completedStepIds: string[];
  }
>;

function readProgress(): SavedState {
  const state = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  if (
    !state ||
    typeof state !== "object" ||
    Array.isArray(state) ||
    !Object.values(state as SavedState).every(
      (entry) => entry && typeof entry.saved === "boolean" && Array.isArray(entry.completedStepIds)
    )
  ) {
    throw new Error("Invalid study path progress");
  }
  return state;
}

export function StudyPathBoard() {
  const [savedState, setSavedState] = useState<SavedState>({});
  const [failedPath, setFailedPath] = useState<string | null>(null);

  useEffect(() => {
    function refresh(event?: StorageEvent) {
      if (event && event.key !== null && event.key !== STORAGE_KEY) return;
      try {
        setSavedState(readProgress());
        // A refreshed control can now perform the opposite action.
        setFailedPath(null);
      } catch {
        // Keep the last readable state. A failed edit reports the problem on its card.
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const persist = (id: string, update: (current: SavedState[string]) => SavedState[string]) => {
    try {
      // Another tab may have saved before its storage event reaches this page.
      const latest = readProgress();
      const current = latest[id] ?? { saved: false, completedStepIds: [] };
      const next = { ...latest, [id]: update(current) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSavedState(next);
      setFailedPath(null);
    } catch {
      setFailedPath(id);
    }
  };

  const sharePath = async (pathId: string) => {
    const url = new URL(publicUrl(`/study-paths/#${pathId}`), window.location.origin).href;
    if (navigator.share) {
      await navigator.share({
        title: "Hind AI Study Path",
        text: "Explore this guided study path on Hind AI.",
        url,
      });
      return;
    }

    await navigator.clipboard.writeText(url);
  };

  const exportPath = async (path: (typeof paths)[number]) => {
    const exportText = [
      path.title,
      path.summary,
      `Audience: ${path.audience}`,
      `Duration: ${path.duration}`,
      `Goal: ${path.goal}`,
      "",
      ...path.steps.map(
        (step, index) =>
          `${index + 1}. ${step.title}\n${step.description}\nOpen: ${new URL(publicUrl(step.href), window.location.origin).href}`
      ),
    ].join("\n\n");

    await navigator.clipboard.writeText(exportText);
  };

  const paths = useMemo(
    () =>
      studyPaths.map((path) => {
        const state = savedState[path.id] || {
          saved: false,
          completedStepIds: [],
        };
        const completedStepIds = new Set(state.completedStepIds);
        const completed = path.steps.filter((step) => completedStepIds.has(step.id));
        return {
          ...path,
          saved: state.saved,
          completedStepIds,
          progress: Math.round((completed.length / path.steps.length) * 100),
        };
      }),
    [savedState]
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {paths.map((path) => {
        const audienceIcon =
          path.audience === "teacher" ? (
            <Users className="size-5" />
          ) : (
            <GraduationCap className="size-5" />
          );

        return (
          <div key={path.id} id={path.id} className="surface-panel p-6">
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
                  {audienceIcon}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={path.saved ? "premium" : "outline"}
                    size="sm"
                    onClick={() =>
                      persist(path.id, (current) => ({ ...current, saved: !path.saved }))
                    }
                  >
                    <Bookmark className="size-4" />
                    {path.saved ? "Saved" : "Save path"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => sharePath(path.id)}>
                    <Share2 className="size-4" />
                    Share
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportPath(path)}>
                    <Download className="size-4" />
                    Export
                  </Button>
                </div>
              </div>

              {failedPath === path.id && (
                <p role="alert" className="mt-3 text-sm">
                  Could not save this change. Check browser storage and try again.
                </p>
              )}
              <p className="text-muted-foreground mt-5 text-[11px] tracking-[0.28em] uppercase">
                {path.audience} • {path.duration}
              </p>
              <h2 className="text-foreground mt-2 text-3xl font-semibold tracking-[-0.04em]">
                {path.title}
              </h2>
              <p className="text-muted-foreground mt-3 text-sm leading-7">{path.summary}</p>
              <p className="text-foreground/84 mt-3 text-sm leading-7">{path.goal}</p>

              <div className="border-border/60 bg-background/75 text-muted-foreground mt-5 rounded-full border px-4 py-2 text-xs">
                Progress: {path.progress}% complete
              </div>

              <div className="mt-6 space-y-3">
                {path.steps.map((step) => {
                  const completed = path.completedStepIds.has(step.id);
                  return (
                    <div
                      key={step.id}
                      className="border-border/60 bg-background/75 rounded-[22px] border p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-foreground text-sm font-medium">{step.title}</p>
                          <p className="text-muted-foreground mt-2 text-xs leading-6">
                            {step.description}
                          </p>
                        </div>
                        {completed ? <CheckCircle2 className="text-primary mt-0.5 size-5" /> : null}
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={step.href}>Open step</Link>
                        </Button>
                        <Button
                          variant={completed ? "secondary" : "ghost"}
                          size="sm"
                          onClick={() => {
                            persist(path.id, (current) => {
                              const ids = new Set(current.completedStepIds);
                              if (completed) ids.delete(step.id);
                              else ids.add(step.id);
                              return { ...current, completedStepIds: [...ids] };
                            });
                          }}
                        >
                          {completed ? "Undo" : "Mark complete"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
