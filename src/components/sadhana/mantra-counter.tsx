"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleDot,
  History,
  Minus,
  RotateCcw,
  Save,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format-date";

type MantraPreset = {
  id: string;
  name: string;
  devanagari: string;
  meaning: string;
  focus: string;
};

type SessionEntry = {
  id: string;
  mantraId: string;
  mantraName: string;
  count: number;
  goal: number;
  completedAt: string;
};

const STORAGE_KEY = "hind-ai-sadhana-counter";
const HISTORY_KEY = "hind-ai-sadhana-history";

const mantraPresets: MantraPreset[] = [
  {
    id: "om-namah-shivaya",
    name: "Om Namah Shivaya",
    devanagari: "ॐ नमः शिवाय",
    meaning: "I bow to Shiva, the auspicious inner consciousness.",
    focus: "Calm, discipline, inner steadiness",
  },
  {
    id: "hare-krishna",
    name: "Hare Krishna Mahamantra",
    devanagari: "हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे",
    meaning: "A devotional remembrance of Krishna and divine grace.",
    focus: "Bhakti, joy, devotional attention",
  },
  {
    id: "gayatri",
    name: "Gayatri Mantra",
    devanagari: "ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं",
    meaning: "A prayer for illumination, wisdom, and clarity.",
    focus: "Morning practice, study, clarity",
  },
  {
    id: "mahamrityunjaya",
    name: "Mahamrityunjaya Mantra",
    devanagari: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्",
    meaning: "A prayer associated with healing, courage, and resilience.",
    focus: "Healing, protection, strength",
  },
];

const goals = [27, 54, 108, 216, 1008];

function readHistory(): SessionEntry[] {
  const stored = window.localStorage.getItem(HISTORY_KEY);
  if (stored === null) return [];
  const entries: unknown = JSON.parse(stored);
  if (
    !Array.isArray(entries) ||
    !entries.every(
      (entry) =>
        typeof entry?.id === "string" &&
        typeof entry.mantraId === "string" &&
        typeof entry.mantraName === "string" &&
        Number.isSafeInteger(entry.count) &&
        Number.isSafeInteger(entry.goal) &&
        typeof entry.completedAt === "string" &&
        Number.isFinite(Date.parse(entry.completedAt))
    )
  )
    throw new Error("Unreadable practice history");
  return entries;
}

