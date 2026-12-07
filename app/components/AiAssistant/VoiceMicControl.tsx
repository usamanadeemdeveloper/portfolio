"use client";

import { useEffect, useRef, useState } from "react";
import {
  MicrophoneIcon,
  StopIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { LANGUAGE_OPTIONS, type PreferredLanguage } from "./types";

type SpeechRecognitionResultEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type WindowWithSpeech = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

type VoiceMicControlProps = {
  preferredLanguage: PreferredLanguage;
  disabled?: boolean;
  onTranscriptReady: (text: string) => void;
  onError: (msg: string) => void;
};

export function VoiceMicControl({
  preferredLanguage,
  disabled = false,
  onTranscriptReady,
  onError,
}: VoiceMicControlProps) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveCaption, setLiveCaption] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const liveTranscriptRef = useRef("");
  const cancelledRef = useRef(false);

  const langMeta =
    LANGUAGE_OPTIONS.find((l) => l.id === preferredLanguage) ??
    LANGUAGE_OPTIONS[0];

  function cleanupMedia() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      cleanupMedia();
    };
  }, []);

  async function transcribeOrFallback(audioBlob: Blob | null) {
    const fallbackText = liveTranscriptRef.current.trim();

    if (audioBlob && audioBlob.size > 0) {
      try {
        const formData = new FormData();
        formData.append("audio", audioBlob, "voice.webm");
        if (langMeta.whisperLang) {
          formData.append("language", langMeta.whisperLang);
        }

        const res = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        if (res.ok) {
          const data = (await res.json().catch(() => null)) as {
            text?: string;
          } | null;
          const whisperText = data?.text?.trim();
          if (whisperText) {
            onTranscriptReady(whisperText);
            return;
          }
        }
      } catch {
        // Fall through to browser Web Speech transcript
      }
    }

    if (fallbackText) {
      onTranscriptReady(fallbackText);
    } else {
      onError(
        "Couldn't catch any speech. Please check your microphone and try again."
      );
    }
  }

  async function startListening() {
    if (disabled || isListening || isTranscribing) return;
    cancelledRef.current = false;
    liveTranscriptRef.current = "";
    setLiveCaption("");
    chunksRef.current = [];

    // Start live Web Speech interim captions when supported
    const win = window as WindowWithSpeech;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = langMeta.speechLang;
        rec.onresult = (event) => {
          let combined = "";
          for (let i = 0; i < event.results.length; i++) {
            const alt = event.results[i]?.[0]?.transcript;
            if (alt) combined += `${alt} `;
          }
          const clean = combined.trim();
          liveTranscriptRef.current = clean;
          setLiveCaption(clean);
        };
        rec.onerror = () => {
          // Non-fatal if MediaRecorder is active
        };
        rec.start();
        recognitionRef.current = rec;
      } catch {
        recognitionRef.current = null;
      }
    }

    // Start MediaRecorder for high-accuracy Groq Whisper transcription
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            chunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const blob =
            chunksRef.current.length > 0
              ? new Blob(chunksRef.current, {
                  type: recorder.mimeType || "audio/webm",
                })
              : null;
          cleanupMedia();

          if (!cancelledRef.current) {
            setIsTranscribing(true);
            void transcribeOrFallback(blob).finally(() => {
              setIsTranscribing(false);
              setLiveCaption("");
            });
          }
        };

        recorder.start(250);
        mediaRecorderRef.current = recorder;
        setIsListening(true);
        return;
      } catch {
        if (!recognitionRef.current) {
          onError("Microphone access was denied or is unavailable.");
          cleanupMedia();
          return;
        }
      }
    }

    if (recognitionRef.current) {
      setIsListening(true);
    } else {
      onError("Voice input is not supported in this browser.");
    }
  }

  function stopAndSend() {
    if (!isListening) return;
    setIsListening(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupMedia();
      const text = liveTranscriptRef.current.trim();
      setLiveCaption("");
      if (text) {
        onTranscriptReady(text);
      } else {
        onError("Couldn't catch any speech. Please try again.");
      }
    }
  }

  function cancelListening() {
    cancelledRef.current = true;
    setIsListening(false);
    setLiveCaption("");
    liveTranscriptRef.current = "";
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupMedia();
    }
  }

  if (isListening) {
    return (
      <div className="flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-500/15 px-2.5 py-1.5">
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
        </span>

        <span className="max-w-[140px] truncate text-[11px] font-medium text-red-100">
          {liveCaption || "Listening..."}
        </span>

        <button
          type="button"
          onClick={stopAndSend}
          title="Stop and send voice message"
          aria-label="Stop and send voice message"
          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
        >
          <StopIcon className="h-3 w-3" />
          <span>Send</span>
        </button>

        <button
          type="button"
          onClick={cancelListening}
          title="Cancel voice input"
          aria-label="Cancel voice input"
          className="rounded-lg p-1 text-red-200/70 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <XMarkIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || isTranscribing}
      onClick={() => void startListening()}
      title={
        isTranscribing
          ? "Transcribing..."
          : "Tap to speak (auto-sends when you stop)"
      }
      aria-label="Tap to speak"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
        isTranscribing
          ? "border-blue-400/50 bg-blue-500/20 text-blue-300 animate-pulse"
          : "border-white/15 bg-white/[0.05] text-white/75 hover:border-blue-400/50 hover:bg-blue-500/15 hover:text-white disabled:opacity-40"
      }`}
    >
      <MicrophoneIcon className="h-4 w-4" />
    </button>
  );
}
