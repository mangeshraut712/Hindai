"use client";

import { useEffect, useState } from "react";
import { Calendar, Bell, BellOff, Sparkles, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getUpcomingFestivals } from "@/lib/panchanga/festivals";
import { Festival } from "@/lib/panchanga/types";
import { trackEvent } from "@/lib/analytics";
import { formatDate } from "@/lib/format-date";

type ReminderMap = Record<string, boolean>;

const reminderKey = "hind-ai-festival-reminders";

function readReminders(): ReminderMap {
  const raw = window.localStorage.getItem(reminderKey);
  if (raw === null) return {};
  const value = JSON.parse(raw);
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.values(value).some((entry) => typeof entry !== "boolean")
  ) {
    throw new Error("Invalid festival reminders");
  }
  return value;
}

export function FestivalReminders() {
  const [upcomingFestivals, setUpcomingFestivals] = useState<Festival[] | null>(null);
  const [reminders, setReminders] = useState<ReminderMap>({});
  const [error, setError] = useState("");
  const [activeDialog, setActiveDialog] = useState<string | null>(null);

  useEffect(() => {
    // Get upcoming festivals
    const list = getUpcomingFestivals(4);
    setUpcomingFestivals(list);

    try {
      setReminders(readReminders());
    } catch {
      setError("Could not read your festival reminders. Check browser storage and reload.");
    }
  }, []);

  const toggleReminder = (festivalId: string) => {
    const desired = !reminders[festivalId];
    try {
      const latest = readReminders();
      if (Boolean(latest[festivalId]) === desired) {
        setReminders(latest);
        setError("");
        return;
      }
      const updated = { ...latest, [festivalId]: desired };
      window.localStorage.setItem(reminderKey, JSON.stringify(updated));
      setReminders(updated);
      setError("");
    } catch {
      setError("Could not save your festival reminder. Check browser storage and try again.");
      return;
    }

    trackEvent("sadhana_goal_changed", {
      mantra_id: `reminder-${festivalId}`,
      goal: desired ? 1 : 0,
    });
  };

  const handleApplyMantra = (deityId: string, festivalName: string) => {
    // Map deity/festival to standard presets
    let mantraId = "gayatri";
    if (
      deityId.toLowerCase().includes("shiva") ||
      festivalName.toLowerCase().includes("shivaratri")
    ) {
      mantraId = "om-namah-shivaya";
    } else if (
      deityId.toLowerCase().includes("krishna") ||
      festivalName.toLowerCase().includes("janmashtami")
    ) {
      mantraId = "hare-krishna";
    } else if (
      deityId.toLowerCase().includes("ganesh") ||
      festivalName.toLowerCase().includes("ganesh")
    ) {
      mantraId = "gayatri"; // fallback or Ganesha
    } else if (
      festivalName.toLowerCase().includes("navratri") ||
      festivalName.toLowerCase().includes("durga")
    ) {
      mantraId = "gayatri";
    }

    const event = new CustomEvent("set-active-mantra", {
      detail: { mantraId },
    });
    window.dispatchEvent(event);

    trackEvent("sadhana_mantra_selected", {
      mantra_id: `festival-${festivalName.replace(/\s+/g, "-").toLowerCase()}`,
    });

    // Scroll to counter
    const counterEl = document.getElementById("counter");
    if (counterEl) {
      counterEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Wait for the client-side date check before rendering.
  if (upcomingFestivals === null) return null;

  return (
    <Card className="border-border/70 shadow-md">
      <CardHeader className="border-border/60 from-primary/5 to-accent/5 border-b bg-linear-to-r py-5">
        <div className="flex items-center gap-2">
          <Calendar className="text-primary size-5" />
          <CardTitle className="font-serif text-xl tracking-[-0.015em]">
            Upcoming Vrats & Festivals
          </CardTitle>
        </div>
        <CardDescription>
          Align your daily japa with upcoming solar and lunar holy days. Reminders are marked here
          in this browser only. No automatic alerts are sent.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        {error && (
          <p role="alert" className="text-destructive mb-3 text-sm">
            {error}
          </p>
        )}
        {upcomingFestivals.length === 0 ? (
          <p className="text-muted-foreground text-sm leading-6">
            No upcoming festivals are in the calendar yet. Check your local panchang for the next
            vrat dates.
          </p>
        ) : (
          <div className="space-y-5">
            {upcomingFestivals.map((fest) => {
              const hasReminder = !!reminders[fest.id];

              return (
                <div
                  key={fest.id}
                  className="border-border/60 bg-background/50 hover:border-primary/20 hover:bg-background/80 rounded-2xl border p-4 transition-all"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-foreground text-sm font-semibold sm:text-base">
                          {fest.name}
                        </span>
                        <span className="font-devanagari text-primary text-xs font-bold">
                          {fest.sanskrit}
                        </span>
                        <span className="bg-secondary/30 text-muted-foreground rounded-full px-2 py-0.5 text-[10px] tracking-wider uppercase">
                          {fest.type}
                        </span>
                      </div>

                      <p className="text-muted-foreground mt-1 text-xs font-medium">
                        {formatDate(fest.date)}
                      </p>

                      <p className="text-foreground/80 mt-2 text-xs leading-5">
                        {fest.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-row gap-2 self-end sm:flex-col sm:self-start">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-pressed={hasReminder}
                        aria-label={`${hasReminder ? "Reminder On" : "Set Reminder"} for ${fest.name}`}
                        onClick={() => toggleReminder(fest.id)}
                        className={`h-8 rounded-xl px-3 text-xs ${
                          hasReminder ? "border-primary/40 bg-primary/10 text-primary" : ""
                        }`}
                      >
                        {hasReminder ? (
                          <Bell className="size-3.5" />
                        ) : (
                          <BellOff className="size-3.5" />
                        )}
                        <span className="ml-1.5">
                          {hasReminder ? "Reminder On" : "Set Reminder"}
                        </span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleApplyMantra(fest.id, fest.name)}
                        className="border-primary/20 text-primary hover:bg-primary/5 h-8 rounded-xl px-3 text-xs"
                      >
                        <Sparkles className="size-3.5" />
                        <span className="ml-1.5">Add Mantra</span>
                      </Button>
                    </div>
                  </div>

                  {/* Puja Vidhi Drawer/Accordeon */}
                  <div className="border-border/40 mt-3 flex items-center justify-between border-t pt-3">
                    <button
                      type="button"
                      onClick={() => setActiveDialog(activeDialog === fest.id ? null : fest.id)}
                      className="text-primary inline-flex items-center gap-1 text-[11px] font-semibold hover:underline focus:outline-hidden"
                    >
                      <Info className="size-3.5" />
                      <span>
                        {activeDialog === fest.id
                          ? "Hide Details"
                          : "View Puja Vidhi & Significance"}
                      </span>
                    </button>
                  </div>

                  {activeDialog === fest.id && (
                    <div className="border-border/40 bg-secondary/10 text-muted-foreground animate-in fade-in slide-in-from-top-1 mt-3 space-y-3.5 rounded-xl border p-3.5 text-xs duration-200">
                      <div>
                        <span className="text-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                          Puja Vidhi (Method of Worship)
                        </span>
                        <p className="leading-5">{fest.pujaVidhi}</p>
                      </div>
                      <div>
                        <span className="text-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                          Significance
                        </span>
                        <p className="leading-5">{fest.significance}</p>
                      </div>
                      {fest.regional && fest.regional.length > 0 && (
                        <div>
                          <span className="text-foreground mb-1 block text-[10px] font-semibold tracking-wider uppercase">
                            Regional Celebrations
                          </span>
                          <p className="leading-5">{fest.regional.join(", ")}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