export function MantraCounter() {
  const [selectedMantraId, setSelectedMantraId] = useState(mantraPresets[0].id);
  const [goal, setGoal] = useState(108);
  const [count, setCount] = useState(0);
  const [history, setHistory] = useState<SessionEntry[]>([]);
  const [historyError, setHistoryError] = useState("");
  const [counterError, setCounterError] = useState(false);
  const draftId = useRef<string | null>(null);
  const lastCounter = useRef<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const selectedMantra = useMemo(
    () => mantraPresets.find((mantra) => mantra.id === selectedMantraId) ?? mantraPresets[0],
    [selectedMantraId]
  );

  const progress = Math.min(100, Math.round((count / goal) * 100));
  const remaining = Math.max(goal - count, 0);
  const malaRounds = Math.floor(count / 108);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const saved = JSON.parse(stored);
        if (
          !mantraPresets.some((mantra) => mantra.id === saved?.selectedMantraId) ||
          !goals.includes(saved.goal) ||
          !Number.isSafeInteger(saved.count) ||
          saved.count < 0
        ) {
          throw new Error("Unreadable counter");
        }
        setSelectedMantraId(saved.selectedMantraId);
        setGoal(saved.goal);
        draftId.current = typeof saved.draftId === "string" ? saved.draftId : null;
        setCount(saved.count);
        lastCounter.current = stored;
      }
    } catch {
      setCounterError(true);
    }
    try {
      const sessions = readHistory();
      setHistory(sessions);
      // The history write may have succeeded even if resetting the counter failed.
      if (sessions.some((session) => session.id === draftId.current)) {
        draftId.current = null;
        setCount(0);
      }
    } catch {
      setHistoryError("Could not load saved sessions. Check browser storage before saving.");
    }
    setHydrated(true);
  }, []);

  const selectedMantraIdRef = useRef(selectedMantraId);
  useEffect(() => {
    selectedMantraIdRef.current = selectedMantraId;
  }, [selectedMantraId]);

  useEffect(() => {
    const handleSetActiveMantra = (event: Event) => {
      const mantraId = (event as CustomEvent<{ mantraId?: string }>).detail?.mantraId;
      if (!mantraId) {
        return;
      }
      // Re-applying the mantra already on the mala must keep the count.
      // A different mantra starts a new japa.
      if (mantraId !== selectedMantraIdRef.current) {
        setCount(0);
      }
      setSelectedMantraId(mantraId);
    };

    window.addEventListener("set-active-mantra", handleSetActiveMantra);
    return () => {
      window.removeEventListener("set-active-mantra", handleSetActiveMantra);
    };
  }, []);

  // Hydrating this tab should never write defaults back to browser storage.
  const counterReady = useRef(false);
  useEffect(() => {
    if (!hydrated) return;
    if (!counterReady.current) {
      counterReady.current = true;
      return;
    }
    // A reset ends the local draft even when its storage write is rejected.
    if (count === 0) draftId.current = null;
    try {
      // Preserve unread progress and changes made in another tab.
      if (window.localStorage.getItem(STORAGE_KEY) !== lastCounter.current) {
        setCounterError(true);
        return;
      }
      // Only a successfully stored count change creates a new revision. Goal and
      // mantra edits still describe the same chants in other tabs.
      const previousCount = lastCounter.current ? JSON.parse(lastCounter.current).count : 0;
      const nextId =
        count > 0 && (count !== previousCount || !draftId.current)
          ? (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`)
          : draftId.current;
      const next = JSON.stringify({ selectedMantraId, goal, count, draftId: nextId });
      window.localStorage.setItem(STORAGE_KEY, next);
      draftId.current = nextId;
      lastCounter.current = next;
      setCounterError(false);
    } catch {
      setCounterError(true);
    }
  }, [count, goal, hydrated, selectedMantraId]);

  const increment = () => {
    const nextCount = count + 1;
    setCount(nextCount);

    trackEvent("sadhana_count_incremented", {
      mantra_id: selectedMantraId,
      count: nextCount,
      goal,
    });

    if (nextCount === 1) {
      trackEvent("sadhana_session_started", {
        mantra_id: selectedMantraId,
        goal,
      });
    }

    if ([27, 54, 108, 216, 1008].includes(nextCount)) {
      trackEvent("sadhana_milestone_reached", {
        mantra_id: selectedMantraId,
        count: nextCount,
      });
    }
  };

  const decrement = () => {
    setCount((current) => Math.max(0, current - 1));
  };

  const resetSession = () => {
    setCount(0);
    trackEvent("sadhana_session_reset", {
      mantra_id: selectedMantraId,
      goal,
    });
  };

  const completeSession = () => {
    if (count === 0) {
      return;
    }

    const entry: SessionEntry = {
      id: draftId.current ?? `${Date.now()}`,
      mantraId: selectedMantra.id,
      mantraName: selectedMantra.name,
      count,
      goal,
      completedAt: new Date().toISOString(),
    };

    try {
      // Another tab may have saved or cleared history since this counter mounted.
      const sessions = readHistory();
      const completed = draftId.current && sessions.find((session) => session.id === entry.id);
      if (completed) {
        if (completed.count !== count) {
          setHistoryError(
            "Session not saved. A different count was already saved. Review your recent sessions before resetting."
          );
          setHistory(sessions);
          return;
        }
        // Follow a completed reset, but never adopt an unrelated active counter.
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored && JSON.parse(stored)?.count === 0) lastCounter.current = stored;
        setHistory(sessions);
        setHistoryError("");
        setCount(0);
        return;
      }
      const updated = [entry, ...sessions].slice(0, 8);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      setHistory(updated);
      setHistoryError("");
    } catch {
      setHistoryError(
        "Session not saved. Your count is still here. Check browser storage and try Save session again."
      );
      return;
    }
    setCount(0);
    trackEvent("sadhana_session_completed", {
      mantra_id: selectedMantra.id,
      count,
      goal,
      completed: count >= goal,
    });
  };

  const selectMantra = (mantraId: string) => {
    setSelectedMantraId(mantraId);
    trackEvent("sadhana_mantra_selected", { mantra_id: mantraId });
  };

  const selectGoal = (nextGoal: number) => {
    setGoal(nextGoal);
    trackEvent("sadhana_goal_changed", {
      mantra_id: selectedMantraId,
      goal: nextGoal,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]" data-hydrated={hydrated}>
      <Card className="overflow-hidden">
        <CardHeader className="border-border/60 border-b">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow">Digital japa mala</p>
              <CardTitle className="mt-4 font-serif text-4xl tracking-[-0.03em] sm:text-5xl">
                {selectedMantra.name}
              </CardTitle>
              <p className="font-devanagari text-primary mt-3 text-3xl leading-snug">
                {selectedMantra.devanagari}
              </p>
            </div>
            <div className="border-border/70 bg-background/70 text-muted-foreground rounded-2xl border px-4 py-3 text-sm">
              <span className="block text-[11px] tracking-[0.24em] uppercase">Focus</span>
              <span className="text-foreground mt-1 block">{selectedMantra.focus}</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 pt-6">
          <p className="text-muted-foreground max-w-3xl text-sm leading-7">
            {selectedMantra.meaning} Use this counter like a simple mala: tap once per chant, set
            your sankalpa, and save completed sessions locally on this device.
          </p>

          <div className="border-primary/20 bg-primary/5 rounded-[28px] border p-5 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-muted-foreground text-[11px] tracking-[0.28em] uppercase">
                  Current count
                </p>
                <div className="mt-3 flex items-end gap-3">
                  <span className="text-foreground font-serif text-7xl leading-none font-semibold sm:text-8xl">
                    <span data-testid="sadhana-count">{count}</span>
                  </span>
                  <span className="text-muted-foreground pb-3 text-sm">of {goal}</span>
                </div>
              </div>
              <Button
                type="button"
                size="xl"
                variant="premium"
                onClick={increment}
                className="min-h-20 text-xl"
                aria-label={`Add one chant for ${selectedMantra.name}`}
              >
                <CircleDot className="size-6" />
                Chant
              </Button>
            </div>

            <div className="mt-7 space-y-3">
              <div className="text-muted-foreground flex items-center justify-between text-xs">
                <span>{progress}% complete</span>
                <span>{remaining} remaining</span>
              </div>
              <Progress value={progress} className="bg-background/80 h-3" />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="bg-background/70 rounded-2xl p-4">
                <Target className="text-primary mb-3 size-4" />
                <p className="text-2xl font-semibold">{goal}</p>
                <p className="text-muted-foreground text-xs">Sankalpa goal</p>
              </div>
              <div className="bg-background/70 rounded-2xl p-4">
                <Sparkles className="text-primary mb-3 size-4" />
                <p className="text-2xl font-semibold">{malaRounds}</p>
                <p className="text-muted-foreground text-xs">Full 108 malas</p>
              </div>
              <div className="bg-background/70 rounded-2xl p-4">
                <CheckCircle2 className="text-primary mb-3 size-4" />
                <p className="text-2xl font-semibold">{history.length}</p>
                <p className="text-muted-foreground text-xs">Saved sessions</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={decrement} disabled={count === 0}>
              <Minus className="size-4" />
              Undo
            </Button>
            <Button type="button" variant="outline" onClick={resetSession} disabled={count === 0}>
              <RotateCcw className="size-4" />
              Reset
            </Button>
            <Button type="button" onClick={completeSession} disabled={count === 0}>
              <Save className="size-4" />
              Save session
            </Button>
          </div>
          {(counterError || historyError) && (
            <div role="alert" className="text-destructive text-sm">
              {counterError && (
                <p>
                  The counter could not sync with browser storage. Reloading may change your count.
                </p>
              )}
              {historyError && <p>{historyError}</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Target className="text-primary size-5" />
              Choose goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {goals.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => selectGoal(option)}
                  className={cn(
                    "focus:ring-primary/50 rounded-2xl border px-3 py-3 text-sm font-semibold transition-colors focus:ring-2 focus:outline-hidden",
                    goal === option
                      ? "border-primary/50 bg-primary/15 text-primary"
                      : "border-border/70 bg-background/70 text-foreground hover:bg-secondary/70"
                  )}
                  aria-pressed={goal === option}
                >
                  {option}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Sparkles className="text-primary size-5" />
              Mantra library
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mantraPresets.map((mantra) => (
              <button
                key={mantra.id}
                type="button"
                onClick={() => selectMantra(mantra.id)}
                className={cn(
                  "focus:ring-primary/50 w-full rounded-[22px] border p-4 text-left transition-colors focus:ring-2 focus:outline-hidden",
                  selectedMantraId === mantra.id
                    ? "border-primary/50 bg-primary/10"
                    : "border-border/70 bg-background/70 hover:bg-secondary/70"
                )}
                aria-pressed={selectedMantraId === mantra.id}
              >
                <span className="text-foreground block text-sm font-semibold">{mantra.name}</span>
                <span className="font-devanagari text-primary mt-1 block text-sm">
                  {mantra.devanagari}
                </span>
                <span className="text-muted-foreground mt-2 block text-xs leading-5">
                  {mantra.focus}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <History className="text-primary size-5" />
              Recent sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length > 0 ? (
              <div className="space-y-3">
                {history.map((session) => (
                  <div
                    key={session.id}
                    className="border-border/70 bg-background/70 rounded-2xl border p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">{session.mantraName}</p>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {session.count}/{session.goal} chants
                        </p>
                      </div>
                      <CalendarDays className="text-primary size-4" />
                    </div>
                    <p className="text-muted-foreground mt-3 text-xs">
                      {formatDateTime(session.completedAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm leading-6">
                Save your first session to build a local practice history.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
