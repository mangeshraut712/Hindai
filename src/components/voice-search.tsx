// src/components/voice-search.tsx
"use client";

import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@vercel/analytics";

const emptySubscribe = () => () => {};
const getSpeechSupport = () => {
  return (
    typeof window !== "undefined" &&
    ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
  );
};
const getServerSupport = () => false;

interface VoiceSearchProps {
  onResult?: (transcript: string) => void;
  placeholder?: string;
  className?: string;
}

export function VoiceSearch({
  onResult,
  placeholder: _placeholder = "Speak to search...",
  className,
}: VoiceSearchProps) {
  const [isListening, setIsListening] = useState(false);
  const isSupported = useSyncExternalStore(emptySubscribe, getSpeechSupport, getServerSupport);
  const active = useRef(false);
  const [notice, setNotice] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!onResult) {
      setIsListening(false);
      return;
    }
    if (isSupported) {
      // Initialize speech recognition
      const recognition = new (window.webkitSpeechRecognition || window.SpeechRecognition)();

      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-IN";

      recognition.onstart = () => {
        setIsListening(true);
        track("voice_search_started");
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }

        finalTranscript = finalTranscript.trim();
        if (finalTranscript) {
          onResult(finalTranscript);
          track("voice_search_result", {
            length: finalTranscript.length,
          });
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error === "no-speech") {
          setNotice("No speech detected. Try again.");
        } else if (event.error !== "aborted") {
          setNotice("Voice unavailable. Try text search.");
        }
        track("voice_search_error", { error: event.error });
        setIsListening(false);
      };

      recognition.onend = () => {
        active.current = false;
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      const recognition = recognitionRef.current;
      if (recognition) {
        // Manual search and unmount retire this session, including queued results.
        recognitionRef.current = null;
        recognition.onresult = recognition.onstart = recognition.onerror = recognition.onend = null;
        if (active.current) recognition.abort();
        active.current = false;
      }
    };
  }, [onResult, isSupported]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else if (!active.current) {
      // start() can return before the browser delivers onstart.
      active.current = true;
      setNotice("");
      try {
        recognitionRef.current.start();
      } catch {
        active.current = false;
        setNotice("Voice unavailable. Try text search.");
      }
    }
  };

  if (!isSupported) {
    return null; // Hide if not supported
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={toggleListening}
        disabled={!isSupported}
        className={`gap-2 transition-colors ${
          isListening
            ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-700 dark:bg-red-950 dark:text-red-300"
            : "hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:hover:border-orange-700 dark:hover:bg-orange-950"
        }`}
        aria-label={isListening ? "Stop voice search" : "Start voice search"}
        aria-pressed={isListening}
      >
        {isListening ? (
          <>
            <MicOff className="size-4" />
            <Loader2 className="size-4 animate-spin" />
          </>
        ) : (
          <Mic className="size-4" />
        )}
        <span className="hidden sm:inline">{isListening ? "Listening..." : "Voice"}</span>
      </Button>
      {notice && <span role="status">{notice}</span>}
    </div>
  );
}

// Extend window interface for TypeScript
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}
