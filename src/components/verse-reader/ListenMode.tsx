"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { VerseWithLayers } from "@/lib/database/schema";
import { listLocalVerses } from "@/lib/scripture/local-scripture-api";

interface ListenModeProps {
  scriptureId: string;
  chapter: number;
}

export default function ListenMode({ scriptureId, chapter }: ListenModeProps) {
  const [verses, setVerses] = useState<VerseWithLayers[]>([]);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const loadChapter = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const loaded = listLocalVerses(scriptureId, chapter);
      setVerses(loaded);
      if (!loaded.length) {
        setError("This chapter is not in the local scripture index.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load chapter");
    } finally {
      setLoading(false);
    }
  }, [chapter, scriptureId]);

  useEffect(() => {
    loadChapter();
  }, [loadChapter]);

  useEffect(() => {
    // Auto-advance to next verse when current audio ends
    const audio = audioRef.current;
    if (audio) {
      const handleEnded = () => {
        if (currentVerseIndex < verses.length - 1) {
          setCurrentVerseIndex((prev) => prev + 1);
        } else {
          setIsPlaying(false);
        }
      };
      audio.addEventListener("ended", handleEnded);
      return () => audio.removeEventListener("ended", handleEnded);
    }
  }, [currentVerseIndex, verses.length]);

  useEffect(() => {
    // Play audio when isPlaying changes
    const audio = audioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.play();
      } else {
        audio.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    // Update playback speed
    const audio = audioRef.current;
    if (audio) {
      audio.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  useEffect(() => {
    // Handle sleep timer
    if (sleepTimer !== null) {
      const timeout = setTimeout(
        () => {
          setIsPlaying(false);
          setSleepTimer(null);
        },
        sleepTimer * 60 * 1000
      ); // Convert minutes to milliseconds
      return () => clearTimeout(timeout);
    }
  }, [sleepTimer]);

  const speakCurrentVerse = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const verse = verses[currentVerseIndex];
    if (!verse) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${verse.text_iast}. ${verse.translations?.[0]?.text ?? ""}`
    );
    utterance.rate = playbackSpeed;
    utterance.onend = () => {
      if (currentVerseIndex < verses.length - 1) {
        setCurrentVerseIndex((prev) => prev + 1);
      } else {
        setIsPlaying(false);
      }
    };
    window.speechSynthesis.speak(utterance);
  }, [currentVerseIndex, playbackSpeed, verses]);

  useEffect(() => {
    if (!isPlaying || verses[currentVerseIndex]?.audio_url) {
      return;
    }
    speakCurrentVerse();
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentVerseIndex, isPlaying, speakCurrentVerse, verses]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
  };

  const setSleepTimerMinutes = (minutes: number) => {
    setSleepTimer(minutes);
  };

  const clearSleepTimer = () => {
    setSleepTimer(null);
  };

  const goToVerse = (index: number) => {
    setCurrentVerseIndex(index);
  };

  const currentVerse = verses[currentVerseIndex];

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="animate-pulse">
          <div className="theme-chip mb-4 h-8 rounded"></div>
          <div className="theme-chip h-64 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-bold">Listen Mode</h1>
        <p className="text-muted-foreground">Chapter {chapter}</p>
      </div>

      {/* Audio Player */}
      <div className="bg-muted mb-6 rounded-lg p-4">
        {currentVerse?.audio_url ? (
          <audio
            ref={audioRef}
            src={currentVerse.audio_url}
            onLoadedMetadata={() => {
              if (isPlaying && audioRef.current) {
                audioRef.current.play();
              }
            }}
            className="w-full"
          />
        ) : (
          <p className="text-muted-foreground">
            No recorded audio in the local index. Play uses the browser speech voice for
            transliteration and translation.
          </p>
        )}

        {/* Playback controls */}
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={togglePlay}
            className="theme-chip-active flex items-center gap-2 rounded-lg px-6 py-3 transition"
          >
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Speed:</span>
            {[0.5, 0.75, 1, 1.25, 1.5].map((speed) => (
              <button
                type="button"
                key={speed}
                onClick={() => handleSpeedChange(speed)}
                className={`rounded px-3 py-1 ${
                  playbackSpeed === speed ? "theme-chip-active" : "theme-chip hover:bg-muted"
                }`}
              >
                {speed}×
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Sleep Timer:</span>
            <select
              value={sleepTimer || ""}
              onChange={(e) => setSleepTimerMinutes(parseInt(e.target.value) || 0)}
              className="rounded border px-3 py-1"
            >
              <option value="">Off</option>
              <option value="15">15 min</option>
              <option value="30">30 min</option>
              <option value="45">45 min</option>
              <option value="60">1 hour</option>
            </select>
            {sleepTimer && (
              <button
                type="button"
                onClick={clearSleepTimer}
                className="text-sm text-red-600 hover:text-red-800"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Current verse display */}
      {currentVerse && (
        <div className="theme-panel-soft mb-6 rounded-lg border-2 border-amber-300 p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-foreground/80 font-bold">
              {currentVerse.verse_num === 0 ? "Opening shanti" : `Verse ${currentVerse.verse_num}`}
            </span>
            <span className="text-muted-foreground text-sm">
              {currentVerseIndex + 1} / {verses.length}
            </span>
          </div>

          <div className="mb-4 text-center font-sans text-2xl">{currentVerse.text_devanagari}</div>

          <div className="text-foreground/80 mb-4 text-center text-lg">
            {currentVerse.text_iast}
          </div>

          {/* Pada-by-pada highlighting */}
          {currentVerse.word_analysis && (
            <div className="mt-4 border-t border-amber-200 pt-4">
              <h4 className="mb-2 font-bold">Word-by-word</h4>
              <div className="flex flex-wrap gap-2">
                {currentVerse.word_analysis.map((word, index) => (
                  <span key={index} className="bg-card rounded border border-amber-200 px-3 py-1">
                    <span className="font-medium">{word.word_devanagari}</span>
                    <span className="text-muted-foreground ml-1">({word.meaning_en})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Translation */}
          {currentVerse.translations && currentVerse.translations.length > 0 && (
            <div className="mt-4 border-t border-amber-200 pt-4">
              <h4 className="mb-2 font-bold">Translation</h4>
              <p className="text-foreground/80">{currentVerse.translations[0].text}</p>
            </div>
          )}
        </div>
      )}

      {/* Verse list with progress */}
      <div className="mb-6">
        <h3 className="mb-2 font-bold">Chapter Verses</h3>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-10">
          {verses.map((verse, index) => (
            <button
              type="button"
              key={verse.id}
              onClick={() => goToVerse(index)}
              className={`rounded p-2 text-center transition ${
                index === currentVerseIndex
                  ? "theme-chip-active"
                  : index < currentVerseIndex
                    ? "bg-green-100 text-green-800"
                    : "bg-muted hover:bg-muted"
              }`}
            >
              {verse.verse_num === 0 ? "Ś" : verse.verse_num}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          type="button"
          onClick={() => goToVerse(Math.max(0, currentVerseIndex - 1))}
          disabled={currentVerseIndex === 0}
          className="theme-chip hover:bg-muted rounded px-4 py-2 transition disabled:opacity-50"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() => goToVerse(Math.min(verses.length - 1, currentVerseIndex + 1))}
          disabled={currentVerseIndex === verses.length - 1}
          className="theme-chip-active rounded px-4 py-2 transition disabled:opacity-50"
        >
          Next →
        </button>
      </div>

      {/* Auto-play toggle */}
      <div className="bg-muted mt-4 rounded-lg p-4">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={isPlaying}
            onChange={(e) => setIsPlaying(e.target.checked)}
            className="size-5"
          />
          <span className="font-medium">Auto-play verses</span>
        </label>
        <p className="text-muted-foreground mt-1 text-sm">
          When enabled, audio will automatically advance to the next verse
        </p>
      </div>
    </div>
  );
}
